import { Alert, Button, Flex, Input, useToast } from 'enchase'
import { useEffect, useRef, useState } from 'react'

import type { FormEvent } from 'react'

type Answer = { ok: true } | { ok: false; field?: 'email'; message: string }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const answers: Record<string, Answer> = {
  'ana@company.com': { ok: false, field: 'email', message: 'This email is already on the team.' },
  'fail@company.com': { ok: false, message: 'The server did not respond. Try again in a moment.' }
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
      refuse('Enter a valid email, like you@company.com.')

      return
    }

    setSending(true)

    const answer = await invite(email)

    if (!mounted.current) return

    setSending(false)

    if (answer.ok) {
      toast.success(`Invitation to ${email} checked. This example does not send anything.`)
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
          <Alert variant="error" title="The invitation was not sent">
            {failure}
          </Alert>
        )}

        <Input ref={field} name="email" type="email" label="Email of the person you want to invite" autoComplete="off" helperText="Use ana@company.com to see a field error and fail@company.com to see a general error." required fullWidth value={email} error={problem} onChange={({ target }) => type(target.value)} />

        <div>
          <Button type="submit" loading={sending} loadingText="Sending…">
            Send invitation
          </Button>
        </div>
      </Flex>
    </form>
  )
}

export default ServerForm
