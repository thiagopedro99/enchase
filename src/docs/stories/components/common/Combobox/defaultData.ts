import type { ComboboxOption } from 'enchase'

export const defaultMultiple = false

export const defaultFullWidth = false

export const defaultLoading = false

export const defaultOpen = false

export const frameworks: ComboboxOption[] = [
  { value: 'angular', label: 'Angular' },
  { value: 'astro', label: 'Astro' },
  { value: 'next', label: 'Next.js' },
  { value: 'nuxt', label: 'Nuxt' },
  { value: 'react', label: 'React' },
  { value: 'remix', label: 'Remix', disabled: true },
  { value: 'solid', label: 'SolidJS' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'vue', label: 'Vue' }
]

export const plans: ComboboxOption[] = [
  { value: 'free', label: 'Free', description: 'One project, community support' },
  { value: 'pro', label: 'Pro', description: 'Unlimited projects and a shared workspace for a small team' },
  { value: 'business', label: 'Business', description: 'Single sign-on, audit logs and priority support' },
  { value: 'enterprise', label: 'Enterprise', description: 'Contact sales for a custom contract', disabled: true }
]

export const cities: ComboboxOption[] = [
  { value: 'sao-paulo', label: 'São Paulo', group: 'Brazil' },
  { value: 'lisbon', label: 'Lisbon', group: 'Portugal' },
  { value: 'rio', label: 'Rio de Janeiro', group: 'Brazil' },
  { value: 'remote', label: 'Remote' },
  { value: 'porto', label: 'Porto', group: 'Portugal' },
  { value: 'tokyo', label: 'Tokyo', group: 'Japan' },
  { value: 'osaka', label: 'Osaka', group: 'Japan' },
  { value: 'curitiba', label: 'Curitiba', group: 'Brazil' }
]

export const members: ComboboxOption[] = [
  { value: 'ana', label: 'Ana Souza', description: 'Design lead', group: 'Design' },
  { value: 'bruno', label: 'Bruno Lima', description: 'Backend engineer', group: 'Engineering' },
  { value: 'carla', label: 'Carla Dias', description: 'Product designer', group: 'Design' },
  { value: 'diego', label: 'Diego Rocha', description: 'Frontend engineer', group: 'Engineering' },
  { value: 'elisa', label: 'Elisa Prado', description: 'Engineering manager', group: 'Engineering' },
  { value: 'felipe', label: 'Felipe Nunes', description: 'Customer success', group: 'Support' },
  { value: 'gabi', label: 'Gabi Alves', description: 'Support agent', group: 'Support', disabled: true },
  { value: 'hugo', label: 'Hugo Matos', description: 'Founder' }
]

export const countries: ComboboxOption[] = [
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'China',
  'Colombia',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'India',
  'Ireland',
  'Italy',
  'Japan',
  'Kenya',
  'Mexico',
  'Netherlands',
  'New Zealand',
  'Norway',
  'Peru',
  'Poland',
  'Portugal',
  'South Africa',
  'South Korea',
  'Spain',
  'Sweden',
  'Switzerland',
  'Turkey',
  'Uruguay'
].map((name) => ({ value: name.toLowerCase().replace(/\s+/g, '-'), label: name }))

export const searchDelay = 600

export const searchCountries = (query: string) => countries.filter((country) => country.label.toLowerCase().includes(query.trim().toLowerCase()))
