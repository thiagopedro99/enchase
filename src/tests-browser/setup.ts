import { setForcedColors, setReducedMotion } from './support/media.ts'
import { cleanup } from '@testing-library/react'
import { parkMouse } from './support/pointer.ts'
import { afterEach } from 'vitest'
import { page } from 'vitest/browser'
import { sentinelRule } from '../../scripts/cssOutputs.mjs'

const sentinel = document.createElement('style')

sentinel.dataset.enchaseSentinel = ''
sentinel.textContent = sentinelRule
document.head.append(sentinel)

afterEach(async () => {
  cleanup()
  document.documentElement.removeAttribute('dir')
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('data-density')
  document.body.removeAttribute('style')
  window.localStorage.clear()
  window.scrollTo(0, 0)
  await setReducedMotion('no-preference')
  await setForcedColors('none')
  await parkMouse()
  await page.viewport(1280, 800)
})
