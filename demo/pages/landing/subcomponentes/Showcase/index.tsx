import { Card, Tabs } from 'enchase'

import FeedbackDemo from './subcomponentes/FeedbackDemo/index.tsx'
import FormDemo from './subcomponentes/FormDemo/index.tsx'
import DataDemo from './subcomponentes/DataDemo/index.tsx'
import { useShowcaseTexts } from '../../useTexts.ts'
import styles from './styles.module.css'

import type { TabsProps } from 'enchase'

const Showcase = () => {
  const { label, tabs } = useShowcaseTexts()

  const items: TabsProps['items'] = [
    { value: 'form', label: tabs.form, content: <FormDemo /> },
    { value: 'data', label: tabs.data, content: <DataDemo /> },
    { value: 'feedback', label: tabs.feedback, content: <FeedbackDemo /> }
  ]

  return (
    <Card className={styles.showcase}>
      <Tabs items={items} ariaLabel={label} />
    </Card>
  )
}

export default Showcase
