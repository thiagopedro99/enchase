import { commands } from 'vitest/browser'

type CheckableCommands = {
  checkControl: (selector: string, index: number) => Promise<void>
  setCheckedControl: (selector: string, index: number, checked: boolean) => Promise<void>
}

const checkable = commands as unknown as CheckableCommands

export const check = (selector: string, index = 0) => checkable.checkControl(selector, index)

export const setChecked = (selector: string, checked: boolean, index = 0) => checkable.setCheckedControl(selector, index, checked)
