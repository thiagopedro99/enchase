import { Alert, Button, Flex, Input, useToast } from 'enchase'
import { useEffect, useRef, useState } from 'react'

import type { FormEvent } from 'react'

type Answer = { ok: true } | { ok: false; field?: 'email'; message: string }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const answers: Record<string, Answer> = {
  'ana@empresa.com': { ok: false, field: 'email', message: 'Este e-mail já faz parte do time.' },
  'falha@empresa.com': { ok: false, message: 'O servidor não respondeu. Tente de novo em instantes.' }
}

const invite = (email: string) =>
  new Promise<Answer>((resolve) => {
    window.setTimeout(() => resolve(answers[email] ?? { ok: true }), 900)
  })

const ServerForm = () => {
  const toast = useToast()
  const field = useRef<HTMLInputElement>(null)
  const mounted = useRef(true)
  const [email, setEmail] = useState('')
  const [problem, setProblem] = useState<string>()
  const [failure, setFailure] = useState<string>()
  const [sending, setSending] = useState(false)

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
    }
  }, [])

  const refuse = (message: string) => {
    setProblem(message)
    field.current?.focus()
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (sending) return

    setFailure(undefined)

    if (!emailPattern.test(email)) {
      refuse('Informe um e-mail válido, como voce@empresa.com.')

      return
    }

    setSending(true)

    const answer = await invite(email)

    if (!mounted.current) return

    setSending(false)

    if (answer.ok) {
      toast.success(`Convite para ${email} conferido. Este exemplo não envia nada.`)
      setEmail('')
    } else if (answer.field) refuse(answer.message)
    else setFailure(answer.message)
  }

  const type = (value: string) => {
    setEmail(value)
    setProblem(undefined)
  }

  return (
    <form noValidate onSubmit={submit}>
      <Flex direction="column" gap="1.25rem">
        {failure && (
          <Alert variant="error" title="O convite não foi enviado">
            {failure}
          </Alert>
        )}

        <Input ref={field} name="email" type="email" label="E-mail de quem você quer convidar" autoComplete="off" helperText="Use ana@empresa.com para ver um erro do campo e falha@empresa.com para ver um erro geral." required fullWidth value={email} error={problem} onChange={({ target }) => type(target.value)} />

        <div>
          <Button type="submit" loading={sending} loadingText="Enviando…">
            Enviar convite
          </Button>
        </div>
      </Flex>
    </form>
  )
}

export default ServerForm
