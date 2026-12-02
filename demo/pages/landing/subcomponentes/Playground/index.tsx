import { ButtonLink, Card, Container, SegmentedControl, Switch } from 'enchase'

import CodeBlock from '../../../../components/CodeBlock/index.tsx'
import { useLandingTexts, useLookTexts } from '../../useTexts.ts'
import { brands, defaultBrand } from '../../defaultData.ts'
import { shapeItemsOf, snippetOf } from './defaultData.ts'
import { useSite } from '../../../../site.ts'
import SectionHeading from '../SectionHeading/index.tsx'
import StylePicker from '../StylePicker/index.tsx'
import Showcase from '../Showcase/index.tsx'
import styles from './styles.module.css'

import type { Look, LookShape } from '../../types.ts'
import type { PlaygroundProps } from './types.ts'
import type { CSSProperties } from 'react'

const Playground = ({ look, onLookChange }: PlaygroundProps) => {
  const { paths } = useSite()
  const { playground } = useLandingTexts()
  const texts = useLookTexts()
  const change = (patch: Partial<Look>) => onLookChange({ ...look, ...patch })

  const brandItems = brands.map(({ value, id }) => ({
    value,
    ariaLabel: texts.brands[id],
    label: <span className={styles.swatch} data-auto={value === defaultBrand ? '' : undefined} style={{ '--swatch-color': value } as CSSProperties} />
  }))

  return (
    <section id="playground" className={styles.section} aria-labelledby="playground-title">
      <Container maxWidth="xl" className={styles.content}>
        <SectionHeading id="playground-title" eyebrow={playground.eyebrow} title={playground.title} lead={playground.lead} />

        <div className={styles.grid}>
          <Card variant="outlined" className={styles.controls}>
            <StylePicker name={texts.style} value={look.style} onChange={(style) => change({ style })} labelled />
            <SegmentedControl label={texts.brand} items={brandItems} value={look.brand} onValueChange={(brand: string) => change({ brand })} size="sm" fullWidth />
            <SegmentedControl label={texts.shape} items={shapeItemsOf(texts)} value={look.shape} onValueChange={(shape: string) => change({ shape: shape as LookShape })} size="sm" fullWidth />
            <Switch label={texts.compact} helperText={texts.compactHelp} checked={look.compact} onChange={(event) => change({ compact: event.target.checked })} />
            <CodeBlock label={playground.snippet} language="tsx" code={snippetOf(look)} copy />
            <div>
              <ButtonLink href={paths.theme} variant="outline">
                {playground.builder}
              </ButtonLink>
            </div>
          </Card>

          <Showcase />
        </div>
      </Container>
    </section>
  )
}

export default Playground
