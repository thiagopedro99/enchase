import { enBase } from './enBase.ts'

import type { Locale } from './types.ts'

export const en: Locale = {
  ...enBase,
  experimental: {
    board: {
      board: 'Board',
      boardMoveCard: (card) => `Move ${card}`,
      boardMoveCardTo: (card) => `Move ${card} to`,
      boardInstructions: 'Space picks up the card. With it picked up, arrows move, space drops and Esc cancels.',
      boardPickedUpInstructions: 'Arrows move, space drops, Esc cancels.',
      boardMoveUp: 'Move up one position',
      boardMoveDown: 'Move down one position',
      boardEmptyColumn: 'Drop a card here',
      boardEmptyColumnReadOnly: 'No cards',
      boardCardCount: (count) => `${count} ${count === 1 ? 'card' : 'cards'}`,
      boardPickedUp: (card, position, total, column) => `${card} picked up, position ${position} of ${total} in ${column}.`,
      boardStep: (card, position, total, column) => `${card}: position ${position} of ${total} in ${column}.`,
      boardDropped: (card, position, total, column) => `${card} dropped: position ${position} of ${total} in ${column}.`,
      boardCancelled: (card, column) => `Move cancelled. ${card} returned to ${column}.`,
      boardMovedByMenu: (card, position, total, column) => `${card} moved: position ${position} of ${total} in ${column}.`
    },
    codeBlock: {
      code: 'Code',
      copy: 'Copy code',
      copied: 'Code copied',
      failed: 'Could not copy'
    },
    dateRangePicker: {
      startDate: 'Start date',
      endDate: 'End date',
      chooseRange: 'Choose date range',
      rangeSelected: (start, end) => `Date range selected: from ${start} to ${end}.`
    },
    fileUpload: {
      prompt: 'Drag files or click to choose',
      remove: (name) => `Remove ${name}`,
      added: (names) => (names.length === 1 ? `${names[0]} added.` : `${names.length} files added.`),
      removed: (name) => `${name} removed.`,
      rejectedType: (name) => `${name} was not added: this type of file is not accepted.`,
      rejectedSize: (name, limit) => `${name} was not added: it is larger than ${limit}.`,
      rejectedCount: (name, limit) => `${name} was not added: ${limit === 1 ? 'only one file is allowed' : `no more than ${limit} files are allowed`}.`
    },
    stepper: {
      steps: 'Steps',
      complete: 'complete',
      current: 'current',
      upcoming: 'to do',
      optional: 'optional',
      error: 'with error',
      stepOf: (position, total) => `Step ${position} of ${total}`
    },
    tableColumnResize: {
      resize: 'Resize column',
      pick: 'Click or tap where the column should end. Press Escape to cancel.'
    }
  }
}

export default en
