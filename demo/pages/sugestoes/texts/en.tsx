import type { SugestoesTexts } from './pt-BR.tsx'

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

const en: SugestoesTexts = {
  name: 'Suggestions',
  header: {
    title: 'What do you want to see in Enchase?',
    lead: 'Suggest a component or an improvement, vote on what has already been asked for and follow the progress of each idea. Everything is recorded on GitHub.'
  },
  loginFailed: {
    title: 'Could not sign in with GitHub',
    text: 'Nothing was changed in your account. Try signing in again.'
  },
  howItWorks: {
    title: 'How it works',
    steps: {
      send: { title: 'Send a suggestion', text: 'A short form: what you need and how you imagine it.' },
      vote: { title: 'Vote', hidden: 'with a thumbs up', text: 'The most voted rise within each column.' },
      comment: { title: 'Comment', text: 'Click the card to read the whole suggestion and comment.' },
      follow: { title: 'Follow the card', text: 'It moves from Under review to Released, or gets the reason for the refusal.' }
    }
  },
  board: {
    title: 'Suggestions board',
    ariaLabel: 'Progress of the suggestions',
    statuses: {
      analise: { label: 'Under review', text: 'It came in and we have yet to evaluate it.' },
      backlog: { label: 'Backlog', text: 'Approved, waiting its turn.' },
      desenvolvimento: { label: 'In development', text: 'Being built now.' },
      lancado: { label: 'Released', text: 'Already in a published version.' },
      recusado: { label: 'Won’t do', text: 'Evaluated and declined, with the reason.' }
    }
  },
  loading: 'Loading the suggestions',
  failure: {
    title: 'Could not load the suggestions',
    limited: 'GitHub limited the requests from your network for a few minutes. The suggestions are still there.',
    failed: 'The request to GitHub failed. Check your connection and try again.',
    retry: 'Try again',
    issues: 'See the issues on GitHub'
  },
  empty: {
    title: 'No suggestions yet',
    text: 'Be the first to suggest. The card enters Under review and moves through the columns until it is released.',
    first: 'Make the first suggestion'
  },
  kinds: {
    componente: 'New component',
    melhoria: 'Improvement',
    correcao: 'Fix'
  },
  sorts: {
    votos: 'Most voted',
    recentes: 'Most recent'
  },
  toolbar: {
    search: 'Search suggestions',
    placeholder: 'Title, description or component',
    kind: 'Type',
    allKinds: 'All types',
    sort: 'Sort by',
    total: (count) => plural(count, 'suggestion', 'suggestions'),
    suggest: 'Suggest',
    suggestOnGithub: 'Suggest on GitHub'
  },
  card: {
    reason: 'Reason',
    released: (version) => `Released in ${version}`,
    votes: (count) => plural(count, 'vote', 'votes'),
    comments: (count) => plural(count, 'comment', 'comments'),
    details: (votes, comments, id) => `${votes}, ${comments}, issue ${id}`,
    viewComments: (comments, title) => `View ${comments} on ${title}`,
    vote: (voted, title, votes) => `${voted ? 'Remove your vote from' : 'Vote for'} ${title}, ${votes}`
  },
  voteFailures: {
    signedOut: 'Your session ended. Sign in again to vote.',
    limited: 'Too many votes in a short time. Wait a minute and try again.',
    failed: 'Could not record the vote. Try again.',
    logout: 'Could not sign out. Try again.'
  },
  account: {
    signInLabel: 'Sign in with GitHub',
    signIn: 'Sign in',
    leave: 'Sign out'
  },
  login: {
    reasons: {
      vote: { title: 'Sign in to vote', text: 'A vote is your thumbs up on the GitHub issue. Sign in with your account to vote from right here.' },
      suggest: { title: 'Sign in to suggest', text: 'The suggestion becomes a public issue on GitHub, under your username. Sign in with your account to send it from right here.' }
    },
    later: 'Not now',
    signIn: 'Sign in with GitHub',
    session: 'The site keeps your session for up to 8 hours and only acts on your behalf in the Enchase repository, when you vote or suggest.',
    prefer: 'Prefer to vote directly on GitHub?',
    open: (id) => `Open issue #${id}`
  },
  move: {
    releasing: 'In which version did it ship?',
    declining: 'Why won’t we do it?',
    cancel: 'Cancel',
    moveToReleased: 'Move to Released',
    moveToDeclined: 'Move to Won’t do',
    version: 'Version',
    versionHelp: 'The issue is closed with the milestone of that version.',
    reason: 'Reason',
    reasonHelp: 'It becomes a comment from you on the issue and shows on the card.',
    problems: {
      missing: 'Fill in this field.',
      invalid: 'Use the version number, like 0.27.0.',
      short: (min) => `Write at least ${min} characters.`,
      long: (max) => `Use at most ${max} characters.`
    },
    failures: {
      signedOut: 'Your session ended. Sign in again to move the cards.',
      forbidden: 'You do not have permission to move the cards.',
      limited: 'Too many moves in a short time. Wait a minute and try again.',
      failed: 'Could not move the card. It went back to its original column.'
    }
  },
  panel: {
    fallbackTitle: 'Suggestion',
    loading: 'Loading the suggestion…',
    missing: { title: 'This suggestion is not on the board', text: 'It may have been closed or removed.' },
    error: { title: 'Could not load the comments', text: 'Try again in a moment, or see the suggestion on GitHub.' },
    viewOnGithub: 'View on GitHub',
    comments: 'Comments',
    none: 'No comments yet. Tell us how you would use this.',
    shown: (count) => `Showing the ${count} most recent that are visible.`,
    maintainer: 'Maintainer',
    notSent: 'The comment was not sent',
    label: 'Your comment',
    help: 'It becomes a public comment on the GitHub issue, under your username.',
    send: 'Comment',
    sending: 'Sending…',
    signInHint: 'Sign in with GitHub to comment without leaving the site.',
    signIn: 'Sign in with GitHub',
    failures: {
      invalid: (min, max) => `Write between ${min} and ${max} characters.`,
      signedOut: 'Your session ended. Sign in again to comment: what you wrote is still here.',
      limited: 'Too many comments in a short time. Wait a minute and try again.',
      daily: (limit) => `You have already sent ${limit} comments in the last 24 hours. Try again later.`,
      locked: 'Comments on this suggestion were closed on GitHub.',
      failed: 'Could not send the comment. Try again.'
    }
  },
  suggest: {
    title: 'Suggest',
    cancel: 'Cancel',
    send: 'Send suggestion',
    sending: 'Sending…',
    notSent: 'The suggestion was not sent',
    signIn: 'Sign in with GitHub',
    kind: 'Type',
    titleLabel: 'Title',
    titleHelp: 'A short phrase, like “Sticky columns in the table”.',
    similar: 'Is there something similar already? A vote counts for more than a repeated suggestion.',
    fields: {
      componente: { need: 'What you need, and what you do today instead', proposal: 'How you imagine it' },
      melhoria: { need: 'What you need, and what you do today instead', proposal: 'How you imagine it' },
      correcao: { need: 'What happened, and what you expected', proposal: 'How to reproduce it' }
    },
    optional: (label) => `${label} (optional)`,
    note: (limit) => `The suggestion becomes a public issue on GitHub, under your username. Each person can send up to ${limit} per day.`,
    problems: {
      missing: 'Fill in this field.',
      kind: 'Choose one of the types.',
      short: (min) => `Write at least ${min} characters.`,
      long: (max) => `Use at most ${max} characters.`
    },
    failures: {
      signedOut: 'Your session ended. Sign in again to send: what you wrote is saved.',
      daily: (limit) => `You have already sent ${limit} suggestions in the last 24 hours. Try again later.`,
      limited: 'Too many submissions in a short time. Wait a minute and try again.',
      failed: 'Could not send the suggestion. Try again.'
    },
    sent: {
      listed: 'Suggestion sent. It is already in Under review.',
      unlisted: 'Suggestion sent. It will appear for everyone on the board once it is reviewed.'
    }
  }
}

export default en
