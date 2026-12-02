import type { ComboboxOption } from './types.ts'

export type OptionSection = {
  group: string | undefined
  items: { option: ComboboxOption; index: number }[]
}

export const arrangeOptions = (options: ComboboxOption[]) => {
  if (!options.some((option) => option.group)) return options

  const groups = [...new Set(options.flatMap((option) => (option.group ? [option.group] : [])))]

  return [...options.filter((option) => !option.group), ...groups.flatMap((group) => options.filter((option) => option.group === group))]
}

export const sectionsOf = (options: ComboboxOption[]) =>
  options.reduce<OptionSection[]>((sections, option, index) => {
    const last = sections[sections.length - 1]
    const group = option.group || undefined

    if (last && last.group === group) last.items.push({ option, index })
    else sections.push({ group, items: [{ option, index }] })

    return sections
  }, [])
