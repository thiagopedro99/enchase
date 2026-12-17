import { Button, Card, ColorModeProvider, ThemeToggle, useColorMode } from 'enchase'
import { shadcn } from 'enchase/styles/shadcn'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'

const Preview = () => {
  const { mode, resolvedMode } = useColorMode()

  return (
    <Card variant="outlined" style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <span>{`mode: ${mode} / resolvedMode: ${resolvedMode}`}</span>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <ThemeToggle />
        <Button variant="primary">Primary</Button>
        <Button variant="outline">Outline</Button>
      </div>
    </Card>
  )
}

const Stage = ({ theme, mode, defaultMode, onModeChange, storageKey, cssLayer }: ComponentProps<typeof ColorModeProvider>) => {
  const { mode: outerMode } = useColorMode()

  return (
    <ColorModeProvider theme={theme} mode={mode ?? outerMode} defaultMode={defaultMode} onModeChange={onModeChange} storage={null} storageKey={storageKey} cssLayer={cssLayer}>
      <Preview />
    </ColorModeProvider>
  )
}

const meta = {
  title: 'System/ColorModeProvider',
  component: ColorModeProvider,
  args: { children: undefined },
  argTypes: {
    children: { description: 'The app.', control: false },
    theme: {
      description: 'Custom theme, such as `{ style, brand, fonts, motion, shape, radius, light, dark }`, the same input that `createTheme` accepts: `style` changes the look of the whole kit (a style imported from `enchase/styles/<name>`, such as `shadcn`), the brand color (`brand`) generates the palette, `shape` picks the shape of the corners (`pill`, `soft` or `square`), `radius` adjusts a radius, and `light` and `dark` adjust colors per mode. What you pass wins over `style`. Every value is validated, and in development the provider warns in the console about contrast and duration. Without it, the default theme applies.',
      control: 'object'
    },
    mode: {
      description: 'Controlled mode: `light`, `dark` or `system`. With it, the provider does not save the choice, and you change the value in `onModeChange`.',
      control: 'inline-radio',
      options: ['light', 'dark', 'system']
    },
    defaultMode: {
      description: 'Mode used while there is no saved choice and no `mode` prop. `system` follows the preference of the system.',
      control: 'inline-radio',
      options: ['light', 'dark', 'system'],
      table: { defaultValue: { summary: 'system' } }
    },
    onModeChange: {
      description: 'Called with the new mode when `setMode` or `toggleMode` is used, including with a controlled `mode`.',
      control: false
    },
    storage: {
      description: 'Where to save the choice, with `getItem` and `setItem`. The default is `localStorage`, read only after mounting. `null` turns off persistence.',
      control: false,
      table: { type: { summary: '{ getItem, setItem } | null' }, defaultValue: { summary: 'localStorage' } }
    },
    storageKey: {
      description: 'Key of the choice in the storage. Use the same one in the `ColorModeScript`.',
      control: 'text',
      table: { defaultValue: { summary: 'enchase-color-mode' } }
    },
    cssLayer: {
      description: 'Name of an `@layer` for the theme variables. Use it with `enchase/styles.layer.css`, as in `cssLayer="enchase-theme"`. CSS of yours without a layer then wins over the theme in any order, tokens of the compact density included: without a layer, `:root[data-density=\'compact\']` beats a token of yours on `:root`.',
      control: 'text'
    }
  },
  parameters: {
    docs: {
      description: {
        component: 'Applies the theme: it injects the `--enchase-*` variables, sets `data-theme` and `color-scheme` on the `<html>` and saves the mode (`light`, `dark` or `system`). The components read the variables, and `useColorMode` returns `{ mode, resolvedMode, setMode, toggleMode }`. The compact density is not a prop: put `data-density="compact"` on the `<html>` yourself (see System/Density in the Storybook). Its variables come with the theme, in the same layer when you pass `cssLayer`. In development, once per page, it checks that the stylesheet of the library is loaded, by reading `--enchase-stylesheet` on `:root`, which `enchase/styles.css`, `enchase/styles.layer.css` and every file of `enchase/css/` set and `enchase/theme.css` does not: if it is missing when the page has loaded, it logs a `[enchase]` warning that says what to import. The `UIProvider` does the same check, and the warning shows only once between them. It never runs in production, in jsdom or in happy-dom.'
      }
    }
  },
  render: (args) => <Stage {...args} />
} satisfies Meta<typeof ColorModeProvider>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithBrandColor: Story = {
  args: { theme: { brand: '#0b6bcb' } }
}

export const WithStyle: Story = {
  args: { theme: { style: shadcn } }
}
