import CopyButton from '../../../../components/CopyButton/index.tsx'
import { useLandingTexts } from '../../useTexts.ts'
import { installCommand } from '../../defaultData.ts'
import styles from './styles.module.css'

const InstallCommand = () => {
  const { install } = useLandingTexts()

  return (
    <div className={styles.command}>
      <span className={styles.prompt} aria-hidden="true">
        $
      </span>
      <code className={styles.text}>{installCommand}</code>
      <CopyButton text={installCommand} label={install.copy} done={install.copied} />
    </div>
  )
}

export default InstallCommand
