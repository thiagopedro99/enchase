import { ButtonLink, Container } from 'enchase'

import { docsUrl, repositoryUrl } from '../../../../defaultData.ts'
import InstallCommand from '../InstallCommand/index.tsx'
import { useLandingTexts } from '../../useTexts.ts'
import Reveal from '../Reveal/index.tsx'
import styles from './styles.module.css'

const Cta = () => {
  const { cta } = useLandingTexts()

  return (
    <section className={styles.section} aria-labelledby="cta-title">
      <Container maxWidth="xl">
        <Reveal>
          <div className={styles.panel}>
            <span className={styles.backdrop} aria-hidden="true" />
            <h2 id="cta-title" className={styles.title}>
              {cta.title}
            </h2>
            <p className={styles.lead}>{cta.lead}</p>
            <InstallCommand />
            <div className={styles.actions}>
              <ButtonLink href={docsUrl} size="lg" native>
                {cta.docs}
              </ButtonLink>
              <ButtonLink href={repositoryUrl} target="_blank" variant="outline" size="lg">
                {cta.github}
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

export default Cta
