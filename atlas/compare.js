function report(p) {
  const primary = mode === 'output',
    num = esc(amount(value(p))),
    s = esc(percent(share(p))),
    first = primary ? num : s,
    other = primary ? s : num
  return `<div>${b ? `<div class="name">${pretty(p)}</div>` : ''}${exButton(p, primary ? 'volume' : 'share', `<span class="amount">${first}</span><span class="subtle">${primary ? 'barrels per day' : 'of world output'}</span>`, primary ? 'How much is that?' : 'How is it calculated?')}<div class="morefacts">${exButton(p, primary ? 'share' : 'volume', `<b>${other}</b> ${primary ? 'of world output' : 'barrels/day'}`, '')}${exButton(p, 'change', `<b>${pctChange(p)}</b>${year && p.v[0] ? ' since 2020' : ''}`, b ? '' : year ? 'Why?' : '')}</div>${exButton(p, 'rank', mark(p), '', 'rank')}</div>`
}
function diff() {
  const d = value(a) - value(b),
    larger = d >= 0 ? a : b,
    smaller = d >= 0 ? b : a
  if (!d) return `Both reported the same daily production in ${year + 2020}.`
  const text =
    mode === 'share'
      ? ` The gap in world share was ${esc(percent(Math.abs(share(a) - share(b))).slice(0, -1))} percentage points.`
      : ''
  return `In ${year + 2020}, ${pretty(larger)} produced <strong>${esc(amount(Math.abs(d)))} more barrels per day</strong> than ${pretty(smaller)}.${text}`
}
function buttons() {
  if (!a.v) return '<button class="pill full" id="again">Find another country</button>'
  if (b)
    return '<div class="btns"><button class="pill" id="swap">⇄ Swap</button><button class="pill" id="compare">Change country</button></div>'
  let suggest =
    a.id === 'IDN'
      ? byID.get('MYS')
      : a.id === 'MYS'
        ? byID.get('IDN')
        : producers
            .filter((p) => p !== a)
            .sort((u, v) => Math.abs(value(u) - value(a)) - Math.abs(value(v) - value(a)))[0]
  return `<div class="btns"><button id="compare" class="solid">Compare +</button><button id="suggest" class="pill" data-peer="${suggest.id}">vs ${pretty(suggest)} →</button></div>`
}
country = () =>
  `<div class="backrow split"><button class="back" id="back">← Oil production</button><button class="plain" id="save">Save view</button></div><div class="split"><h2>${b ? 'Comparison' : pretty(a)}</h2>${measure()}</div>${!a.v ? '<div class="amount">No data</div>' : b ? `<div class="pair">${report(a)}${report(b)}</div>` : `<div class="lede">${report(a)}</div>`}${b ? exButton(a, 'gap', diff(), 'See the gap', 'summary') : !a.v ? `<p class="summary">${story(a)}</p>` : ''}${buttons()}${a.v ? chart(a, b) : ''}${b ? `<div class="btns"><button class="plain" id="unpair">Explore ${pretty(a)} →</button><button class="plain" id="peer">Explore ${pretty(b)} →</button></div>` : ''}<div class="section"><p class="subtle">EIA · ${year + 2020} average · Crude oil including lease condensate</p><div class="btns"><button class="plain" id="notes">Data & credits</button><button class="plain" id="restore">Open saved view</button></div></div>`
