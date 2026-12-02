import { Alert, Avatar, Badge, Button, ButtonLink, Drawer, Link, Textarea } from 'enchase'
import { useId, useState } from 'react'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { votable } from '../../defaultData.ts'
import { commentMessage } from '../../messages.ts'
import { useSite } from '../../../../site.ts'
import { checkComment, commentLimits } from '../../comment.ts'
import { loginUrl, sendComment } from '../../account.ts'
import VoteButton from '../VoteButton/index.tsx'
import StatusDot from '../StatusDot/index.tsx'
import { useVoting } from '../../voting.ts'
import styles from './styles.module.css'
import { useThread } from './useThread.ts'
import { useRememberReturn } from '../../loginReturn.ts'
import { ageOf } from '../../columns.ts'

import type { SuggestionPanelProps } from './types.ts'
import type { CommentFailure } from '../../types.ts'
import type { FormEvent } from 'react'

const SuggestionPanel = ({ id, suggestion, account, onClose, onCommented, onSignedOut }: SuggestionPanelProps) => {
  const { state, append } = useThread(id)
  const { language } = useSite()
  const { panel, kinds, card, board } = useSugestoesTexts()
  const { mode, voted, deltas, pending, onVote } = useVoting()
  const [text, setText] = useState('')
  const [failure, setFailure] = useState<CommentFailure | null>(null)
  const [sending, setSending] = useState(false)
  const remember = useRememberReturn()
  const headingId = useId()
  const thread = state.status === 'ready' ? state.thread : undefined
  const votes = suggestion ? Math.max(0, suggestion.votes + (deltas[suggestion.id] ?? 0)) : 0

  const submit = async (event: FormEvent) => {
    event.preventDefault()

    const checked = checkComment({ text })

    if (sending || id === null) return
    if (!checked.ok) return setFailure('invalid')

    setSending(true)
    setFailure(null)

    const result = await sendComment(id, checked.text)

    setSending(false)

    if (result.status === 'signedOut') onSignedOut()
    if (result.status !== 'ok') return setFailure(result.status)

    setText('')
    append(result.comment)

    if (suggestion) onCommented({ ...suggestion, comments: suggestion.comments + 1 })
  }

  return (
    <Drawer open={id !== null} onClose={onClose} title={thread?.title ?? suggestion?.title ?? panel.fallbackTitle} side="end" size="lg">
      <div className={styles.panel}>
        {suggestion && (
          <p className={styles.meta}>
            <span className={styles.status}>
              <StatusDot status={suggestion.status} />
              {board.statuses[suggestion.status].label}
            </span>
            <span>{kinds[suggestion.kind]}</span>
            {suggestion.version && (
              <Badge variant="success" size="sm">
                {card.released(suggestion.version)}
              </Badge>
            )}
          </p>
        )}

        {state.status === 'loading' && (
          <p className={styles.note} role="status">
            {panel.loading}
          </p>
        )}
        {state.status === 'missing' && (
          <Alert variant="warning" title={panel.missing.title}>
            {panel.missing.text}
          </Alert>
        )}
        {state.status === 'error' && (
          <Alert variant="error" title={panel.error.title}>
            {panel.error.text}
          </Alert>
        )}

        {thread && (
          <>
            {thread.text && <p className={styles.text}>{thread.text}</p>}

            <div className={styles.actions}>
              {suggestion && mode !== 'off' && votable.includes(suggestion.status) && (
                <VoteButton title={suggestion.title} votes={votes} voted={voted.includes(suggestion.id)} signed={mode === 'signed'} pending={pending.includes(suggestion.id)} onVote={() => onVote(suggestion)} />
              )}
              <Link href={thread.url} target="_blank">
                {panel.viewOnGithub}
              </Link>
            </div>

            <section className={styles.comments} aria-labelledby={headingId}>
              <h3 id={headingId} className={styles.heading}>
                {panel.comments} <span className={styles.count}>{thread.total}</span>
              </h3>

              {thread.comments.length === 0 && <p className={styles.note}>{panel.none}</p>}
              {thread.total > thread.comments.length && thread.comments.length > 0 && <p className={styles.note}>{panel.shown(thread.comments.length)}</p>}

              {thread.comments.length > 0 && (
                <ol className={styles.list}>
                  {thread.comments.map(({ id: commentId, author, avatarUrl, text: body, createdAt, maintainer }) => (
                    <li key={commentId} className={styles.comment}>
                      <Avatar size="sm" name={author} className={styles.avatar} {...(avatarUrl ? { src: avatarUrl } : {})} />
                      <div className={styles.body}>
                        <p className={styles.byline}>
                          <strong className={styles.author}>@{author}</strong>
                          {maintainer && <Badge size="sm">{panel.maintainer}</Badge>}
                          <time dateTime={createdAt} className={styles.time}>
                            {ageOf(createdAt, language)}
                          </time>
                        </p>
                        <p className={styles.text}>{body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              {thread.locked && <p className={styles.note}>{panel.failures.locked}</p>}

              {!thread.locked && account.status === 'signed' && (
                <form className={styles.form} noValidate onSubmit={submit}>
                  {failure && (
                    <Alert variant="error" title={panel.notSent}>
                      {commentMessage(panel, failure)}
                    </Alert>
                  )}
                  <Textarea name="comment" label={panel.label} fullWidth rows={3} maxLength={commentLimits.max} value={text} onChange={({ target }) => setText(target.value)} helperText={panel.help} />
                  <Button type="submit" className={styles.send} loading={sending} loadingText={panel.sending}>
                    {panel.send}
                  </Button>
                </form>
              )}

              {!thread.locked && account.status !== 'signed' && (
                <div className={styles.form}>
                  {failure === 'signedOut' && (
                    <Alert variant="error" title={panel.notSent}>
                      {panel.failures.signedOut}
                    </Alert>
                  )}
                  <p className={styles.note}>{panel.signInHint}</p>
                  <ButtonLink href={loginUrl} native variant="outline" size="sm" className={styles.send} onClick={remember}>
                    {panel.signIn}
                  </ButtonLink>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </Drawer>
  )
}

export default SuggestionPanel
