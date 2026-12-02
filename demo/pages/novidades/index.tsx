import { Badge, ButtonLink, Container, useScrollSpy } from 'enchase'
import { useMemo, useState } from 'react'

import { anchorOf, currentVersion, releases } from './defaultData.ts'
import VersionIndex from './subcomponentes/VersionIndex/index.tsx'
import { changelogUrl, packageUrl } from '../../defaultData.ts'
import PageHeader from '../../components/PageHeader/index.tsx'
import SitePage from '../../components/SitePage/index.tsx'
import Release from './subcomponentes/Release/index.tsx'
import Older from './subcomponentes/Older/index.tsx'
import { useNovidadesTexts } from './useNovidadesTexts.ts'
import { useSite } from '../../site.ts'
import styles from './styles.module.css'
import { noteOf } from './notes.ts'

const Novidades = () => {
  const { language } = useSite()
  const { name, header, releases: releaseTexts } = useNovidadesTexts()
  const [onlyBehavior, setOnlyBehavior] = useState(false)
  const notes = useMemo(() => releases.map((release) => noteOf(release, releaseTexts[release.version], language)), [releaseTexts, language])
  const shown = useMemo(() => notes.filter(({ behavior }) => !onlyBehavior || behavior), [notes, onlyBehavior])
  const ids = useMemo(() => shown.map(({ version }) => anchorOf(version)), [shown])
  const activeId = useScrollSpy(ids) ?? ids[0]

  return (
    <SitePage title={name}>
      <section aria-labelledby="novidades-title">
        <PageHeader id="novidades-title" eyebrow={name} title={header.title} lead={header.lead}>
          <span className={styles.current}>
            {header.current}
            <Badge variant="primary">{currentVersion}</Badge>
          </span>
          <ButtonLink href={changelogUrl} target="_blank" variant="outline">
            {header.changelog}
          </ButtonLink>
          <ButtonLink href={packageUrl} target="_blank" variant="ghost">
            {header.npm}
          </ButtonLink>
        </PageHeader>

        <Container maxWidth="xl" className={styles.grid}>
          <VersionIndex releases={shown} activeId={activeId} onlyBehavior={onlyBehavior} onOnlyBehaviorChange={setOnlyBehavior} />

          <div className={styles.releases}>
            {shown.map((release) => (
              <Release key={release.version} release={release} />
            ))}
            <Older />
          </div>
        </Container>
      </section>
    </SitePage>
  )
}

export default Novidades
