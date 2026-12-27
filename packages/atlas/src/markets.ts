import { say } from './locale.ts'

// Only the provider renders prices. Never inspect a frame or infer a quote from its load event.
function ticker(proName: string, title: string) {
  const frame = document.createElement('iframe')
  frame.sandbox.value =
    'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'
  frame.referrerPolicy = 'origin'
  frame.title = `TradingView: ${title}. ${say('Prices may be delayed.', 'Harga bisa tertunda.')}`
  frame.style.cssText = 'width:100%;height:104px;border:0'
  const settings = {
    symbols: [{ proName, title }],
    width: '100%',
    height: 104,
    colorTheme: 'light',
    isTransparent: true,
    showSymbolLogo: true,
    'page-uri': location.host + '/',
    utm_source: location.host,
    utm_medium: 'widget_new',
    utm_campaign: 'tickers',
  }
  frame.src =
    'https://www.tradingview-widget.com/embed-widget/tickers/?locale=' +
    say('en', 'id') +
    '#' +
    encodeURIComponent(JSON.stringify(settings))
  return frame
}

function showWidgets(panel: HTMLElement) {
  const currencies = [
    'IDR',
    'EUR',
    'GBP',
    'JPY',
    'AUD',
    'CAD',
    'CHF',
    'CNY',
    'HKD',
    'INR',
    'KRW',
    'MYR',
    'PHP',
    'SGD',
    'THB',
    'VND',
    'BRL',
    'MXN',
    'ZAR',
  ]
  const currency = document.createElement('select')
  for (const code of currencies) {
    const option = document.createElement('option')
    option.textContent = code
    currency.append(option)
  }
  const label = document.createElement('label')
  label.append(say('Currency per US dollar', 'Mata uang per dolar AS') + ' ', currency)
  const note = document.createElement('p')
  note.textContent = say(
    'USD · Prices may be delayed. The S&P 500 CFD is not the official index.',
    'USD · Harga bisa tertunda. CFD S&P 500 bukan indeks resmi.',
  )
  const credit = document.createElement('div')
  credit.className = 'refs'
  const link = document.createElement('a')
  link.href = 'https://www.tradingview.com/markets/'
  link.rel = 'noopener noreferrer'
  link.target = '_blank'
  link.textContent = say('Market data by TradingView ↗', 'Data pasar dari TradingView ↗')
  credit.append(link)
  const rate = document.createElement('div')
  const updateRate = () => {
    const code = currencies.includes(currency.value) ? currency.value : 'IDR'
    rate.replaceChildren(ticker('FX_IDC:USD' + code, 'USD / ' + code))
  }
  currency.onchange = updateRate
  updateRate()
  panel.replaceChildren(
    note,
    label,
    ticker('TVC:UKOIL', say('Brent oil / barrel', 'Minyak Brent / barel')),
    ticker('OANDA:XAUUSD', say('Gold / troy oz', 'Emas / troy oz')),
    ticker('BITSTAMP:BTCUSD', 'Bitcoin'),
    ticker('FOREXCOM:SPXUSD', say('S&P 500 CFD', 'CFD S&P 500')),
    rate,
    credit,
  )
  currency.focus()
}

export function offerMarkets(modal: HTMLDialogElement) {
  if (!/^https?:$/.test(location.protocol)) return
  const button = document.createElement('button')
  button.className = 'sug'
  button.textContent = say('Markets', 'Pasar keuangan')
  button.setAttribute('aria-controls', 'marketPanel')
  button.setAttribute('aria-expanded', 'false')
  const panel = document.createElement('div')
  panel.id = 'marketPanel'
  panel.hidden = true
  panel.className = 'view'
  modal.querySelector('#about')?.after(button, panel)

  let active: AbortController | undefined
  button.onclick = () => {
    panel.hidden = !panel.hidden
    button.setAttribute('aria-expanded', String(!panel.hidden))
    if (!panel.hidden) return check()
    active?.abort()
    panel.replaceChildren()
  }

  async function check() {
    const request = new AbortController()
    active = request
    const close = () => {
      if (!modal.open || !button.isConnected) request.abort()
    }
    modal.addEventListener('close', close)
    panel.replaceChildren()
    const status = document.createElement('p')
    status.setAttribute('role', 'status')
    status.textContent = say('Checking availability…', 'Memeriksa ketersediaan…')
    panel.append(status)
    button.setAttribute('aria-busy', 'true')
    try {
      const response = await fetch('/api/live/v1/markets', {
        mode: 'same-origin',
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(6000)]),
      })
      if (!response.ok || (await response.json())?.enabled !== true) throw Error('Unavailable')
    } catch {
      if (request.signal.aborted || !modal.open || !button.isConnected) return
      status.textContent = say(
        'Markets unavailable. Try again later.',
        'Pasar tidak tersedia. Coba lagi nanti.',
      )
      const retry = document.createElement('button')
      retry.className = 'sug'
      retry.textContent = say('Retry', 'Coba lagi')
      retry.onclick = () => {
        button.focus()
        return check()
      }
      panel.append(retry)
      return
    } finally {
      modal.removeEventListener('close', close)
      if (active === request) {
        active = undefined
        button.removeAttribute('aria-busy')
      }
    }
    if (request.signal.aborted || !modal.open || !button.isConnected) return
    status.textContent = say(
      'USD prices may be delayed. Loading widgets connects you to a third party, TradingView. It receives your IP address, site origin, language and currency choice and may use cookies.',
      'Harga dalam USD bisa tertunda. Widget menghubungkan Anda ke pihak ketiga, TradingView. TradingView menerima alamat IP, asal situs, bahasa, dan pilihan mata uang Anda serta dapat menggunakan kuki.',
    )
    const confirm = document.createElement('button')
    confirm.className = 'solid'
    confirm.textContent = say('Load TradingView widgets', 'Muat widget TradingView')
    confirm.setAttribute('aria-describedby', 'marketPrivacy')
    status.id = 'marketPrivacy'
    confirm.onclick = () => showWidgets(panel)
    panel.append(confirm)
  }
}
