import { Button, Card, Input, useToast } from 'enchase'
import { themeCss } from 'enchase/theme'
import { useMemo } from 'react'

import { snippetOf } from '../../../landing/subcomponentes/Playground/defaultData.ts'
import CodeBlock from '../../../../components/CodeBlock/index.tsx'
import { searchOf, themeFileName } from '../../defaultData.ts'
import { useSite } from '../../../../site.ts'
import styles from './styles.module.css'

import type { OutputProps } from './types.ts'

const size = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })

const Output = ({ look, theme }: OutputProps) => {
  const toast = useToast()
  const { paths } = useSite()
  const css = useMemo(() => themeCss(theme), [theme])
  const link = `${window.location.origin}${paths.theme}${searchOf(look)}`

  const copy = (text: string, done: string) => {
    navigator.clipboard.writeText(text).then(
      () => toast.success(done, 3000),
      () => toast.error('Não foi possível copiar. Selecione o texto e copie.', 5000)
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
        Código
      </h2>

      <CodeBlock label="O tema no seu app" language="tsx" code={snippetOf(look)} copy />

      <Card variant="outlined" className={styles.card}>
        <div className={styles.text}>
          <h3 className={styles.title}>O mesmo tema como arquivo CSS</h3>
          <p className={styles.lead}>
            As variáveis do tema, nos modos claro e escuro, em cerca de {size.format(css.length / 1024)} kB. Sirva no lugar de <code>enchase/theme.css</code> para o tema já vir na primeira resposta do servidor. O tema continua indo no <code>ColorModeProvider</code>.
          </p>
        </div>
        <div className={styles.actions}>
          <Button variant="outline" onClick={download}>
            Baixar {themeFileName}
          </Button>
          <Button variant="ghost" onClick={() => copy(css, 'CSS do tema copiado')}>
            Copiar o CSS
          </Button>
        </div>
      </Card>

      <Card variant="outlined" className={styles.card}>
        <div className={styles.text}>
          <h3 className={styles.title}>Link deste tema</h3>
          <p className={styles.lead}>O endereço da página guarda as suas escolhas. Quem abrir o link vê o mesmo tema.</p>
        </div>
        <div className={styles.share}>
          <Input label="Endereço" name="link" value={link} readOnly fullWidth wrapperClassName={styles.address} onFocus={({ target }) => target.select()} />
          <Button variant="outline" onClick={() => copy(link, 'Link copiado')}>
            Copiar o link
          </Button>
        </div>
      </Card>
    </section>
  )
}

export default Output
