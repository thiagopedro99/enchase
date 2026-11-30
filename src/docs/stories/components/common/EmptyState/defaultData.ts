export const defaultSize = 'md'

export const defaultAlign = 'center'

export const defaultTitleAs = 'p'

export const sizes = ['sm', 'md', 'lg'] as const

export const aligns = ['center', 'start'] as const

export const titleTags = ['p', 'h2', 'h3', 'h4', 'h5', 'h6'] as const

export const defaultTitle = 'No cards yet'

export const defaultDescription = 'Cards you create show up here. Start with the first one.'

export const fruits = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Mango', 'Orange', 'Peach', 'Pear']

export const matching = (query: string) => fruits.filter((fruit) => fruit.toLowerCase().includes(query.trim().toLowerCase()))
