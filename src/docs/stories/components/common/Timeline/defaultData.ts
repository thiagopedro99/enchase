import type { TimelineItem } from 'enchase/experimental/timeline'

export const defaultLayout = 'stacked'

export const defaultSize = 'md'

export const defaultTitleAs = 'p'

export const layouts = ['stacked', 'split'] as const

export const sizes = ['sm', 'md'] as const

export const titleTags = ['p', 'h2', 'h3', 'h4', 'h5', 'h6'] as const

export const tones = ['neutral', 'primary', 'success', 'warning', 'error', 'info'] as const

export const orderItems: TimelineItem[] = [
  { value: 'placed', title: 'Order placed', time: 'Mon, 9:41', description: 'We received your order and started picking the items.' },
  { value: 'packed', title: 'Packed', time: 'Mon, 11:02', description: 'Everything passed the check.' },
  { value: 'shipped', title: 'Shipped', time: 'Tue, 14:20', description: 'The package is with the carrier.', current: true },
  { value: 'delivered', title: 'Delivery', time: 'Expected on Thu' }
]

export const toneItems: TimelineItem[] = [
  { title: 'Neutral', tone: 'neutral', time: '9:00', description: 'The default tone, for a plain event.' },
  { title: 'Primary', tone: 'primary', time: '9:10', description: 'An event that belongs to the main flow.' },
  { title: 'Success', tone: 'success', time: '9:20', description: 'Something finished well.' },
  { title: 'Warning', tone: 'warning', time: '9:30', description: 'Something needs attention.' },
  { title: 'Error', tone: 'error', time: '9:40', description: 'Something failed.' },
  { title: 'Info', tone: 'info', time: '9:50', description: 'Something worth knowing.' }
]

export const careerItems: TimelineItem[] = [
  { value: 'lead', title: 'Design lead', time: '2024 to now', description: 'Leads the design system and the team of four that keeps it.', current: true },
  { value: 'senior', title: 'Senior designer', time: '2021 to 2024', description: 'Moved the checkout to a single page and cut the abandonment by a fifth.' },
  { value: 'designer', title: 'Product designer', time: '2018 to 2021', description: 'First hire of the product team, working with two engineers.' },
  { value: 'intern', title: 'Intern', time: 'Summer of 2017', description: 'Drew icons and tested the first prototypes.' }
]

export const activityItems: TimelineItem[] = [
  { value: 'signin', title: 'Signed in from a new device', time: 'Today, 8:12', description: 'Firefox on Linux, near Lisbon.', tone: 'info' },
  { value: 'password', title: 'Password changed', time: 'Yesterday, 18:40', description: 'All the other sessions were closed.', tone: 'success' },
  { value: 'failed', title: 'Three failed sign in attempts', time: 'Sunday, 3:05', description: 'The account was locked for ten minutes.', tone: 'error' },
  { value: 'created', title: 'Account created', time: 'Last month' }
]
