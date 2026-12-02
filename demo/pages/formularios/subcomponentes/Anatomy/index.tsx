import { Flex, Input, Switch } from 'enchase'
import { useState } from 'react'

const Anatomy = () => {
  const [wrong, setWrong] = useState(false)

  return (
    <Flex direction="column" gap="1.25rem">
      <Input name="anatomy-email" type="email" label="E-mail" autoComplete="off" helperText="Só para avisos da conta." required fullWidth defaultValue="ana@" error={wrong ? 'Informe um e-mail válido, como voce@empresa.com.' : undefined} />
      <Switch label="Mostrar uma mensagem de erro" helperText="A mensagem toma o lugar do texto de ajuda, e o campo se marca como inválido." checked={wrong} onChange={({ target }) => setWrong(target.checked)} />
    </Flex>
  )
}

export default Anatomy
