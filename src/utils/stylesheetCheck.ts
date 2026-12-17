import { shared } from './shared.ts'

export const stylesheetProperty = '--enchase-stylesheet'

export const stylesheetMessage = "[enchase] The stylesheet of the library is not loaded, so the components render without styles. Import 'enchase/styles.css', or the files of 'enchase/css/' that your components need (see 'enchase/css/index.json')."

const state = shared('stylesheetCheck.v1', () => ({ settled: false, waiting: false }))

export const warnWithoutStylesheet = () => {
  if (state.settled || /jsdom|HappyDOM/i.test(navigator.userAgent)) return

  try {
    if (getComputedStyle(document.documentElement).getPropertyValue(stylesheetProperty).trim() !== '') state.settled = true
    else if (document.readyState === 'complete') {
      state.settled = true
      console.warn(stylesheetMessage)
    } else if (!state.waiting) {
      state.waiting = true
      window.addEventListener(
        'load',
        () => {
          state.waiting = false
          warnWithoutStylesheet()
        },
        { once: true }
      )
    }
  } catch {
    state.settled = true
  }
}

export const resetStylesheetCheck = () => {
  state.settled = false
  state.waiting = false
}
