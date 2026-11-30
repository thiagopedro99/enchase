import { TimelineEntry } from './subcomponentes/TimelineEntry/index.tsx'
import { defaultLayout, defaultSize, defaultTitleAs } from './defaultData.ts'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { TimelineProps } from './types.ts'

export const Timeline = ({ items, layout = defaultLayout, size = defaultSize, titleAs = defaultTitleAs, ariaLabel, ...props }: TimelineProps) => {
  const own = {
    ...slot('timeline'),
    className: styles.timeline,
    role: 'list',
    'data-layout': layout,
    'data-size': size,
    'aria-label': ariaLabel
  }

  if (items.length === 0) return null

  return (
    <ol {...mergeProps(own, props)}>
      {items.map((item, index) => (
        <TimelineEntry key={item.value === undefined ? `position-${index}` : `value-${item.value}`} item={item} titleAs={titleAs} last={index === items.length - 1} />
      ))}
    </ol>
  )
}

export default Timeline
