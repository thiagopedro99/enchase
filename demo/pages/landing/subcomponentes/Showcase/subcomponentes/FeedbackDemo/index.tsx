import { Alert, Button, Modal, Progress, Tooltip, useToast } from 'enchase'
import { useState } from 'react'

import { useShowcaseTexts } from '../../../../useTexts.ts'
import styles from './styles.module.css'

const FeedbackDemo = () => {
  const toast = useToast()
  const { feedback } = useShowcaseTexts()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const publish = () => {
    close()
    toast.success(feedback.published, 4000)
  }

  return (
    <div className={styles.feedback}>
      <Alert variant="success" title={feedback.backupTitle}>
        {feedback.backup}
      </Alert>
      <Alert variant="warning" title={feedback.limitTitle}>
        {feedback.limit}
      </Alert>

      <div className={styles.sync}>
        <span id="feedback-sync">{feedback.syncing}</span>
        <Progress aria-labelledby="feedback-sync" />
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => toast.info(feedback.notification, 4000)}>
          {feedback.notify}
        </Button>
        <Tooltip text={feedback.dialogHint} arrow>
          <Button variant="outline" onClick={() => setOpen(true)}>
            {feedback.open}
          </Button>
        </Tooltip>
      </div>

      <Modal
        open={open}
        onClose={close}
        title={feedback.dialogTitle}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              {feedback.later}
            </Button>
            <Button onClick={publish}>{feedback.publish}</Button>
          </>
        }
      >
        {feedback.dialog}
      </Modal>
    </div>
  )
}

export default FeedbackDemo
