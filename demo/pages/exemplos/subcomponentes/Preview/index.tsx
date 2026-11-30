import styles from './styles.module.css'

import type { PreviewProps } from './types.ts'

const Preview = ({ address, label, children }: PreviewProps) => (
  <div className={styles.window}>
    <div className={styles.chrome} aria-hidden="true">
      <span className={styles.dots} />
      <span className={styles.address}>{address}</span>
    </div>

    <div className={styles.screen} role="group" aria-label={label}>
      {children}
    </div>
  </div>
)

export default Preview
