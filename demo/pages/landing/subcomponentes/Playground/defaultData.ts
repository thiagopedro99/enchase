import { defaultBrand, fontFamilies, shapes } from '../../defaultData.ts'

import type { SegmentedControlItem } from 'enchase'
import type { LookTexts } from '../../texts/look.pt-BR.ts'
import type { Look } from '../../types.ts'

export const shapeItemsOf = ({ shapes: names }: LookTexts): SegmentedControlItem[] => shapes.map((value) => ({ value, label: names[value] }))

export const snippetOf = ({ style, brand, shape, font, compact }: Look) => {
  const custom = style !== 'enchase'
  const entries = [custom ? `style: ${style}` : '', brand === defaultBrand ? '' : `brand: '${brand}'`, shape === 'auto' ? '' : `shape: '${shape}'`, fontFamilies[font] ? `fonts: { primary: "${fontFamilies[font]}" }` : ''].filter(Boolean)
  const provider = entries.length > 0 ? ['<ColorModeProvider', '  theme={{', entries.map((entry) => `    ${entry}`).join(',\n'), '  }}', '>'] : ['<ColorModeProvider>']
  const imports = ["import { ColorModeProvider } from 'enchase'", ...(custom ? [`import { ${style} } from 'enchase/styles/${style}'`] : [])]
  const density = compact ? ['<html data-density="compact">', ''] : []

  return [...imports, '', ...density, ...provider, '  <App />', '</ColorModeProvider>'].join('\n')
}
