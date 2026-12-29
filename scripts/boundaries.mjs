import { globSync, readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import ts from 'typescript'

const layer = (file) => file.split('/').slice(0, 2).join('/')
const portable = new Set([
  'packages/atlas',
  'packages/domain',
  'packages/geo',
  'packages/ui',
  'packages/i18n',
])
const shared = new Set(['packages/domain', 'packages/contracts', 'packages/geo', 'packages/i18n'])
const library = (id) => (id.startsWith('@') ? layer(id) : id.split('/')[0])

export function validate(edges) {
  const completed = new Set(),
    active = new Set()
  function visit(file) {
    if (active.has(file)) throw Error(`Dependency cycle: ${[...active, file].join(' → ')}`)
    if (completed.has(file)) return
    active.add(file)
    const owner = layer(file)
    for (const dep of edges[file] ?? []) {
      const target = layer(dep)
      const internal = /^(apps|packages)\//.test(dep)
      if (
        target !== owner &&
        (target.startsWith('apps/') ||
          (portable.has(owner) &&
            !(
              (owner === 'packages/atlas' && library(dep) === '@reduxjs/toolkit') ||
              portable.has(target) ||
              ['d3-geo', 'topojson-client', 'zod'].includes(library(dep))
            )) ||
          (shared.has(owner) && internal && !shared.has(target)) ||
          (owner === 'apps/web' && internal && !portable.has(target) && !shared.has(target)) ||
          (owner.startsWith('packages/') && target === 'packages/atlas'))
      )
        throw Error(`Workspace boundary: ${file} → ${dep}`)
      if (internal) visit(dep)
    }
    active.delete(file)
    completed.add(file)
  }
  for (const file of Object.keys(edges)) visit(file)
}

// Include lazy imports and type edges. Resolve relative paths and workspace packages
// before checking so an alias cannot turn a server dependency into a browser import.
export function graph() {
  const edges = {}
  const options = {
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowJs: true,
    resolveJsonModule: true,
  }
  for (const file of globSync('{apps,packages}/*/src/**/*.{js,mjs,ts,tsx}')) {
    const path = file.split(sep).join('/')
    const source = readFileSync(file, 'utf8')
    edges[path] = ts.preProcessFile(source, true, true).importedFiles.map(({ fileName }) => {
      if (!fileName.startsWith('.') && !fileName.startsWith('@worlens/')) return fileName
      if (fileName.endsWith('.css'))
        return relative(process.cwd(), resolve(file, '..', fileName))
          .split(sep)
          .join('/')
      const mod = ts.resolveModuleName(fileName, resolve(file), options, ts.sys).resolvedModule
      if (!mod) throw Error(`Unresolved workspace dependency: ${file} → ${fileName}`)
      return relative(process.cwd(), mod.resolvedFileName).split(sep).join('/')
    })
  }
  if (!Object.keys(edges).length) throw Error('Missing workspace sources')
  return edges
}
if (import.meta.main) validate(graph())
