function report(p) {
  const primary = mode === 'output'
  const volume = esc(amount(value(p)))
  const portion = esc(percent(share(p)))
  const reading = exButton(
    p,
    primary ? 'volume' : 'share',
    `<span class="amount">${primary ? volume : portion}</span><span class="subtle">${primary ? 'barrels per day' : 'of world output'}</span>`,
    primary ? 'How much is that?' : 'How is it calculated?',
  )
  const secondary = exButton(
    p,
    primary ? 'share' : 'volume',
    primary ? `<b>${portion}</b> of world output` : `<b>${volume}</b> barrels/day`,
    '',
  )
  const change = exButton(
    p,
    'change',
    `<b>${pctChange(p)}</b>${year && p.v[0] ? ' since 2020' : ''}`,
    !b && year ? 'Why?' : '',
  )
  return `<div>${b ? `<h3 class="name">${pretty(p)}</h3>` : ''}${reading}<div class="morefacts">${secondary}${change}</div>${exButton(p, 'rank', mark(p), '', 'rank')}</div>`
}
function diff() {
  const d = value(a) - value(b)
  if (!d) return `Both reported the same daily production in ${year + 2020}.`
  const larger = pretty(d > 0 ? a : b)
  const smaller = pretty(d > 0 ? b : a)
  const gap = esc(amount(Math.abs(d)))
  const result = say(
    `In ${now()}, ${larger} produced <strong>${gap} more barrels per day</strong> than ${smaller}.`,
    `Pada ${now()}, ${larger} menghasilkan <strong>${gap} barel per hari lebih banyak</strong> daripada ${smaller}.`,
  )
  if (mode !== 'share') return result
  const points = esc(percent(Math.abs(share(a) - share(b))).slice(0, -1))
  return (
    result +
    say(
      ` The gap in world share was ${points} percentage points.`,
      ` Selisih pangsa dunia sebesar ${points} poin persentase.`,
    )
  )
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
  return `<div class="btns"><button id="compare" class="solid">Compare +</button><button id="suggest" class="pill" data-peer="${suggest.id}">${say('Compare with', 'Bandingkan dengan')} ${pretty(suggest)} →</button></div>`
}
country = () =>
  `<div class="backrow split"><button class="back" id="back">← Oil production</button><button class="plain" id="save">Save view</button></div><div class="split"><h2>${b ? 'Comparison' : pretty(a)}</h2>${measure()}</div>${!a.v ? '<div class="amount">No data</div>' : b ? `<div class="pair">${report(a)}${report(b)}</div>` : `<div class="lede">${report(a)}</div>`}${b ? exButton(a, 'gap', diff(), 'See the gap', 'summary') : !a.v ? `<p class="summary">${story(a)}</p>` : ''}${buttons()}${a.v ? chart(a, b) : ''}${b ? `<div class="btns"><button class="plain" id="unpair">Explore ${pretty(a)} →</button><button class="plain" id="peer">Explore ${pretty(b)} →</button></div>` : ''}<div class="section"><p class="subtle">EIA · ${year + 2020} average · Crude oil including lease condensate</p><div class="btns"><button class="plain" id="notes">Data & credits</button><button class="plain" id="restore">Open saved view</button></div></div>`
