import { contrastRatio, createTheme } from 'enchase/theme'

import { styleOptions } from '../landing/subcomponentes/StylePicker/defaultData.ts'
import { shapeItems } from '../landing/subcomponentes/Playground/defaultData.ts'
import { defaultBrand, defaultLook } from '../landing/defaultData.ts'

import type { ColorTokens } from 'enchase/theme'
import type { Look, LookFont, LookShape } from '../landing/types.ts'
import type { ContrastRow, FeaturedPair } from './types.ts'

export const fontOptions: { value: LookFont; label: string }[] = [
  { value: 'auto', label: 'A do estilo' },
  { value: 'system', label: 'A do sistema' },
  { value: 'serif', label: 'Serifada' }
]

export const modeItems = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
  { value: 'system', label: 'Do sistema' }
]

export const modeLabels = { light: 'claro', dark: 'escuro' }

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
  { title: 'Texto principal sobre o fundo', minimum: 4.5, pick: (colors) => [colors.text.primary, colors.background] },
  { title: 'Texto secundário sobre o fundo', minimum: 4.5, pick: (colors) => [colors.text.secondary, colors.background] },
  { title: 'Link sobre o fundo', minimum: 4.5, pick: (colors) => [colors.primary, colors.background] },
  { title: 'Texto sobre o botão primário', minimum: 4.5, pick: (colors) => [colors.onPrimary, colors.primary] },
  { title: 'Texto sobre a cor secundária', minimum: 4.5, pick: (colors) => [colors.onSecondary, colors.secondary] },
  { title: 'Texto sobre o erro', minimum: 4.5, pick: (colors) => [colors.onError, colors.error] },
  { title: 'Borda de campo sobre o fundo', minimum: 3, pick: (colors) => [colors.borderStrong, colors.background] }
]

export const rowsOf = (colors: ColorTokens): ContrastRow[] =>
  featuredPairs.map(({ title, minimum, pick }) => {
    const [foreground, background] = pick(colors)
    const ratio = contrastRatio(foreground, background)

    return { title, foreground, background, ratio, minimum, passed: ratio >= minimum }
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

const shapeValues = shapeItems.map(({ value }) => value as LookShape)

const fontValues = fontOptions.map(({ value }) => value)

export const lookOf = (search: string): Look => {
  const params = new URLSearchParams(search)

  return {
    style: among(params.get(parameters.style), styleValues) ?? defaultLook.style,
    brand: brandOf(params.get(parameters.brand)),
    shape: among(params.get(parameters.shape), shapeValues) ?? defaultLook.shape,
    font: among(params.get(parameters.font), fontValues) ?? defaultLook.font,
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
