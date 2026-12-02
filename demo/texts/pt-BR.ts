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
