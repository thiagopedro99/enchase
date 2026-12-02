import { Container } from 'enchase'

import KeyboardDemo from './subcomponentes/KeyboardDemo/index.tsx'
import HeadlessDemo from './subcomponentes/HeadlessDemo/index.tsx'
import CascadeDemo from './subcomponentes/CascadeDemo/index.tsx'
import WeightDemo from './subcomponentes/WeightDemo/index.tsx'
import StylesDemo from './subcomponentes/StylesDemo/index.tsx'
import MotionDemo from './subcomponentes/MotionDemo/index.tsx'
import ModeDemo from './subcomponentes/ModeDemo/index.tsx'
import SectionHeading from '../SectionHeading/index.tsx'
import { useLandingTexts } from '../../useTexts.ts'
import Cell from './subcomponentes/Cell/index.tsx'
import Reveal from '../Reveal/index.tsx'
import styles from './styles.module.css'

import type { BentoProps } from './types.ts'
import type { PointerEvent } from 'react'

const shine = ({ currentTarget, clientX, clientY, pointerType }: PointerEvent<HTMLUListElement>) => {
  if (pointerType !== 'mouse') return

  currentTarget.querySelectorAll<HTMLElement>('[data-shine]').forEach((element) => {
    const { left, top } = element.getBoundingClientRect()

    element.style.setProperty('--landing-shine-x', `${clientX - left}px`)
    element.style.setProperty('--landing-shine-y', `${clientY - top}px`)
  })
}

const Bento = ({ look, onLookChange }: BentoProps) => {
  const { bento } = useLandingTexts()

  return (
    <section id="recursos" className={styles.section} aria-labelledby="recursos-title">
      <Container maxWidth="xl" className={styles.content}>
        <Reveal>
          <SectionHeading id="recursos-title" eyebrow={bento.eyebrow} title={bento.title} lead={bento.lead} />
        </Reveal>

        <Reveal>
          <ul className={styles.grid} onPointerMove={shine}>
            <Cell span="wide" title={bento.keyboard.title} text={bento.keyboard.text}>
              <KeyboardDemo />
            </Cell>
            <Cell title={bento.weight.title} text={bento.weight.text}>
              <WeightDemo />
            </Cell>
            <Cell title={bento.styles.title} text={bento.styles.text}>
              <StylesDemo look={look} onLookChange={onLookChange} />
            </Cell>
            <Cell title={bento.motion.title} text={bento.motion.text}>
              <MotionDemo />
            </Cell>
            <Cell title={bento.mode.title} text={bento.mode.text}>
              <ModeDemo />
            </Cell>
            <Cell span="half" title={bento.cascade.title} text={bento.cascade.text}>
              <CascadeDemo />
            </Cell>
            <Cell span="half" title={bento.headless.title} text={bento.headless.text}>
              <HeadlessDemo />
            </Cell>
          </ul>
        </Reveal>
      </Container>
    </section>
  )
}

export default Bento
