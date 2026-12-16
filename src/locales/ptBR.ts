import type { Locale } from './types.ts'

export const ptBR: Locale = {
  locale: 'pt-BR',
  dir: 'ltr',
  messages: {
    closeModal: 'Fechar modal',
    closeToast: 'Fechar notificação',
    notifications: 'Notificações',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    mainNavigation: 'Navegação principal',
    mobileNavigation: 'Navegação mobile',
    switchToDark: 'Mudar para tema escuro',
    switchToLight: 'Mudar para tema claro',
    loading: 'Carregando',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    confirmAction: 'Confirmar ação',
    skipToContent: 'Pular para o conteúdo',
    collapseSidebar: 'Recolher menu lateral',
    expandSidebar: 'Expandir menu lateral',
    breadcrumb: 'Trilha de navegação',
    showFullPath: 'Mostrar caminho completo',
    logout: 'Sair',
    showPassword: 'Mostrar senha',
    opensInNewTab: '(abre em nova aba)',
    hidePassword: 'Ocultar senha',
    pagination: 'Paginação',
    previousPage: 'Página anterior',
    nextPage: 'Próxima página',
    increaseValue: 'Aumentar valor',
    decreaseValue: 'Diminuir valor',
    removeTag: 'Remover',
    selectRow: 'Selecionar linha',
    selectAllRows: 'Selecionar todas as linhas',
    expandRow: 'Mostrar detalhes',
    collapseRow: 'Ocultar detalhes',
    rowDetails: 'Detalhes',
    noResults: 'Nenhum resultado',
    showOptions: 'Mostrar opções',
    previousMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    openCalendar: 'Abrir calendário',
    chooseDate: 'Escolher data'
  },
  experimental: {
    board: {
      board: 'Quadro',
      boardMoveCard: (card) => `Mover ${card}`,
      boardMoveCardTo: (card) => `Mover ${card} para`,
      boardInstructions: 'Espaço pega o cartão. Com ele pego, as setas movem, espaço solta e Esc cancela.',
      boardPickedUpInstructions: 'Setas movem, espaço solta, Esc cancela.',
      boardMoveUp: 'Subir uma posição',
      boardMoveDown: 'Descer uma posição',
      boardEmptyColumn: 'Solte um cartão aqui',
      boardEmptyColumnReadOnly: 'Nenhum cartão',
      boardCardCount: (count) => `${count} ${count === 1 ? 'cartão' : 'cartões'}`,
      boardPickedUp: (card, position, total, column) => `${card} pego, posição ${position} de ${total} em ${column}.`,
      boardStep: (card, position, total, column) => `${card}: posição ${position} de ${total} em ${column}.`,
      boardDropped: (card, position, total, column) => `${card} solto: posição ${position} de ${total} em ${column}.`,
      boardCancelled: (card, column) => `Movimento cancelado. ${card} voltou para ${column}.`,
      boardMovedByMenu: (card, position, total, column) => `${card} movido: posição ${position} de ${total} em ${column}.`
    },
    codeBlock: {
      code: 'Código',
      copy: 'Copiar código',
      copied: 'Código copiado',
      failed: 'Não foi possível copiar'
    },
    dateRangePicker: {
      startDate: 'Data inicial',
      endDate: 'Data final',
      chooseRange: 'Escolher período',
      rangeSelected: (start, end) => `Período selecionado: de ${start} a ${end}.`
    },
    fileUpload: {
      prompt: 'Arraste arquivos ou clique para escolher',
      remove: (name) => `Remover ${name}`,
      added: (names) => (names.length === 1 ? `${names[0]} adicionado.` : `${names.length} arquivos adicionados.`),
      removed: (name) => `${name} removido.`,
      rejectedType: (name) => `${name} não foi adicionado: este tipo de arquivo não é aceito.`,
      rejectedSize: (name, limit) => `${name} não foi adicionado: é maior que ${limit}.`,
      rejectedCount: (name, limit) => `${name} não foi adicionado: ${limit === 1 ? 'só é permitido um arquivo' : `são permitidos no máximo ${limit} arquivos`}.`,
      queued: 'Na fila',
      uploading: (name) => `Enviando ${name}`,
      done: 'Enviado',
      uploaded: (names) => (names.length === 1 ? `${names[0]} enviado.` : `${names.length} arquivos enviados.`),
      failed: (name, message) => `Não foi possível enviar ${name}.${message ? ` ${message}` : ''}`,
      failedShort: 'Falha no envio',
      retry: (name) => `Tentar de novo: ${name}`,
      retryShort: 'Tentar de novo'
    },
    stepper: {
      steps: 'Etapas',
      complete: 'concluída',
      current: 'atual',
      upcoming: 'a fazer',
      optional: 'opcional',
      error: 'com erro',
      stepOf: (position, total) => `Etapa ${position} de ${total}`
    },
    tableColumnResize: {
      resize: 'Redimensionar coluna',
      pick: 'Clique ou toque onde a coluna deve terminar. Esc cancela.'
    }
  }
}

export default ptBR
