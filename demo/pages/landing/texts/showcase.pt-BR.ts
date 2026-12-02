const ptBR = {
  label: 'Exemplos de componentes',
  tabs: {
    form: 'Formulário',
    data: 'Dados',
    feedback: 'Avisos e diálogos'
  },
  form: {
    name: 'Nome completo',
    email: 'E-mail',
    emailHelp: 'Só para avisos da conta.',
    password: 'Senha',
    plan: 'Plano',
    plans: {
      solo: 'Individual',
      team: 'Equipe',
      company: 'Empresa'
    },
    seats: 'Pessoas na equipe',
    terms: 'Li e aceito os termos de uso',
    reset: 'Limpar',
    submit: 'Criar conta',
    created: 'Conta criada. É só um exemplo: nada foi enviado.'
  },
  data: {
    caption: 'Projetos em andamento',
    project: 'Projeto',
    status: 'Situação',
    progress: 'Progresso',
    owner: 'Responsável',
    progressOf: (name: string) => `Progresso de ${name}`,
    statuses: {
      live: 'No ar',
      review: 'Em revisão',
      late: 'Atrasado'
    }
  },
  feedback: {
    backupTitle: 'Backup concluído',
    backup: 'Os dados de ontem estão guardados e prontos para restaurar.',
    limitTitle: 'Plano perto do limite',
    limit: 'Você usou 46 das 50 vagas da equipe.',
    syncing: 'Sincronizando arquivos',
    notify: 'Mostrar notificação',
    notification: 'Três pessoas estão vendo este projeto',
    dialogHint: 'Abre um diálogo com foco preso e Esc para fechar',
    open: 'Abrir diálogo',
    published: 'Versão 2.4 publicada',
    dialogTitle: 'Publicar a versão 2.4?',
    dialog: 'A versão fica disponível para todas as contas em alguns minutos. Você pode voltar à anterior quando quiser.',
    later: 'Agora não',
    publish: 'Publicar'
  }
}

export type ShowcaseTexts = typeof ptBR

export default ptBR
