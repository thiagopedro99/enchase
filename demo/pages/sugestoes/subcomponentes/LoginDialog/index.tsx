import { Button, ButtonLink, Link, Modal } from 'enchase'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { useRememberReturn } from '../../loginReturn.ts'
import { rememberIntent } from '../../intent.ts'
import { loginUrl } from '../../account.ts'
import styles from './styles.module.css'

import type { LoginDialogProps } from './types.ts'

const LoginDialog = ({ request, onClose }: LoginDialogProps) => {
  const { login } = useSugestoesTexts()
  const remember = useRememberReturn()
  const reason = request?.reason ?? 'vote'
  const suggestion = request?.suggestion

  const signIn = () => {
    if (reason === 'suggest') rememberIntent()

    remember()
  }

  return (
    <Modal
      open={request !== null}
      onClose={onClose}
      title={login.reasons[reason].title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {login.later}
          </Button>
          <ButtonLink href={loginUrl} native onClick={signIn}>
            {login.signIn}
          </ButtonLink>
        </>
      }
    >
      <div className={styles.body}>
        <p className={styles.text}>{login.reasons[reason].text}</p>
        <p className={styles.text}>{login.session}</p>
        {suggestion && (
          <p className={styles.text}>
            {login.prefer}{' '}
            <Link href={suggestion.url} target="_blank">
              {login.open(suggestion.id)}
            </Link>
          </p>
        )}
      </div>
    </Modal>
  )
}

export default LoginDialog
