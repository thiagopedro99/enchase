import { Button, Checkbox, Combobox, DatePicker, Flex, Input, RadioGroup, Select, useToast } from 'enchase'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const ticketOptions = [
  { value: 'standard', label: 'Standard' },
  { value: 'student', label: 'Student' },
  { value: 'team', label: 'Team' }
]

const countryOptions = [
  { value: 'us', label: 'United States' },
  { value: 'ca', label: 'Canada' },
  { value: 'uk', label: 'United Kingdom' }
]

const attendanceOptions = [
  { value: 'in-person', label: 'In person' },
  { value: 'online', label: 'Online' }
]

const schema = z.object({
  email: z.email('Enter a valid email.'),
  ticket: z.string().min(1, 'Choose a ticket.'),
  country: z.string().nullable().pipe(z.string('Choose a country.')),
  date: z.string().nullable().pipe(z.iso.date('Choose a date.')),
  attendance: z.string().min(1, 'Say how you will attend.'),
  terms: z.boolean().pipe(z.literal(true, 'Accept the terms to continue.'))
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
    toast.success(`Registration for ${email} checked. This example does not send anything.`)
    reset()
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)}>
      <Flex direction="column" gap="1.25rem">
        <Input label="Email" type="email" autoComplete="email" helperText="The confirmation goes to this address." fullWidth error={errors.email?.message} {...register('email')} />
        <Select label="Ticket" placeholder="Choose a ticket" options={ticketOptions} fullWidth error={errors.ticket?.message} {...register('ticket')} />

        <Controller
          name="country"
          control={control}
          render={({ field, fieldState }) => <Combobox label="Country" helperText="Type to filter the list." options={countryOptions} fullWidth value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />}
        />

        <Controller
          name="date"
          control={control}
          render={({ field, fieldState }) => <DatePicker label="Session date" locale="en-US" helperText="Type or pick from the calendar." fullWidth value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />}
        />

        <Controller name="attendance" control={control} render={({ field, fieldState }) => <RadioGroup label="Attendance" orientation="horizontal" options={attendanceOptions} value={field.value} onValueChange={field.onChange} error={fieldState.error?.message} />} />

        <Checkbox label="I have read and accept the terms" error={errors.terms?.message} {...register('terms')} />

        <div>
          <Button type="submit">Register</Button>
        </div>
      </Flex>
    </form>
  )
}

export default HookForm
