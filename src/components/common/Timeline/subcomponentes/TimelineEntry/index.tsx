import { defaultTone } from '../../defaultData.ts'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { TimelineEntryProps } from './types.ts'

const filled = (node: unknown) => node !== undefined && node !== null && node !== false && node !== ''

export const TimelineEntry = ({ item, titleAs: Title, last }: TimelineEntryProps) => {
  const { title, description, time, icon, tone = defaultTone, current = false, content } = item
  const hasIcon = filled(icon)

  return (
    <li {...slot('timeline', 'item')} className={styles.entry} data-tone={tone} data-current={current ? '' : undefined} aria-current={current ? 'true' : undefined}>
      <span {...slot('timeline', 'marker')} className={styles.marker} data-icon={hasIcon ? '' : undefined} aria-hidden="true">
        {hasIcon ? icon : null}
      </span>

      {!last && <span {...slot('timeline', 'connector')} className={styles.connector} aria-hidden="true" />}

      <Title {...slot('timeline', 'title')} className={styles.title}>
        {title}
      </Title>

      {filled(time) && (
        <div {...slot('timeline', 'time')} className={styles.time}>
          {time}
        </div>
      )}

      {filled(description) && (
        <div {...slot('timeline', 'description')} className={styles.description}>
          {description}
        </div>
      )}

      {filled(content) && (
        <div {...slot('timeline', 'content')} className={styles.content}>
          {content}
        </div>
      )}
    </li>
  )
}

export default TimelineEntry
