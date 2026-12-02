import Suggestions from './subcomponentes/Suggestions/index.tsx'
import { useLoginReturn } from './loginReturn.ts'

const Sugestoes = () => {
  const returning = useLoginReturn()

  return returning ? null : <Suggestions />
}

export default Sugestoes
