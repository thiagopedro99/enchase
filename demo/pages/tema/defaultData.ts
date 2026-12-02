import { contrastRatio, createTheme } from 'enchase/theme'

import { styleOptions } from '../landing/subcomponentes/StylePicker/defaultData.ts'
import { defaultBrand, defaultLook, shapes } from '../landing/defaultData.ts'

import type { ColorTokens } from 'enchase/theme'
import type { Look, LookFont } from '../landing/types.ts'
import type { ContrastRow, FeaturedPair } from './types.ts'

export const fonts: LookFont[] = ['auto', 'system', 'serif']

export const modes = ['light', 'dark', 'system'] as const

export const parameters = {
  style: 'estilo',
  brand: 'cor',
  shape: 'cantos',
  font: 'fonte',
  density: 'densidade'
}

export const compactValue = 'compacta'

export const themeFileName = 'enchase-theme.css'

export const featuredPairs: FeaturedPair[] = [
  { id: 'text', minimum: 4.5, pick: (colors) => [colors.text.primary, colors.background] },
  { id: 'secondary', minimum: 4.5, pick: (colors) => [colors.text.secondary, colors.background] },
  { id: 'link', minimum: 4.5, pick: (colors) => [colors.primary, colors.background] },
  { id: 'primary', minimum: 4.5, pick: (colors) => [colors.onPrimary, colors.primary] },
  { id: 'secondaryColor', minimum: 4.5, pick: (colors) => [colors.onSecondary, colors.secondary] },
  { id: 'error', minimum: 4.5, pick: (colors) => [colors.onError, colors.error] },
  { id: 'border', minimum: 3, pick: (colors) => [colors.borderStrong, colors.background] }
]

export const rowsOf = (colors: ColorTokens): ContrastRow[] =>
  featuredPairs.map(({ id, minimum, pick }) => {
    const [foreground, background] = pick(colors)
    const ratio = contrastRatio(foreground, background)

    return { id, foreground, background, ratio, minimum, passed: ratio >= minimum }
  })

export const isBrand = (color: string) => {
  try {
    createTheme({ brand: color })

    return true
  } catch {
    return false
  }
}

const hexDigits = /^[0-9a-f]{3,8}$/i

const pickerHex = /^#[0-9a-f]{6}$/i

export const pickerColorOf = (color: string) => (pickerHex.test(color) ? color.toLowerCase() : '#000000')

const among = <Value extends string>(value: string | null, values: Value[]) => values.find((item) => item === value)

const brandOf = (value: string | null) => {
  if (!value) return defaultBrand

  const color = hexDigits.test(value) ? `#${value}` : value

  return isBrand(color) ? color : defaultBrand
}

const styleValues = styleOptions.map(({ value }) => value)


export const lookOf = (search: string): Look => {
  const params = new URLSearchParams(search)

  return {
    style: among(params.get(parameters.style), styleValues) ?? defaultLook.style,
    brand: brandOf(params.get(parameters.brand)),
    shape: among(params.get(parameters.shape), shapes) ?? defaultLook.shape,
    font: among(params.get(parameters.font), fonts) ?? defaultLook.font,
    compact: params.get(parameters.density) === compactValue
  }
}

export const searchOf = ({ style, brand, shape, font, compact }: Look) => {
  const params = new URLSearchParams()

  if (style !== defaultLook.style) params.set(parameters.style, style)
  if (brand !== defaultBrand) params.set(parameters.brand, brand.startsWith('#') ? brand.slice(1) : brand)
  if (shape !== defaultLook.shape) params.set(parameters.shape, shape)
  if (font !== defaultLook.font) params.set(parameters.font, font)
  if (compact) params.set(parameters.density, compactValue)

  const text = params.toString()

  return text ? `?${text}` : ''
}
