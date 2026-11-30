import { Button, Card, Checkbox, Divider, Input, Link, useToast } from 'enchase'
import { useEffect, useRef, useState } from 'react'

import styles from './styles.module.css'

import type { FormEvent } from 'react'

type Problems = { email?: string; password?: string }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const check = (email: string, password: string): Problems => ({
  ...(emailPattern.test(email) ? {} : { email: 'Informe um e-mail válido, como voce@empresa.com.' }),
  ...(password.length >= 8 ? {} : { password: 'A senha tem pelo menos 8 caracteres.' })
})

const LoginExample = () => {
  const toast = useToast()
  const timer = useRef<number | undefined>(undefined)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [problems, setProblems] = useState<Problems>({})
  const [sending, setSending] = useState(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const found = check(email, password)

    setProblems(found)

    if (found.email || found.password) return

    setSending(true)
    timer.current = window.setTimeout(() => {
      setSending(false)
      toast.success('Tudo certo. Este exemplo não envia nada.')
    }, 1200)
  }

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <div className={styles.heading}>
          <span className={styles.brand}>Atlas</span>
          <h2 className={styles.title}>Entrar na sua conta</h2>
          <p className={styles.lead}>Use o e-mail do seu time para continuar.</p>
        </div>

        <form className={styles.form} noValidate onSubmit={submit}>
          <Input name="email" type="email" label="E-mail" autoComplete="email" placeholder="voce@empresa.com" required fullWidth value={email} onChange={({ target }) => setEmail(target.value)} error={problems.email} />
          <Input name="password" type="password" label="Senha" autoComplete="current-password" passwordToggle required fullWidth value={password} onChange={({ target }) => setPassword(target.value)} error={problems.password} />

          <div className={styles.row}>
            <Checkbox name="remember" label="Manter conectado" defaultChecked />
            <Link href="#recuperar">Esqueci a senha</Link>
          </div>

          <Button type="submit" fullWidth loading={sending} loadingText="Entrando…">
            Entrar
          </Button>
        </form>

        <Divider>ou</Divider>

        <Button variant="outline" fullWidth onClick={() => toast.info('Aqui entraria o login único da empresa.')}>
          Continuar com o login da empresa
        </Button>

        <p className={styles.footer}>
          Ainda não tem conta? <Link href="#criar">Criar conta</Link>
        </p>
      </Card>
    </div>
  )
}

export default LoginExample
