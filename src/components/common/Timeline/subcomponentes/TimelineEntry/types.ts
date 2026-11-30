import type { TimelineItem, TimelineTitleTag } from '../../types.ts'

export interface TimelineEntryProps {
  item: TimelineItem
  titleAs: TimelineTitleTag
  last: boolean
}
