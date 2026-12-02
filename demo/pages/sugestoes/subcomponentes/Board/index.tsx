import { Board as Kanban } from 'enchase/experimental/board'
import { useMemo } from 'react'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import SuggestionCard from '../SuggestionCard/index.tsx'
import StatusDot from '../StatusDot/index.tsx'
import styles from './styles.module.css'

import type { BoardCard, BoardProps } from './types.ts'
import type { Status } from '../../types.ts'

const Board = ({ columns, canMove, onMove }: BoardProps) => {
  const { board } = useSugestoesTexts()
  const lanes = useMemo(
    () =>
      columns.map(({ value }) => ({
        id: value,
        label: board.statuses[value].label,
        title: (
          <span className={styles.name}>
            <StatusDot status={value} />
            {board.statuses[value].label}
          </span>
        ),
        description: board.statuses[value].text
      })),
    [columns, board]
  )
  const cards = useMemo<BoardCard[]>(() => columns.flatMap(({ value, items }) => items.map((suggestion) => ({ id: String(suggestion.id), columnId: value, suggestion }))), [columns])

  return (
    <Kanban
      ariaLabel={board.ariaLabel}
      className={styles.board}
      columns={lanes}
      items={cards}
      sortable={false}
      readOnly={!canMove}
      getItemLabel={({ suggestion }) => suggestion.title}
      renderCard={({ suggestion }) => <SuggestionCard suggestion={suggestion} />}
      onMove={({ item, to }) => onMove(item.suggestion, to.columnId as Status)}
    />
  )
}

export default Board
