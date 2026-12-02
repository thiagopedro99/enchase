export const hookCodeOf = (id: string, label: string) => `import { useTabs } from 'enchase/headless/tabs'

const tabs = useTabs({ items })

<button {...tabs.getTabProps('${id}')}>${label}</button>`

export const ejectCode = '$ npx enchase eject Button Tabs'
