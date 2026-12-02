import { Accordion, Container } from 'enchase'

import SectionHeading from '../SectionHeading/index.tsx'
import { useLandingTexts } from '../../useTexts.ts'
import { defaultOpen } from './defaultData.ts'
import styles from './styles.module.css'

const Faq = () => {
  const { faq } = useLandingTexts()

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <Container maxWidth="md" className={styles.content}>
        <SectionHeading id="faq-title" eyebrow={faq.eyebrow} title={faq.title} />
        <Accordion items={faq.items} defaultValue={defaultOpen} className={styles.list} />
      </Container>
    </section>
  )
}

export default Faq
