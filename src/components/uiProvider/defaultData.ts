import { defaultMotionSettings } from '../../motion/defaultData.ts'
import { baseTokens } from '../../styles/tokens/base.ts'
import { enBase } from '../../locales/enBase.ts'

import type { UIConfig } from './types.ts'

export const defaultLabels = enBase.messages

export const defaultDir = enBase.dir

export const defaultLocale = enBase.locale

export const defaultBreakpoints = baseTokens.breakpoints

export const defaultUIConfig: UIConfig = {
  motion: defaultMotionSettings,
  labels: defaultLabels,
  dir: defaultDir,
  locale: defaultLocale,
  breakpoints: defaultBreakpoints
}
