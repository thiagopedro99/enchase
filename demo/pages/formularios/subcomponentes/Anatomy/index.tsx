import { Flex, Input, Switch } from 'enchase'
import { useState } from 'react'

import { useFormulariosTexts } from '../../useFormulariosTexts.ts'

const Anatomy = () => {
  const { anatomy } = useFormulariosTexts()
  const [wrong, setWrong] = useState(false)

  return (
    <Flex direction="column" gap="1.25rem">
      <Input name="anatomy-email" type="email" label={anatomy.email} autoComplete="off" helperText={anatomy.helper} required fullWidth defaultValue="ana@" error={wrong ? anatomy.error : undefined} />
      <Switch label={anatomy.switchLabel} helperText={anatomy.switchHelper} checked={wrong} onChange={({ target }) => setWrong(target.checked)} />
    </Flex>
  )
}

export default Anatomy
