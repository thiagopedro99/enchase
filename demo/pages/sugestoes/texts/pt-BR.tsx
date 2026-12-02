import type { Kind, LoginReason, Sort, Status, StatusText, StepId, StepText } from '../types.ts'

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

const ptBR = {
  name: 'Sugestões',
  header: {
    title: 'O que você quer ver na Enchase?',
    lead: 'Sugira um componente ou uma melhoria, vote no que já foi pedido e acompanhe o andamento de cada ideia. Tudo fica registrado no GitHub.'
  },
  loginFailed: {
    title: 'Não foi possível entrar com o GitHub',
    text: 'Nada foi alterado na sua conta. Tente entrar de novo.'
  },
  howItWorks: {
    title: 'Como funciona',
    steps: {
      send: { title: 'Envie a sugestão', text: 'Um formulário curto: o que você precisa e como imagina.' },
      vote: { title: 'Vote', hidden: 'com um joinha', text: 'As mais votadas sobem dentro de cada coluna.' },
      comment: { title: 'Comente', text: 'Clique no cartão para ler a sugestão inteira e comentar.' },
      follow: { title: 'Acompanhe o cartão', text: 'Ele anda de Em análise até Lançado, ou recebe o motivo da recusa.' }
    } satisfies Record<StepId, StepText>
  },
  board: {
    title: 'Quadro de sugestões',
    ariaLabel: 'Andamento das sugestões',
    statuses: {
      analise: { label: 'Em análise', text: 'Chegou e ainda vamos avaliar.' },
      backlog: { label: 'Backlog', text: 'Aprovada, esperando a vez.' },
      desenvolvimento: { label: 'Em desenvolvimento', text: 'Sendo feita agora.' },
      lancado: { label: 'Lançado', text: 'Já está numa versão publicada.' },
      recusado: { label: 'Não vamos fazer', text: 'Avaliada e recusada, com o motivo.' }
    } satisfies Record<Status, StatusText>
  },
  loading: 'Carregando as sugestões',
  failure: {
    title: 'Não foi possível carregar as sugestões',
    limited: 'O GitHub limitou as consultas vindas da sua rede por alguns minutos. As sugestões continuam lá.',
    failed: 'A consulta ao GitHub falhou. Confira a conexão e tente de novo.',
    retry: 'Tentar de novo',
    issues: 'Ver as issues no GitHub'
  },
  empty: {
    title: 'Ainda não há sugestões',
    text: 'Seja a primeira pessoa a sugerir. O cartão entra em Em análise e anda pelas colunas até ser lançado.',
    first: 'Fazer a primeira sugestão'
  },
  kinds: {
    componente: 'Componente novo',
    melhoria: 'Melhoria',
    correcao: 'Correção'
  } satisfies Record<Kind, string>,
  sorts: {
    votos: 'Mais votadas',
    recentes: 'Mais recentes'
  } satisfies Record<Sort, string>,
  toolbar: {
    search: 'Buscar sugestão',
    placeholder: 'Título, descrição ou componente',
    kind: 'Tipo',
    allKinds: 'Todos os tipos',
    sort: 'Ordenar por',
    total: (count: number) => plural(count, 'sugestão', 'sugestões'),
    suggest: 'Sugerir',
    suggestOnGithub: 'Sugerir no GitHub'
  },
  card: {
    reason: 'Motivo',
    released: (version: string) => `Lançado na ${version}`,
    votes: (count: number) => plural(count, 'voto', 'votos'),
    comments: (count: number) => plural(count, 'comentário', 'comentários'),
    details: (votes: string, comments: string, id: number) => `${votes}, ${comments}, issue ${id}`,
    viewComments: (comments: string, title: string) => `Ver ${comments} de ${title}`,
    vote: (voted: boolean, title: string, votes: string) => `${voted ? 'Tirar o voto de' : 'Votar em'} ${title}, ${votes}`
  },
  voteFailures: {
    signedOut: 'Sua sessão terminou. Entre de novo para votar.',
    limited: 'Muitos votos em pouco tempo. Espere um minuto e tente de novo.',
    failed: 'Não foi possível registrar o voto. Tente de novo.',
    logout: 'Não foi possível sair. Tente de novo.'
  },
  account: {
    signInLabel: 'Entrar com GitHub',
    signIn: 'Entrar',
    leave: 'Sair'
  },
  login: {
    reasons: {
      vote: { title: 'Entre para votar', text: 'O voto é um joinha seu na issue do GitHub. Entre com a sua conta para votar daqui mesmo.' },
      suggest: { title: 'Entre para sugerir', text: 'A sugestão vira uma issue pública no GitHub, com o seu usuário. Entre com a sua conta para enviar daqui mesmo.' }
    } satisfies Record<LoginReason, { title: string; text: string }>,
    later: 'Agora não',
    signIn: 'Entrar com GitHub',
    session: 'O site guarda a sua sessão por até 8 horas e só age em seu nome no repositório da Enchase, quando você vota ou sugere.',
    prefer: 'Prefere votar direto no GitHub?',
    open: (id: number) => `Abrir a issue #${id}`
  },
  move: {
    releasing: 'Em qual versão saiu?',
    declining: 'Por que não vamos fazer?',
    cancel: 'Cancelar',
    moveToReleased: 'Mover para Lançado',
    moveToDeclined: 'Mover para Não vamos fazer',
    version: 'Versão',
    versionHelp: 'A issue é fechada com o milestone dessa versão.',
    reason: 'Motivo',
    reasonHelp: 'Vira um comentário seu na issue e aparece no cartão.',
    problems: {
      missing: 'Preencha este campo.',
      invalid: 'Use o número da versão, como 0.27.0.',
      short: (min: number) => `Escreva pelo menos ${min} caracteres.`,
      long: (max: number) => `Use no máximo ${max} caracteres.`
    },
    failures: {
      signedOut: 'Sua sessão terminou. Entre de novo para mover os cartões.',
      forbidden: 'Você não tem permissão para mover os cartões.',
      limited: 'Muitos movimentos em pouco tempo. Espere um minuto e tente de novo.',
      failed: 'Não foi possível mover o cartão. Ele voltou para a coluna de origem.'
    }
  },
  panel: {
    fallbackTitle: 'Sugestão',
    loading: 'Carregando a sugestão…',
    missing: { title: 'Esta sugestão não está no quadro', text: 'Ela pode ter sido fechada ou removida.' },
    error: { title: 'Não foi possível carregar os comentários', text: 'Tente de novo em instantes, ou veja a sugestão no GitHub.' },
    viewOnGithub: 'Ver no GitHub',
    comments: 'Comentários',
    none: 'Ainda não há comentários. Conte como você usaria isso.',
    shown: (count: number) => `Mostrando os ${count} mais recentes que estão visíveis.`,
    maintainer: 'Mantenedor',
    notSent: 'O comentário não foi enviado',
    label: 'Seu comentário',
    help: 'Vira um comentário público na issue do GitHub, com o seu usuário.',
    send: 'Comentar',
    sending: 'Enviando…',
    signInHint: 'Entre com o GitHub para comentar sem sair do site.',
    signIn: 'Entrar com GitHub',
    failures: {
      invalid: (min: number, max: number) => `Escreva de ${min} a ${max} caracteres.`,
      signedOut: 'Sua sessão terminou. Entre de novo para comentar: o que você escreveu continua aqui.',
      limited: 'Muitos comentários em pouco tempo. Espere um minuto e tente de novo.',
      daily: (limit: number) => `Você já enviou ${limit} comentários nas últimas 24 horas. Tente de novo mais tarde.`,
      locked: 'Os comentários desta sugestão foram fechados no GitHub.',
      failed: 'Não foi possível enviar o comentário. Tente de novo.'
    }
  },
  suggest: {
    title: 'Sugerir',
    cancel: 'Cancelar',
    send: 'Enviar sugestão',
    sending: 'Enviando…',
    notSent: 'A sugestão não foi enviada',
    signIn: 'Entrar com GitHub',
    kind: 'Tipo',
    titleLabel: 'Título',
    titleHelp: 'Uma frase curta, como “Colunas fixas na tabela”.',
    similar: 'Já existe algo parecido? Um voto conta mais do que uma sugestão repetida.',
    fields: {
      componente: { need: 'O que você precisa, e o que faz hoje no lugar', proposal: 'Como você imagina' },
      melhoria: { need: 'O que você precisa, e o que faz hoje no lugar', proposal: 'Como você imagina' },
      correcao: { need: 'O que aconteceu, e o que você esperava', proposal: 'Como reproduzir' }
    } satisfies Record<Kind, { need: string; proposal: string }>,
    optional: (label: string) => `${label} (opcional)`,
    note: (limit: number) => `A sugestão vira uma issue pública no GitHub, com o seu usuário. Cada pessoa pode enviar até ${limit} por dia.`,
    problems: {
      missing: 'Preencha este campo.',
      kind: 'Escolha um dos tipos.',
      short: (min: number) => `Escreva pelo menos ${min} caracteres.`,
      long: (max: number) => `Use no máximo ${max} caracteres.`
    },
    failures: {
      signedOut: 'Sua sessão terminou. Entre de novo para enviar: o que você escreveu fica guardado.',
      daily: (limit: number) => `Você já enviou ${limit} sugestões nas últimas 24 horas. Tente de novo mais tarde.`,
      limited: 'Muitos envios em pouco tempo. Espere um minuto e tente de novo.',
      failed: 'Não foi possível enviar a sugestão. Tente de novo.'
    },
    sent: {
      listed: 'Sugestão enviada. Ela já está em Em análise.',
      unlisted: 'Sugestão enviada. Ela aparece para todos no quadro assim que for revisada.'
    }
  }
}

export type SugestoesTexts = typeof ptBR

export default ptBR
