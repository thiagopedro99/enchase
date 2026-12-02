import { Container } from 'enchase'
import { createTheme } from 'enchase/theme'
import { useEffect, useMemo } from 'react'

import Showcase from '../landing/subcomponentes/Showcase/index.tsx'
import PageHeader from '../../components/PageHeader/index.tsx'
import SitePage from '../../components/SitePage/index.tsx'
import Controls from './subcomponentes/Controls/index.tsx'
import Contrast from './subcomponentes/Contrast/index.tsx'
import Output from './subcomponentes/Output/index.tsx'
import { themeOf } from '../landing/defaultData.ts'
import { replaceSearch } from '../../router.ts'
import { useDensity } from '../../density.ts'
import { searchOf } from './defaultData.ts'
import styles from './styles.module.css'

import type { TemaProps } from './types.ts'

const Tema = ({ look, onLookChange }: TemaProps) => {
  const theme = useMemo(() => createTheme(themeOf(look)), [look])

  useDensity(look.compact)

  useEffect(() => {
    replaceSearch(searchOf(look))
  }, [look])

  return (
    <SitePage title="Construtor de tema">
      <section aria-labelledby="tema-title">
        <PageHeader
          id="tema-title"
          eyebrow="Tema"
          title="Monte o tema do seu app"
          lead="Escolha o estilo, a cor da marca, os cantos, a fonte e a densidade. A página inteira muda na hora, o contraste é conferido a cada troca e o código sai pronto para colar."
        />

        <Container maxWidth="xl" className={styles.body}>
          <div className={styles.grid}>
            <Controls look={look} onLookChange={onLookChange} theme={theme} />

            <div className={styles.results}>
              <section className={styles.block} aria-labelledby="tema-previa">
                <h2 id="tema-previa" className={styles.heading}>
                  Prévia
                </h2>
                <Showcase />
              </section>

              <Contrast theme={theme} />
              <Output look={look} theme={theme} />
            </div>
          </div>
        </Container>
      </section>
    </SitePage>
  )
}

export default Tema
