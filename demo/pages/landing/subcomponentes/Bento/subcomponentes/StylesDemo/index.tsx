import { Badge, Button, Switch } from 'enchase'

import { useRevealOrigin } from '../../../../useRevealOrigin.ts'
import StylePicker from '../../../StylePicker/index.tsx'
import { useLandingTexts } from '../../../../useTexts.ts'
import styles from './styles.module.css'

import type { StylesDemoProps } from './types.ts'

const StylesDemo = ({ look, onLookChange }: StylesDemoProps) => {
  const { handlers, origin } = useRevealOrigin()
  const texts = useLandingTexts().bento.styles

  return (
    <div className={styles.demo} {...handlers}>
      <StylePicker name={texts.picker} value={look.style} onChange={(style) => onLookChange({ ...look, style }, origin())} size="sm" />
      <div className={styles.preview}>
        <Button size="sm">{texts.save}</Button>
        <Button size="sm" variant="outline">
          {texts.cancel}
        </Button>
        <Badge variant="success">{texts.live}</Badge>
        <Switch label={texts.notices} defaultChecked />
      </div>
    </div>
  )
}

export default StylesDemo
