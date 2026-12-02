import { Button, Checkbox, Combobox, DatePicker, Flex, Input, RadioGroup, Select, useToast } from 'enchase'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const ticketOptions = [
  { value: 'padrao', label: 'Padrão' },
  { value: 'estudante', label: 'Estudante' },
  { value: 'time', label: 'Time' }
]

const countryOptions = [
  { value: 'br', label: 'Brasil' },
  { value: 'pt', label: 'Portugal' },
  { value: 'ar', label: 'Argentina' }
]

const attendanceOptions = [
  { value: 'presencial', label: 'Presencial' },
  { value: 'online', label: 'On-line' }
]

const schema = z.object({
  email: z.email('Informe um e-mail válido.'),
  ticket: z.string().min(1, 'Escolha um ingresso.'),
  country: z.string().nullable().pipe(z.string('Escolha um país.')),
  date: z.string().nullable().pipe(z.iso.date('Escolha uma data.')),
  attendance: z.string().min(1, 'Diga como você vai participar.'),
  terms: z.boolean().pipe(z.literal(true, 'Aceite os termos para continuar.'))
})

type FormValues = z.input<typeof schema>

type Registration = z.output<typeof schema>

const defaultValues: FormValues = {
  email: '',
  ticket: '',
  country: null,
  date: null,
  attendance: '',
  terms: false
}

const HookForm = () => {
  const toast = useToast()
  const { register, control, handleSubmit, reset, formState } = useForm<FormValues, unknown, Registration>({ resolver: zodResolver(schema), defaultValues })
  const { errors } = formState

  const submit = ({ email }: Registration) => {
    toast.success(`Inscrição de ${email} conferida. Este exemplo não envia nada.`)
    reset()
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)}>
      <Flex direction="column" gap="1.25rem">
        <Input label="E-mail" type="email" autoComplete="email" helperText="A confirmação vai para este endereço." fullWidth error={errors.email?.message} {...register('email')} />
        <Select label="Ingresso" placeholder="Escolha um ingresso" options={ticketOptions} fullWidth error={errors.ticket?.message} {...register('ticket')} />

        <Controller
          name="country"
          control={control}
          render={({ field, fieldState }) => <Combobox label="País" helperText="Digite para filtrar a lista." options={countryOptions} fullWidth value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />}
        />

        <Controller
          name="date"
          control={control}
          render={({ field, fieldState }) => <DatePicker label="Data da sessão" locale="pt-BR" helperText="Digite ou escolha no calendário." fullWidth value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />}
        />

        <Controller name="attendance" control={control} render={({ field, fieldState }) => <RadioGroup label="Participação" orientation="horizontal" options={attendanceOptions} value={field.value} onValueChange={field.onChange} error={fieldState.error?.message} />} />

        <Checkbox label="Li e aceito os termos" error={errors.terms?.message} {...register('terms')} />

        <div>
          <Button type="submit">Fazer inscrição</Button>
        </div>
      </Flex>
    </form>
  )
}

export default HookForm
