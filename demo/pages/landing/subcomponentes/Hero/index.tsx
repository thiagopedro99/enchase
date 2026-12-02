import { Badge, ButtonLink, Container, Link } from 'enchase'
import { ChevronRightIcon } from 'enchase/icons'
import { useRef } from 'react'

import { docsUrl, repositoryUrl } from '../../../../defaultData.ts'
import { useSite } from '../../../../site.ts'
import InstallCommand from '../InstallCommand/index.tsx'
import { useLandingTexts } from '../../useTexts.ts'
import { version } from '../../defaultData.ts'
import BrandDial from '../BrandDial/index.tsx'
import styles from './styles.module.css'
import Stage from '../Stage/index.tsx'

import type { HeroProps } from './types.ts'
import type { PointerEvent } from 'react'

const Hero = ({ look, onLookChange }: HeroProps) => {
  const glow = useRef<HTMLSpanElement>(null)
  const { paths } = useSite()
  const { hero } = useLandingTexts()

  const follow = ({ currentTarget, clientX, clientY, pointerType }: PointerEvent<HTMLElement>) => {
    if (pointerType !== 'mouse' || !glow.current) return

    const { left, top } = currentTarget.getBoundingClientRect()

    glow.current.style.setProperty('--landing-glow-x', `${clientX - left}px`)
    glow.current.style.setProperty('--landing-glow-y', `${clientY - top}px`)
    glow.current.dataset.active = ''
  }

  const rest = () => {
    if (glow.current) delete glow.current.dataset.active
  }

  return (
    <section className={styles.hero} aria-labelledby="hero-title" onPointerMove={follow} onPointerLeave={rest}>
      <div className={styles.backdrop} aria-hidden="true">
        <span className={styles.aurora} />
        <span className={styles.dots} />
        <span ref={glow} className={styles.glow} />
      </div>

      <Container maxWidth="xl" className={styles.content}>
        <div className={styles.copy}>
          <Link href={paths.news} className={styles.announcement}>
            <Badge variant="primary" size="sm">
              {hero.announcement(version)}
            </Badge>
            <span>{hero.news}</span>
            <ChevronRightIcon size={16} />
          </Link>

          <h1 id="hero-title" className={styles.title}>
            {hero.title((word) => (
              <span className={styles.accent}>{word}</span>
            ))}
          </h1>

          <p className={styles.lead}>{hero.lead}</p>

          <div className={styles.actions}>
            <ButtonLink href={docsUrl} size="lg" native>
              {hero.start}
            </ButtonLink>
            <ButtonLink href={repositoryUrl} target="_blank" variant="outline" size="lg">
              {hero.github}
            </ButtonLink>
          </div>

          <InstallCommand />
        </div>

        <BrandDial look={look} onLookChange={onLookChange} />

        <Stage />
      </Container>
    </section>
  )
}

export default Hero
