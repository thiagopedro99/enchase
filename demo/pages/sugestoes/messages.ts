import { dailySuggestions, draftLimits } from './draft.ts'
import { commentLimits, dailyComments } from './comment.ts'
import { reasonLimits } from './move.ts'

import type { CommentFailure, MoveFailure, SendFailure } from './types.ts'
import type { DraftField, DraftProblem } from './draft.ts'
import type { SugestoesTexts } from './texts/pt-BR.tsx'
import type { MoveProblem } from './move.ts'

export const sendMessage = ({ failures }: SugestoesTexts['suggest'], failure: SendFailure) => (failure === 'daily' ? failures.daily(dailySuggestions) : failures[failure])

export const commentMessage = ({ failures }: SugestoesTexts['panel'], failure: CommentFailure) => {
  if (failure === 'invalid') return failures.invalid(commentLimits.min, commentLimits.max)

  return failure === 'daily' ? failures.daily(dailyComments) : failures[failure]
}

export const moveFailureMessage = ({ failures }: SugestoesTexts['move'], failure: MoveFailure) => failures[failure]

export const draftMessage = ({ problems }: SugestoesTexts['suggest'], field: DraftField, problem: DraftProblem) => {
  if (problem === 'missing') return problems.missing
  if (problem === 'invalid' || field === 'kind') return problems.kind

  return problem === 'short' ? problems.short(draftLimits[field].min) : problems.long(draftLimits[field].max)
}

export const moveMessage = ({ problems }: SugestoesTexts['move'], problem: MoveProblem) => {
  if (problem === 'short') return problems.short(reasonLimits.min)

  return problem === 'long' ? problems.long(reasonLimits.max) : problems[problem]
}
