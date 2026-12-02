import { Button, Card, Input, useToast } from 'enchase'
import { themeCss } from 'enchase/theme'
import { useMemo } from 'react'

import { snippetOf } from '../../../landing/subcomponentes/Playground/defaultData.ts'
import CodeBlock from '../../../../components/CodeBlock/index.tsx'
import { searchOf, themeFileName } from '../../defaultData.ts'
import { useTemaTexts } from '../../useTemaTexts.ts'
import { useSite } from '../../../../site.ts'
import styles from './styles.module.css'

import type { OutputProps } from './types.ts'

const Output = ({ look, theme }: OutputProps) => {
  const toast = useToast()
  const { language, paths, texts } = useSite()
  const { output } = useTemaTexts()
  const css = useMemo(() => themeCss(theme), [theme])
  const size = useMemo(() => new Intl.NumberFormat(language, { maximumFractionDigits: 0 }), [language])
  const link = `${window.location.origin}${paths.theme}${searchOf(look)}`

  const copy = (text: string, done: string) => {
    navigator.clipboard.writeText(text).then(
      () => toast.success(done, 3000),
      () => toast.error(texts.copy.failed, 5000)
    )
  }

  const download = () => {
    const address = URL.createObjectURL(new Blob([css], { type: 'text/css' }))
    const anchor = document.createElement('a')

    anchor.href = address
    anchor.download = themeFileName
    anchor.click()
    URL.revokeObjectURL(address)
  }

  return (
    <section className={styles.block} aria-labelledby="tema-codigo">
      <h2 id="tema-codigo" className={styles.heading}>
        {output.title}
      </h2>

      <CodeBlock label={output.code} language="tsx" code={snippetOf(look)} copy />

      <Card variant="outlined" className={styles.card}>
        <div className={styles.text}>
          <h3 className={styles.title}>{output.fileTitle}</h3>
          <p className={styles.lead}>{output.fileLead(size.format(css.length / 1024))}</p>
        </div>
        <div className={styles.actions}>
          <Button variant="outline" onClick={download}>
            {output.download(themeFileName)}
          </Button>
          <Button variant="ghost" onClick={() => copy(css, output.cssCopied)}>
            {output.copyCss}
          </Button>
        </div>
      </Card>

      <Card variant="outlined" className={styles.card}>
        <div className={styles.text}>
          <h3 className={styles.title}>{output.linkTitle}</h3>
          <p className={styles.lead}>{output.linkLead}</p>
        </div>
        <div className={styles.share}>
          <Input label={output.address} name="link" value={link} readOnly fullWidth wrapperClassName={styles.address} onFocus={({ target }) => target.select()} />
          <Button variant="outline" onClick={() => copy(link, output.linkCopied)}>
            {output.copyLink}
          </Button>
        </div>
      </Card>
    </section>
  )
}

export default Output
