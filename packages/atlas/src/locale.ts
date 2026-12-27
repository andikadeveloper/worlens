export type Language = 'en' | 'id'

export function isIndonesian() {
  return document.documentElement.lang === 'id'
}

export function say<T>(en: T, id: T): T {
  return isIndonesian() ? id : en
}

export function formatNumber(value: number, language: Language, digits = 1): string {
  return value.toLocaleString(
    language === 'id' ? 'id-ID' : 'en-US',
    value !== 0 && Math.abs(value) < 10 ** -digits
      ? { minimumSignificantDigits: 3, maximumSignificantDigits: 3 }
      : { maximumFractionDigits: digits },
  )
}

export function localNumber(value: number, digits = 1): string {
  return formatNumber(value, isIndonesian() ? 'id' : 'en', digits)
}
