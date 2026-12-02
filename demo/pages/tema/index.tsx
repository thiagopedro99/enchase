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
import { useTemaTexts } from './useTemaTexts.ts'
import { useDensity } from '../../density.ts'
import { searchOf } from './defaultData.ts'
import styles from './styles.module.css'

import type { TemaProps } from './types.ts'

const Tema = ({ look, onLookChange }: TemaProps) => {
  const theme = useMemo(() => createTheme(themeOf(look)), [look])
  const { title, header, preview } = useTemaTexts()

  useDensity(look.compact)

  useEffect(() => {
    replaceSearch(searchOf(look))
  }, [look])

  return (
    <SitePage title={title}>
      <section aria-labelledby="tema-title">
        <PageHeader id="tema-title" eyebrow={header.eyebrow} title={header.title} lead={header.lead} />

        <Container maxWidth="xl" className={styles.body}>
          <div className={styles.grid}>
            <Controls look={look} onLookChange={onLookChange} theme={theme} />

            <div className={styles.results}>
              <section className={styles.block} aria-labelledby="tema-previa">
                <h2 id="tema-previa" className={styles.heading}>
                  {preview}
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
