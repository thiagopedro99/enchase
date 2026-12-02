import { Button, Checkbox, Flex, Input, Select, useToast } from 'enchase'
import { useState } from 'react'

import type { FormEvent } from 'react'

type Values = { name: string; email: string; plan: string; terms: boolean }

type Problems = Partial<Record<keyof Values, string>>

const planOptions = [
  { value: 'starter', label: 'Starter' },
  { value: 'team', label: 'Team' },
  { value: 'company', label: 'Company' }
]

const fields: (keyof Values)[] = ['name', 'email', 'plan', 'terms']

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const empty: Values = { name: '', email: '', plan: '', terms: false }

const check = ({ name, email, plan, terms }: Values): Problems => ({
  ...(name.trim() ? {} : { name: 'Enter your name.' }),
  ...(emailPattern.test(email) ? {} : { email: 'Enter a valid email, like you@company.com.' }),
  ...(plan ? {} : { plan: 'Choose a plan.' }),
  ...(terms ? {} : { terms: 'Accept the terms to continue.' })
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

    toast.success('Account checked. This example does not send anything.')
    setValues(empty)
    setSent(false)
  }

  return (
    <form noValidate onSubmit={submit}>
      <Flex direction="column" gap="1.25rem">
        <Input name="name" label="Name" autoComplete="name" required fullWidth value={values.name} error={problems.name} onChange={({ target }) => change({ name: target.value })} />
        <Input name="email" type="email" label="Email" autoComplete="email" helperText="Only for account notices." required fullWidth value={values.email} error={problems.email} onChange={({ target }) => change({ email: target.value })} />
        <Select name="plan" label="Plan" placeholder="Choose a plan" options={planOptions} required fullWidth value={values.plan} error={problems.plan} onChange={({ target }) => change({ plan: target.value })} />
        <Checkbox name="terms" label="I have read and accept the terms of use" checked={values.terms} error={problems.terms} onChange={({ target }) => change({ terms: target.checked })} />

        <div>
          <Button type="submit">Create account</Button>
        </div>
      </Flex>
    </form>
  )
}

export default PlainForm
