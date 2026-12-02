import { Button, Card, Input, SegmentedControl, Select, Switch, useColorMode } from 'enchase'
import { useState } from 'react'

import { shapeItemsOf } from '../../../landing/subcomponentes/Playground/defaultData.ts'
import StylePicker from '../../../landing/subcomponentes/StylePicker/index.tsx'
import { brands, defaultBrand, defaultLook } from '../../../landing/defaultData.ts'
import { fonts, isBrand, modes, pickerColorOf } from '../../defaultData.ts'
import { useLookTexts } from '../../../landing/useTexts.ts'
import { useTemaTexts } from '../../useTemaTexts.ts'
import styles from './styles.module.css'

import type { Look, LookFont, LookShape } from '../../../landing/types.ts'
import type { ControlsProps } from './types.ts'
import type { ColorMode } from 'enchase'
import type { CSSProperties } from 'react'

const textOf = (brand: string) => (brand === defaultBrand ? '' : brand)

const sameLook = (first: Look, second: Look) => first.style === second.style && first.brand === second.brand && first.shape === second.shape && first.font === second.font && first.compact === second.compact

const Controls = ({ look, onLookChange, theme }: ControlsProps) => {
  const { mode, setMode } = useColorMode()
  const [draft, setDraft] = useState({ from: look.brand, text: textOf(look.brand) })
  const { controls } = useTemaTexts()
  const texts = useLookTexts()
  const text = draft.from === look.brand ? draft.text : textOf(look.brand)
  const typed = text.trim()
  const light = theme.light.colors.primary
  const dark = theme.dark.colors.primary

  const brandItems = brands.map(({ value, id }) => ({
    value,
    ariaLabel: texts.brands[id],
    label: <span className={styles.swatch} data-auto={value === defaultBrand ? '' : undefined} style={{ '--swatch-color': value } as CSSProperties} />
  }))

  const fontOptions = fonts.map((value) => ({ value, label: controls.fonts[value] }))

  const modeItems = modes.map((value) => ({ value, label: controls.modes[value] }))

  const change = (patch: Partial<Look>) => onLookChange({ ...look, ...patch })

  const type = (value: string) => {
    const color = value.trim()
    const brand = color === '' ? defaultBrand : color

    if (color !== '' && !isBrand(color)) {
      setDraft({ from: look.brand, text: value })

      return
    }

    setDraft({ from: brand, text: value })
    change({ brand })
  }

  return (
    <Card variant="outlined" className={styles.controls}>
      <h2 className={styles.title}>{controls.title}</h2>

      <StylePicker name={texts.style} value={look.style} onChange={(style) => change({ style })} labelled />

      <div className={styles.group}>
        <SegmentedControl label={texts.brand} items={brandItems} value={look.brand} onValueChange={(brand: string) => change({ brand })} size="sm" fullWidth />

        <div className={styles.custom}>
          <input type="color" className={styles.picker} aria-label={controls.picker} value={pickerColorOf(look.brand === defaultBrand ? light : look.brand)} onChange={({ target }) => change({ brand: target.value })} />
          <Input
            label={controls.other}
            name="brand"
            placeholder="#0F766E"
            value={text}
            error={typed === '' || isBrand(typed) ? undefined : controls.invalid}
            fullWidth
            autoComplete="off"
            spellCheck={false}
            wrapperClassName={styles.field}
            onChange={({ target }) => type(target.value)}
          />
        </div>

        <p className={styles.note}>
          <span className={styles.dot} style={{ '--swatch-color': light } as CSSProperties} aria-hidden="true" />
          <span className={styles.dot} style={{ '--swatch-color': dark } as CSSProperties} aria-hidden="true" />
          <span>{controls.note(look.brand !== defaultBrand, light, dark)}</span>
        </p>
      </div>

      <SegmentedControl label={texts.shape} items={shapeItemsOf(texts)} value={look.shape} onValueChange={(shape: string) => change({ shape: shape as LookShape })} size="sm" fullWidth />
      <Select label={controls.font} options={fontOptions} value={look.font} onChange={({ target }) => change({ font: target.value as LookFont })} fullWidth />
      <Switch label={texts.compact} helperText={texts.compactHelp} checked={look.compact} onChange={({ target }) => change({ compact: target.checked })} />
      <SegmentedControl label={controls.mode} items={modeItems} value={mode} onValueChange={(next: string) => setMode(next as ColorMode)} size="sm" fullWidth />

      <div>
        <Button variant="ghost" disabled={sameLook(look, defaultLook)} onClick={() => onLookChange(defaultLook)}>
          {controls.reset}
        </Button>
      </div>
    </Card>
  )
}

export default Controls
