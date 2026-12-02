import { Alert, Container, Layout, useScrollSpy } from 'enchase'
import { useEffect, useMemo } from 'react'

import { navigationSectionsOf, sectionIds } from './defaultData.ts'
import Playground from './subcomponentes/Playground/index.tsx'
import LanguageLink from '../../components/LanguageLink/index.tsx'
import { brand, footerPropsOf, pageLinksOf } from '../../defaultData.ts'
import { useSite } from '../../site.ts'
import Marquee from './subcomponentes/Marquee/index.tsx'
import Bento from './subcomponentes/Bento/index.tsx'
import Steps from './subcomponentes/Steps/index.tsx'
import Hero from './subcomponentes/Hero/index.tsx'
import Faq from './subcomponentes/Faq/index.tsx'
import Cta from './subcomponentes/Cta/index.tsx'
import { useLandingTexts } from './useTexts.ts'
import { useDensity } from '../../density.ts'
import { revealFrom } from './reveal.ts'
import styles from './styles.module.css'

import type { LandingProps, LookChange } from './types.ts'

const Landing = ({ look, onLookChange }: LandingProps) => {
  const activeSectionId = useScrollSpy(sectionIds)
  const { texts, paths, translated } = useSite()
  const { title, navigation } = useLandingTexts()
  const navigationSections = useMemo(() => navigationSectionsOf(pageLinksOf(texts, paths), navigation), [texts, paths, navigation])
  const footerProps = useMemo(() => footerPropsOf(texts, paths), [texts, paths])

  const paint: LookChange = (next, origin) => revealFrom(origin, () => onLookChange(next))

  useEffect(() => {
    document.title = title
  }, [title])

  useDensity(look.compact)

  return (
    <Layout className={styles.landing} navigation="navbar" translucent maxWidth="full" padding={false} brand={brand} navigationSections={navigationSections} activePageSectionId={activeSectionId} footerProps={footerProps} persistentActions={<LanguageLink />}>
      {!translated && (
        <Container maxWidth="xl" className={styles.notice}>
          <Alert variant="info" title={texts.untranslated.title}>
            {texts.untranslated.text}
          </Alert>
        </Container>
      )}
      <Hero look={look} onLookChange={paint} />
      <Marquee />
      <Bento look={look} onLookChange={paint} />
      <Playground look={look} onLookChange={onLookChange} />
      <Steps />
      <Faq />
      <Cta />
    </Layout>
  )
}

export default Landing
