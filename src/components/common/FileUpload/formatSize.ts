import { resolveLocale } from '@utils/resolveLocale.ts'

const units = ['B', 'kB', 'MB', 'GB']

const thousand = 1000

const roundsUp = thousand - 0.5

const unitSpace = String.fromCharCode(160)

export const formatSize = (bytes: number, locale: string) => {
  let amount = Math.max(bytes, 0)
  let unit = 0

  while (amount >= roundsUp && unit < units.length - 1) {
    amount /= thousand
    unit += 1
  }

  const digits = unit === 0 || amount >= 10 ? 0 : 1
  const text = new Intl.NumberFormat(resolveLocale(locale, Intl.NumberFormat), { maximumFractionDigits: digits }).format(amount)

  return `${text}${unitSpace}${units[unit]}`
}
