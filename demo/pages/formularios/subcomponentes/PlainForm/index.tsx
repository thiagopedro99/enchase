import { Button, Checkbox, Flex, Input, Select, useToast } from 'enchase'
import { useState } from 'react'

import type { FormEvent } from 'react'

type Values = { name: string; email: string; plan: string; terms: boolean }

type Problems = Partial<Record<keyof Values, string>>

const planOptions = [
  { value: 'inicial', label: 'Inicial' },
  { value: 'equipe', label: 'Equipe' },
  { value: 'empresa', label: 'Empresa' }
]

const fields: (keyof Values)[] = ['name', 'email', 'plan', 'terms']

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const empty: Values = { name: '', email: '', plan: '', terms: false }

const check = ({ name, email, plan, terms }: Values): Problems => ({
  ...(name.trim() ? {} : { name: 'Informe o seu nome.' }),
  ...(emailPattern.test(email) ? {} : { email: 'Informe um e-mail válido, como voce@empresa.com.' }),
  ...(plan ? {} : { plan: 'Escolha um plano.' }),
  ...(terms ? {} : { terms: 'Aceite os termos para continuar.' })
})

const PlainForm = () => {
  const toast = useToast()
  const [values, setValues] = useState(empty)
  const [problems, setProblems] = useState<Problems>({})
  const [sent, setSent] = useState(false)

  const change = (patch: Partial<Values>) => {
    const next = { ...values, ...patch }

    setValues(next)

    if (sent) setProblems(check(next))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const found = check(values)
    const first = fields.find((field) => found[field])

    setSent(true)
    setProblems(found)

    if (first) {
      const control = event.currentTarget.elements.namedItem(first)

      if (control instanceof HTMLElement) control.focus()

      return
    }

    toast.success('Conta conferida. Este exemplo não envia nada.')
    setValues(empty)
    setSent(false)
  }

  return (
    <form noValidate onSubmit={submit}>
      <Flex direction="column" gap="1.25rem">
        <Input name="name" label="Nome" autoComplete="name" required fullWidth value={values.name} error={problems.name} onChange={({ target }) => change({ name: target.value })} />
        <Input name="email" type="email" label="E-mail" autoComplete="email" helperText="Só para avisos da conta." required fullWidth value={values.email} error={problems.email} onChange={({ target }) => change({ email: target.value })} />
        <Select name="plan" label="Plano" placeholder="Escolha um plano" options={planOptions} required fullWidth value={values.plan} error={problems.plan} onChange={({ target }) => change({ plan: target.value })} />
        <Checkbox name="terms" label="Li e aceito os termos de uso" checked={values.terms} error={problems.terms} onChange={({ target }) => change({ terms: target.checked })} />

        <div>
          <Button type="submit">Criar conta</Button>
        </div>
      </Flex>
    </form>
  )
}

export default PlainForm
