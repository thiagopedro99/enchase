export const ptBR = {
  name: 'Português',
  description: 'Componentes React acessíveis e configuráveis, prontos para usar. WCAG 2.2 AA, movimento padronizado e cinco estilos visuais.',
  navigation: {
    home: 'Início',
    examples: 'Exemplos',
    theme: 'Tema',
    forms: 'Formulários',
    news: 'Novidades',
    suggestions: 'Sugestões',
    docs: 'Documentação'
  },
  footer: {
    notice: 'Licença MIT.',
    docs: 'Documentação'
  },
  loading: 'Carregando a página',
  search: {
    open: 'Buscar',
    shortcut: 'Buscar (Ctrl K)',
    title: 'Buscar',
    label: 'Buscar no site e na documentação',
    placeholder: 'Um componente, uma página, uma versão',
    hint: 'Digite para buscar nas páginas do site, nas versões e na documentação dos componentes. As setas escolhem e Enter abre.',
    docs: 'Documentação',
    labelOf: (title: string, context: string) => (context ? `${title} (${context})` : title)
  },
  untranslated: {
    title: 'Esta página ainda não foi traduzida',
    text: 'Por enquanto ela só existe em português.'
  },
  copy: {
    code: (label: string) => `Copiar: ${label}`,
    copied: 'Código copiado',
    failed: 'Não foi possível copiar. Selecione o texto e copie.'
  },
  titleOf: (page: string) => `${page} · Enchase`
}

export type SiteTexts = typeof ptBR
