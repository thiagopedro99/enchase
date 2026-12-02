import type { ExemplosTexts } from './pt-BR.tsx'

const en: ExemplosTexts = {
  title: 'Examples',
  header: {
    eyebrow: 'Examples',
    title: 'Ready-made screens to copy',
    lead: 'Six common product screens, built only with Enchase components. Change the style and see the same screen in each one: the code does not change.'
  },
  languageNote: 'The sample screens are written in Portuguese. The code works the same in any language.',
  stylePicker: 'Style of the screens',
  tabs: 'Example screens',
  examples: {
    login: {
      label: 'Sign in',
      title: 'Sign in',
      summary: 'A sign-in form with validation on submit, the button in a loading state until the answer arrives, and a notice at the end. Nothing is sent.',
      address: 'atlas.app/sign-in'
    },
    painel: {
      label: 'Dashboard',
      title: 'Dashboard',
      summary: 'An overview with the numbers of the period, goals in progress bars, the activity of the team and the latest orders. Changing the period changes the data.',
      address: 'atlas.app/overview'
    },
    tabela: {
      label: 'Table with filters',
      title: 'Table with filters',
      summary: 'A list of orders with search, filters by status and by period, sorting and column resizing, row selection, a row that opens with the history of the order, actions per row, pagination and the no-results state. On a narrow screen, the order column stays fixed while the rest scrolls.',
      address: 'atlas.app/orders'
    },
    registro: {
      label: 'Long list',
      title: 'Long list',
      summary: 'An activity log with ten thousand rows, search and a filter by area. The table draws only the rows in view, scrolling behaves as if all of them were there, a row opens with the detail and two buttons go to the start and to the end.',
      address: 'atlas.app/activity'
    },
    configuracoes: {
      label: 'Settings',
      title: 'Settings',
      summary: 'Four tabs: profile with validation and a loading button, notices with switches and option groups, permissions in a tree where checking the group checks its items, and security with a confirmation before the action that cannot be undone.',
      address: 'atlas.app/settings'
    },
    cadastro: {
      label: 'Step-by-step signup',
      title: 'Step-by-step signup',
      summary: 'A signup in three steps: each one validates before moving on, the indicator lets people go back to the steps already done, and documents come in by drag and drop, with a limit on type and size.',
      address: 'atlas.app/signup'
    }
  },
  example: {
    components: 'Components used in this screen',
    screen: (title) => `Example screen: ${title}`
  },
  source: {
    title: 'The code of this screen',
    text: (count) => `It is the same file that is running above. Copy the ${count} files into a folder and import the component.`,
    files: (title) => `Files for ${title}`
  }
}

export default en
