import { Container, Tabs } from 'enchase'
import { useMemo } from 'react'

import StylePicker from '../landing/subcomponentes/StylePicker/index.tsx'
import PageHeader from '../../components/PageHeader/index.tsx'
import SitePage from '../../components/SitePage/index.tsx'
import { exampleParameter, examples } from './defaultData.ts'
import Example from './subcomponentes/Example/index.tsx'
import { setSearch, useSearch } from '../../router.ts'
import styles from './styles.module.css'

import type { ExemplosProps } from './types.ts'

const Exemplos = ({ look, onLookChange }: ExemplosProps) => {
  const chosen = new URLSearchParams(useSearch()).get(exampleParameter)
  const current = examples.find(({ id }) => id === chosen) ?? examples[0]
  const items = useMemo(() => examples.map((example) => ({ value: example.id, label: example.label, content: example.id === current?.id ? <Example example={example} /> : null })), [current])

  return (
    <SitePage title="Exemplos">
      <section aria-labelledby="exemplos-title">
        <PageHeader
          id="exemplos-title"
          eyebrow="Exemplos"
          title="Telas prontas para copiar"
          lead="Cinco telas comuns de produto, montadas só com componentes da Enchase. Troque o estilo e veja a mesma tela em cada um: o código não muda."
        />

        <Container maxWidth="xl" className={styles.body}>
          <div className={styles.picker}>
            <StylePicker name="Estilo das telas" labelled value={look.style} onChange={(style) => onLookChange({ ...look, style })} />
          </div>

          <Tabs ariaLabel="Telas de exemplo" items={items} value={current?.id ?? ''} onValueChange={(id) => setSearch(`?${exampleParameter}=${id}`)} />
        </Container>
      </section>
    </SitePage>
  )
}

export default Exemplos
