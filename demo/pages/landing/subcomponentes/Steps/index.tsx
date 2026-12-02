import { Button, Container, Link } from 'enchase'

import CodeBlock from '../../../../components/CodeBlock/index.tsx'
import SectionHeading from '../SectionHeading/index.tsx'
import { stylingGuideUrl } from '../../defaultData.ts'
import { useLandingTexts } from '../../useTexts.ts'
import { usageStepId } from './defaultData.ts'
import Reveal from '../Reveal/index.tsx'
import styles from './styles.module.css'

const Steps = () => {
  const { steps } = useLandingTexts()

  return (
    <section id="codigo" className={styles.section} aria-labelledby="codigo-title">
      <Container maxWidth="xl" className={styles.grid}>
        <div className={styles.aside}>
          <SectionHeading id="codigo-title" align="start" eyebrow={steps.eyebrow} title={steps.title} lead={steps.lead} />
          <Link href={stylingGuideUrl} target="_blank">
            {steps.guide}
          </Link>
        </div>

        <ol className={styles.steps}>
          {steps.items.map(({ id, title, text, blocks }, index) => (
            <li key={id} className={styles.step}>
              <Reveal className={styles.body}>
                <span className={styles.number} aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className={styles.title}>{title}</h3>
                <p className={styles.text}>{text}</p>
                {blocks.map(({ label, language, code }) => (
                  <CodeBlock key={label} label={label} language={language} code={code} copy />
                ))}
                {id === usageStepId && (
                  <div className={styles.result}>
                    <span className={styles.resultLabel}>{steps.result}</span>
                    <Button className={styles.salvar}>{steps.button}</Button>
                  </div>
                )}
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

export default Steps
