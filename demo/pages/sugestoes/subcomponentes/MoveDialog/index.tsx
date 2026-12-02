import { Button, Input, Modal, Textarea } from 'enchase'
import { useId, useState } from 'react'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { checkMove, reasonLimits } from '../../move.ts'
import { moveMessage } from '../../messages.ts'
import styles from './styles.module.css'

import type { MoveDialogProps } from './types.ts'
import type { MoveProblems } from '../../move.ts'
import type { FormEvent } from 'react'

const MoveDialog = ({ request, onConfirm, onClose }: MoveDialogProps) => {
  const { move: texts } = useSugestoesTexts()
  const [version, setVersion] = useState('')
  const [reason, setReason] = useState('')
  const [problems, setProblems] = useState<MoveProblems>({})
  const formId = useId()
  const releasing = request?.status === 'lancado'

  const close = () => {
    setProblems({})
    onClose()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()

    const checked = checkMove({ status: request?.status, version, reason })

    if (!checked.ok) return setProblems(checked.problems)

    setVersion('')
    setReason('')
    setProblems({})
    onConfirm({ version: checked.move.version, reason: checked.move.reason })
  }

  return (
    <Modal
      open={request !== null}
      onClose={close}
      title={releasing ? texts.releasing : texts.declining}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            {texts.cancel}
          </Button>
          <Button type="submit" form={formId}>
            {releasing ? texts.moveToReleased : texts.moveToDeclined}
          </Button>
        </>
      }
    >
      <form id={formId} className={styles.form} noValidate onSubmit={submit}>
        <p className={styles.text}>{request?.suggestion.title}</p>
        {releasing ? (
          <Input name="version" label={texts.version} required fullWidth data-autofocus inputMode="decimal" placeholder="0.27.0" value={version} onChange={({ target }) => setVersion(target.value)} helperText={texts.versionHelp} {...(problems.version ? { error: moveMessage(texts, problems.version) } : {})} />
        ) : (
          <Textarea name="reason" label={texts.reason} required fullWidth data-autofocus rows={4} maxLength={reasonLimits.max} value={reason} onChange={({ target }) => setReason(target.value)} helperText={texts.reasonHelp} {...(problems.reason ? { error: moveMessage(texts, problems.reason) } : {})} />
        )}
      </form>
    </Modal>
  )
}

export default MoveDialog
