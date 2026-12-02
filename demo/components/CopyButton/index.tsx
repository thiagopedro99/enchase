import { Button, Tooltip, useToast } from 'enchase'

import { CopyIcon } from '../icons.tsx'
import { useSite } from '../../site.ts'

import type { CopyButtonProps } from './types.ts'

const CopyButton = ({ text, label, done }: CopyButtonProps) => {
  const toast = useToast()
  const { texts } = useSite()

  const copy = () => {
    navigator.clipboard.writeText(text).then(
      () => toast.success(done, 3000),
      () => toast.error(texts.copy.failed, 5000)
    )
  }

  return (
    <Tooltip text={label} describe={false}>
      <Button variant="ghost" size="sm" iconOnly aria-label={label} onClick={copy}>
        <CopyIcon size={18} />
      </Button>
    </Tooltip>
  )
}

export default CopyButton
