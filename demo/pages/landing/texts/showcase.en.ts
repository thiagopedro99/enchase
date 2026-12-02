import type { ShowcaseTexts } from './showcase.pt-BR.ts'

const en: ShowcaseTexts = {
  label: 'Component examples',
  tabs: {
    form: 'Form',
    data: 'Data',
    feedback: 'Alerts and dialogs'
  },
  form: {
    name: 'Full name',
    email: 'Email',
    emailHelp: 'Only for account notices.',
    password: 'Password',
    plan: 'Plan',
    plans: {
      solo: 'Individual',
      team: 'Team',
      company: 'Company'
    },
    seats: 'People on the team',
    terms: 'I have read and accept the terms of use',
    reset: 'Clear',
    submit: 'Create account',
    created: 'Account created. This is only an example: nothing was sent.'
  },
  data: {
    caption: 'Projects in progress',
    project: 'Project',
    status: 'Status',
    progress: 'Progress',
    owner: 'Owner',
    progressOf: (name) => `Progress of ${name}`,
    statuses: {
      live: 'Live',
      review: 'In review',
      late: 'Late'
    }
  },
  feedback: {
    backupTitle: 'Backup complete',
    backup: "Yesterday's data is saved and ready to restore.",
    limitTitle: 'Plan close to the limit',
    limit: 'You have used 46 of the 50 seats on the team.',
    syncing: 'Syncing files',
    notify: 'Show notification',
    notification: 'Three people are viewing this project',
    dialogHint: 'Opens a dialog with trapped focus and Esc to close',
    open: 'Open dialog',
    published: 'Version 2.4 published',
    dialogTitle: 'Publish version 2.4?',
    dialog: 'The version becomes available to all accounts in a few minutes. You can go back to the previous one whenever you want.',
    later: 'Not now',
    publish: 'Publish'
  }
}

export default en
