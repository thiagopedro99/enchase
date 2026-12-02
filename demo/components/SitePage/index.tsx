import { Alert, Container, Layout } from 'enchase'
import { useEffect, useMemo } from 'react'

import { brand, footerPropsOf, siteNavigationOf } from '../../defaultData.ts'
import LanguageLink from '../LanguageLink/index.tsx'
import { useSite } from '../../site.ts'
import styles from './styles.module.css'

import type { SitePageProps } from './types.ts'

const SitePage = ({ title, actions, children }: SitePageProps) => {
  const { texts, paths, translated } = useSite()
  const navigation = useMemo(() => siteNavigationOf(texts, paths), [texts, paths])
  const footer = useMemo(() => footerPropsOf(texts, paths), [texts, paths])

  useEffect(() => {
    document.title = texts.titleOf(title)
  }, [texts, title])

  return (
    <Layout
      className={styles.page}
      navigation="navbar"
      translucent
      maxWidth="full"
      padding={false}
      brand={brand}
      navigationSections={navigation}
      footerProps={footer}
      persistentActions={
        <>
          {actions}
          <LanguageLink />
        </>
      }
    >
      {!translated && (
        <Container maxWidth="xl" className={styles.notice}>
          <Alert variant="info" title={texts.untranslated.title}>
            {texts.untranslated.text}
          </Alert>
        </Container>
      )}
      {children}
    </Layout>
  )
}

export default SitePage
