import { buttonStyleOf, buttonUseOf, installCommand } from '../defaultData.ts'
import showcase from './showcase.en.ts'
import look from './look.en.ts'

import type { LandingTexts } from './pt-BR.tsx'
import type { StepText } from '../types.ts'

const sample = { className: 'save', component: 'Save' }

const steps: StepText[] = [
  {
    id: 'install',
    title: 'Install',
    text: 'One package, no dependencies besides React 19.',
    blocks: [{ label: 'Terminal', language: 'bash', code: `$ ${installCommand}` }]
  },
  {
    id: 'provide',
    title: 'Wrap the app',
    text: 'The provider delivers the theme and the color mode. A brand color already generates the light and dark palettes.',
    blocks: [
      {
        label: 'main.tsx',
        language: 'tsx',
        code: `import { ColorModeProvider, GlobalStyles, UIProvider } from 'enchase'
import 'enchase/styles.css'

<ColorModeProvider theme={{ brand: '#0F766E' }}>
  <GlobalStyles />
  <UIProvider>
    <App />
  </UIProvider>
</ColorModeProvider>`
      }
    ]
  },
  {
    id: 'use',
    title: 'Use it. And change it with plain CSS',
    text: 'Every rule of the library weighs more than an element name and less than a class of yours. No !important and no memorizing the order of imports.',
    blocks: [
      { label: 'styles.module.css', language: 'css', code: buttonStyleOf(sample.className) },
      { label: `${sample.component}.tsx`, language: 'tsx', code: buttonUseOf(sample.component, sample.className) }
    ]
  }
]

const en: LandingTexts = {
  title: 'Enchase · Accessible React components',
  navigation: {
    features: 'Features',
    live: 'Live demo'
  },
  hero: {
    announcement: (version) => `New in ${version}`,
    news: 'Checkboxes and switches that test tools can click',
    title: (accent) => (
      <>
        {accent('Polished')} React components for your product
      </>
    ),
    lead: '48 accessible components, five visual styles and a whole theme through tokens. No CSS-in-JS and no fighting the cascade.',
    start: 'Get started',
    github: 'View on GitHub',
    paint: 'Paint this page'
  },
  install: {
    copy: 'Copy command',
    copied: 'Command copied'
  },
  stage: {
    description: 'Preview of a dashboard built only with Enchase components, with the left part in the light theme and the right part in the dark theme.',
    address: 'atlas.app/overview',
    range: 'Split between the light and the dark theme',
    rangeValue: (split) => `${split}% in the light theme, ${100 - split}% in the dark`,
    hint: 'Drag the divider: the same components, in light and dark.',
    app: {
      navigation: {
        overview: 'Overview',
        projects: 'Projects',
        team: 'Team',
        reports: 'Reports',
        settings: 'Settings'
      },
      role: 'Administrator',
      newDeploy: 'New deploy',
      metrics: {
        revenue: { label: 'Revenue this month', value: '$48.2k', change: '+12%' },
        users: { label: 'Active people', value: '2,431', change: '+184' },
        uptime: { label: 'Uptime', value: '99.98%', change: 'Steady' }
      },
      deploys: {
        title: 'Recent deploys',
        period: 'Period',
        periods: { day: 'Day', week: 'Week', month: 'Month' },
        columns: { service: 'Service', branch: 'Branch', status: 'Status', author: 'Author' },
        statuses: { live: 'Live', building: 'Building', failed: 'Failed' },
        branches: { d1: 'main', d2: 'feat/invoices', d3: 'main', d4: 'fix/queue' }
      },
      usage: {
        title: 'Plan usage',
        rows: {
          requests: { label: 'Requests', value: '1.8M of 2.5M' },
          storage: { label: 'Storage', value: '41 GB of 100 GB' },
          seats: { label: 'Seats', value: '9 of 10' }
        },
        tags: ['production', 'sa-east-1', 'Team plan']
      },
      composer: {
        title: 'New service',
        name: 'Name',
        nameValue: 'atlas-queue',
        region: 'Region',
        regions: { gru: 'São Paulo', iad: 'Virginia', fra: 'Frankfurt' },
        instances: 'Instances',
        automatic: 'Automatic deploy',
        cancel: 'Cancel',
        create: 'Create service',
        liveTitle: 'atlas-web is live',
        live: 'Published 2 minutes ago, no errors.'
      }
    }
  },
  marquee: {
    title: '48 components, one import',
    pause: 'Pause the animation',
    resume: 'Resume the animation'
  },
  bento: {
    eyebrow: 'Features',
    title: 'The boring work is already done',
    lead: 'Focus, keyboard, contrast, dark theme and motion come with the library. Each block below is the real component: go ahead and play with it.',
    keyboard: {
      title: 'Built for the keyboard',
      text: 'Combobox, calendar and menu with managed focus, arrow keys, Home, End and stacked Esc. Every component goes through axe in real Chromium, Firefox and WebKit.',
      framework: 'Framework',
      delivery: 'Delivery',
      menu: 'Project actions',
      actions: 'Actions',
      items: { duplicate: 'Duplicate', share: 'Share', archive: 'Archive' },
      example: (action) => `${action}: this is only an example.`,
      keys: 'Keys that work in these fields'
    },
    weight: {
      title: 'Really light',
      text: 'All the CSS gzipped, or only the CSS of the component you use. No dependency besides React.',
      size: 'of CSS, gzipped',
      facts: ['0 dependencies', 'CSS per component', 'Server Components']
    },
    styles: {
      title: 'Five styles, one API',
      text: 'Switch the style and watch this whole page change. In your components, not a single line changes.',
      picker: 'Visual style of the page',
      save: 'Save',
      cancel: 'Cancel',
      live: 'Live',
      notices: 'Notices'
    },
    motion: {
      title: 'Springs in pure CSS',
      text: 'Motion by tokens, with linear() instead of an animation library. Visitors who ask for reduced motion are respected.',
      release: 'Release the springs',
      reset: 'Reset'
    },
    mode: {
      title: 'Light and dark included',
      text: 'One brand color generates both palettes, and validateTheme lists the pairs below AA contrast.',
      label: 'Color mode of the page',
      light: 'Light',
      dark: 'Dark',
      system: 'System'
    },
    cascade: {
      title: 'Your CSS wins',
      text: 'Your own class beats the library style in any load order, with no !important.',
      sheet: 'Your stylesheet',
      default: 'Default',
      yours: 'With your class',
      className: sample.className
    },
    headless: {
      title: 'Just the behavior, if you prefer',
      text: 'Headless hooks give state, keyboard and ARIA to your own HTML. And eject copies the code of a component into your project.',
      markup: 'Your markup, our behavior',
      take: 'Or take the code',
      tab: { id: 'one', label: 'One' }
    }
  },
  playground: {
    eyebrow: 'Live demo',
    title: 'One kit, five looks. Switch now.',
    lead: 'The controls change the theme of this whole page: style, brand color, corners and density. It is the same theme you pass to your app.',
    snippet: 'The theme you are looking at',
    builder: 'Open the theme builder'
  },
  steps: {
    eyebrow: 'Code',
    title: 'From install to your first button in three steps',
    lead: 'No generator, no build setup and no plugin. It is React, a CSS file and your theme.',
    guide: 'Read the styling guide',
    result: 'The result, on this page',
    button: sample.component,
    items: steps
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Before you install',
    items: [
      {
        value: 'stable',
        title: 'Can I use it in production yet?',
        content: (
          <>
            The library is in the 0.x series: a minor version can bring a break, always declared on the first line of the notes and with a migration page. On every build, the API is compared with the last published version.
          </>
        )
      },
      {
        value: 'next',
        title: 'Does it work with Next.js and Server Components?',
        content: (
          <>
            Yes. Every entry of the package starts with <code>'use client'</code>, and a test Next 15 app imports the components in a Server Component with every published version.
          </>
        )
      },
      {
        value: 'css',
        title: 'And with Tailwind, styled-components or CSS Modules?',
        content: (
          <>
            Yes. Since 0.23, a class of yours beats the library style in any load order. With Tailwind 4, import <code>enchase/styles.layer.css</code> and declare the layer order.
          </>
        )
      },
      {
        value: 'weight',
        title: 'Do I have to load the CSS of every component?',
        content: (
          <>
            No. <code>enchase/styles.css</code> brings everything in about 28 kB gzipped, and <code>enchase/css/button.css</code> and the other per-component files bring only what you use.
          </>
        )
      },
      {
        value: 'eject',
        title: 'Can I copy the code into my project?',
        content: (
          <>
            Yes. <code>npx enchase eject Button Tabs</code> copies the components with their CSS into your folder, and from then on the code is yours.
          </>
        )
      },
      {
        value: 'browsers',
        title: 'Which browsers are supported?',
        content: <>Chrome and Edge 120, Firefox 129 and Safari 17.5 and later, on desktop and iOS.</>
      }
    ]
  },
  cta: {
    title: 'Install it and build your first screen today',
    lead: 'One command, two imports and the components already follow your theme.',
    docs: 'Open the documentation',
    github: 'Code on GitHub'
  },
  look,
  showcase
}

export default en
