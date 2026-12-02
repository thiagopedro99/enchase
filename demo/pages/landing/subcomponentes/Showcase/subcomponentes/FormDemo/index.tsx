import { Button, Checkbox, Input, Select, Slider, useToast } from 'enchase'

import { defaultPlan, planIds, seats } from './defaultData.ts'
import { useShowcaseTexts } from '../../../../useTexts.ts'
import styles from './styles.module.css'

import type { FormEvent } from 'react'

const FormDemo = () => {
  const toast = useToast()
  const { form } = useShowcaseTexts()
  const plans = planIds.map((value) => ({ value, label: form.plans[value] }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    toast.success(form.created, 5000)
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.fields}>
        <Input name="name" label={form.name} autoComplete="name" required fullWidth />
        <Input name="email" type="email" label={form.email} autoComplete="email" helperText={form.emailHelp} required fullWidth />
        <Input name="password" type="password" label={form.password} autoComplete="new-password" required fullWidth />
        <Select name="plan" label={form.plan} options={plans} defaultValue={defaultPlan} fullWidth />
      </div>
      <Slider name="seats" label={form.seats} min={seats.min} max={seats.max} defaultValue={seats.initial} showValue />
      <Checkbox name="terms" label={form.terms} required />
      <div className={styles.actions}>
        <Button type="reset" variant="ghost">
          {form.reset}
        </Button>
        <Button type="submit">{form.submit}</Button>
      </div>
    </form>
  )
}

export default FormDemo
