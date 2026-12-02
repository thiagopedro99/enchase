import { ThumbsUpIcon } from '../../../../components/icons.tsx'
import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import styles from './styles.module.css'

import type { VoteButtonProps } from './types.ts'

const VoteButton = ({ title, votes, voted, signed, pending, onVote }: VoteButtonProps) => {
  const { card } = useSugestoesTexts()

  return (
    <button
      type="button"
      className={styles.vote}
      aria-label={card.vote(voted, title, card.votes(votes))}
      {...(signed ? { 'aria-pressed': voted } : { 'aria-haspopup': 'dialog' })}
      {...(pending ? { 'aria-busy': true } : {})}
      onClick={onVote}
    >
      <ThumbsUpIcon size={14} />
      {votes}
    </button>
  )
}

export default VoteButton
