import type { TreeItem } from 'enchase/experimental/tree'

export const defaultSelectionMode = 'none'

export const defaultSize = 'md'

export const defaultCascade = false

export const selectionModes = ['none', 'single', 'multiple'] as const

export const sizes = ['sm', 'md'] as const

export const fileItems: TreeItem[] = [
  {
    value: 'src',
    label: 'src',
    children: [
      {
        value: 'src/components',
        label: 'components',
        children: [
          { value: 'src/components/Button.tsx', label: 'Button.tsx' },
          { value: 'src/components/Card.tsx', label: 'Card.tsx' },
          { value: 'src/components/Tree.tsx', label: 'Tree.tsx' }
        ]
      },
      { value: 'src/hooks', label: 'hooks', children: [{ value: 'src/hooks/useTree.ts', label: 'useTree.ts' }] },
      { value: 'src/index.ts', label: 'index.ts' }
    ]
  },
  { value: 'public', label: 'public', children: [{ value: 'public/favicon.svg', label: 'favicon.svg' }, { value: 'public/robots.txt', label: 'robots.txt' }] },
  { value: 'package.json', label: 'package.json' },
  { value: 'README.md', label: 'README.md' },
  { value: 'tsconfig.json', label: 'tsconfig.json' }
]

export const categoryItems: TreeItem[] = [
  {
    value: 'clothing',
    label: 'Clothing',
    children: [
      { value: 'shirts', label: 'Shirts' },
      { value: 'trousers', label: 'Trousers' },
      { value: 'shoes', label: 'Shoes', children: [{ value: 'boots', label: 'Boots' }, { value: 'sneakers', label: 'Sneakers' }, { value: 'sandals', label: 'Sandals' }] }
    ]
  },
  { value: 'home', label: 'Home', children: [{ value: 'kitchen', label: 'Kitchen' }, { value: 'bedroom', label: 'Bedroom' }] },
  { value: 'books', label: 'Books' },
  { value: 'toys', label: 'Toys' }
]

export const permissionItems: TreeItem[] = [
  {
    value: 'projects',
    label: 'Projects',
    children: [
      { value: 'projects.read', label: 'View projects' },
      { value: 'projects.write', label: 'Edit projects' },
      { value: 'projects.admin', label: 'Manage members', children: [{ value: 'projects.invite', label: 'Invite members' }, { value: 'projects.remove', label: 'Remove members' }] }
    ]
  },
  { value: 'billing', label: 'Billing', children: [{ value: 'billing.invoices', label: 'View invoices' }, { value: 'billing.plan', label: 'Change the plan', disabled: true }] },
  { value: 'audit', label: 'Audit log' }
]

export const disabledItems: TreeItem[] = [
  { value: 'public', label: 'Public pages', children: [{ value: 'home', label: 'Home page' }, { value: 'pricing', label: 'Pricing' }] },
  {
    value: 'legal',
    label: 'Legal (disabled branch, open to be read)',
    disabled: true,
    children: [
      { value: 'legal.terms', label: 'Terms of use' },
      { value: 'legal.privacy', label: 'Privacy', children: [{ value: 'legal.privacy.cookies', label: 'Cookies' }, { value: 'legal.privacy.data', label: 'Your data' }] }
    ]
  },
  { value: 'archive', label: 'Archive (disabled)', disabled: true },
  { value: 'contact', label: 'Contact' }
]

export const longItems: TreeItem[] = [
  {
    value: 'docs',
    label: 'Documentation for the people who maintain the design system and its release process',
    children: [
      { value: 'docs.long', label: 'supercalifragilisticexpialidocious-supercalifragilisticexpialidocious.md' },
      { value: 'docs.short', label: 'Short.md' }
    ]
  },
  { value: 'changelog', label: 'A changelog with an entry for every release, every fix and every deprecation we have ever made' }
]
