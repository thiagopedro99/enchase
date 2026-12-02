import { Avatar, Button, ButtonLink } from 'enchase'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { GithubIcon } from '../../../../components/icons.tsx'
import { useRememberReturn } from '../../loginReturn.ts'
import { loginUrl } from '../../account.ts'
import styles from './styles.module.css'

import type { AccountProps } from './types.ts'

const Account = ({ account, onLeave }: AccountProps) => {
  const { account: texts } = useSugestoesTexts()
  const remember = useRememberReturn()

  if (account.status === 'unavailable') return null

  if (account.status === 'anonymous') {
    return (
      <ButtonLink href={loginUrl} native variant="outline" size="sm" className={styles.login} aria-label={texts.signInLabel} onClick={remember}>
        <GithubIcon size={16} className={styles.mark} />
        {texts.signIn}
      </ButtonLink>
    )
  }

  return (
    <div className={styles.account}>
      <Avatar size="xs" name={account.user.login} className={styles.avatar} {...(account.user.avatarUrl ? { src: account.user.avatarUrl } : {})} />
      <span className={styles.name}>@{account.user.login}</span>
      <Button variant="ghost" size="sm" className={styles.leave} onClick={onLeave}>
        {texts.leave}
      </Button>
    </div>
  )
}

export default Account
