import { Container, Tabs } from 'enchase'
import { useMemo } from 'react'

import StylePicker from '../landing/subcomponentes/StylePicker/index.tsx'
import PageHeader from '../../components/PageHeader/index.tsx'
import SitePage from '../../components/SitePage/index.tsx'
import { exampleParameter, examples } from './defaultData.ts'
import { useExemplosTexts } from './useExemplosTexts.ts'
import Example from './subcomponentes/Example/index.tsx'
import { setSearch, useSearch } from '../../router.ts'
import styles from './styles.module.css'

import type { ExemplosProps } from './types.ts'

const Exemplos = ({ look, onLookChange }: ExemplosProps) => {
  const texts = useExemplosTexts()
  const chosen = new URLSearchParams(useSearch()).get(exampleParameter)
  const current = examples.find(({ id }) => id === chosen) ?? examples[0]

  const items = useMemo(
    () =>
      examples.map((definition) => {
        const example = { ...definition, ...texts.examples[definition.id] }

        return { value: example.id, label: example.label, content: example.id === current?.id ? <Example example={example} /> : null }
      }),
    [current, texts]
  )

  return (
    <SitePage title={texts.title}>
      <section aria-labelledby="exemplos-title">
        <PageHeader id="exemplos-title" eyebrow={texts.header.eyebrow} title={texts.header.title} lead={texts.header.lead} />

        <Container maxWidth="xl" className={styles.body}>
          {texts.languageNote && <p className={styles.note}>{texts.languageNote}</p>}

          <div className={styles.picker}>
            <StylePicker name={texts.stylePicker} labelled value={look.style} onChange={(style) => onLookChange({ ...look, style })} />
          </div>

          <Tabs ariaLabel={texts.tabs} items={items} value={current?.id ?? ''} onValueChange={(id) => setSearch(`?${exampleParameter}=${id}`)} />
        </Container>
      </section>
    </SitePage>
  )
}

export default Exemplos
