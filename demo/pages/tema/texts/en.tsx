import showcase from '../../landing/texts/showcase.en.ts'
import look from '../../landing/texts/look.en.ts'

import type { TemaTexts } from './pt-BR.tsx'

const modeWords = { light: 'light', dark: 'dark' }

const en: TemaTexts = {
  title: 'Theme builder',
  header: {
    eyebrow: 'Theme',
    title: 'Build the theme of your app',
    lead: 'Pick the style, the brand color, the corners, the font and the density. The whole page changes right away, the contrast is checked at every change and the code comes out ready to paste.'
  },
  preview: 'Preview',
  controls: {
    title: 'Settings',
    picker: 'Color picker',
    other: 'Other color',
    invalid: 'Use a hex value, like #0F766E, or rgb(15, 118, 110).',
    note: (custom, light, dark) => (
      <>
        {custom ? 'The accent is ' : "Without a brand color, the accent is the style's own: "}
        <code>{light}</code> in light mode and <code>{dark}</code> in dark mode{custom ? ': the library adjusts the requested color so the text stays readable.' : '.'}
      </>
    ),
    font: 'Font',
    fonts: { auto: "The style's own", system: 'The system one', serif: 'Serif' },
    mode: 'Color mode',
    modes: { light: 'Light', dark: 'Dark', system: 'From the system' },
    reset: 'Back to default'
  },
  contrast: {
    title: 'Contrast',
    badge: { light: 'Light mode', dark: 'Dark mode' },
    validTitle: 'Theme validated',
    valid: (checked, mode) => `All ${checked} color pairs that the library checks pass the minimum, adding up light and dark mode. The table shows the main ones, in ${modeWords[mode]} mode.`,
    warningTitle: 'Contrast to review',
    warning: (issues, checked) => `${issues === 1 ? '1 color pair is' : `${issues} color pairs are`} below the minimum, out of ${checked} checked in both modes.`,
    caption: 'Main color pairs',
    columns: { pair: 'Color pair', ratio: 'Ratio', minimum: 'Minimum', result: 'Result' },
    passed: 'Passed',
    failed: 'Failed',
    pairs: {
      text: 'Main text on the background',
      secondary: 'Secondary text on the background',
      link: 'Link on the background',
      primary: 'Text on the primary button',
      secondaryColor: 'Text on the secondary color',
      error: 'Text on the error color',
      border: 'Field border on the background'
    }
  },
  output: {
    title: 'Code',
    code: 'The theme in your app',
    fileTitle: 'The same theme as a CSS file',
    fileLead: (size) => (
      <>
        The theme variables, in light and dark mode, in about {size} kB. Serve it in place of <code>enchase/theme.css</code> so the theme comes in the first response from the server. The theme still goes in the <code>ColorModeProvider</code>.
      </>
    ),
    download: (file) => `Download ${file}`,
    copyCss: 'Copy the CSS',
    cssCopied: 'Theme CSS copied',
    linkTitle: 'Link to this theme',
    linkLead: 'The address of the page keeps your choices. Anyone who opens the link sees the same theme.',
    address: 'Address',
    copyLink: 'Copy the link',
    linkCopied: 'Link copied'
  },
  look,
  showcase
}

export default en
