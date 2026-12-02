import { Button, Combobox, DatePicker, Menu, useToast } from 'enchase'
import { ChevronDownIcon } from 'enchase/icons'

import { actionIds, defaultDate, defaultFramework, frameworks, keys } from './defaultData.ts'
import { useLandingTexts } from '../../../../useTexts.ts'
import styles from './styles.module.css'

const KeyboardDemo = () => {
  const toast = useToast()
  const { keyboard } = useLandingTexts().bento
  const items = actionIds.map((id) => ({ id, label: keyboard.items[id], onSelect: () => toast.info(keyboard.example(keyboard.items[id]), 3000) }))

  return (
    <div className={styles.demo}>
      <div className={styles.fields}>
        <Combobox label={keyboard.framework} options={frameworks} defaultValue={defaultFramework} fullWidth />
        <DatePicker label={keyboard.delivery} defaultValue={defaultDate} fullWidth />
        <Menu ariaLabel={keyboard.menu} items={items}>
          <Button variant="outline">
            {keyboard.actions}
            <ChevronDownIcon size={16} />
          </Button>
        </Menu>
      </div>

      <ul className={styles.keys} aria-label={keyboard.keys}>
        {keys.map((key) => (
          <li key={key}>
            <kbd className={styles.key}>{key}</kbd>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default KeyboardDemo
