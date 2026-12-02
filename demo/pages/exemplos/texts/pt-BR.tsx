import type { ExampleId, ExampleTexts } from '../types.ts'

const examples = {
  login: {
    label: 'Login',
    title: 'Login',
    summary: 'Um formulário de entrada com validação ao enviar, o botão em carregamento enquanto a resposta não chega e um aviso no fim. Nada é enviado.',
    address: 'atlas.app/entrar'
  },
  painel: {
    label: 'Painel',
    title: 'Painel',
    summary: 'Uma visão geral com números do período, metas em barras de progresso, a atividade do time e os últimos pedidos. Trocar o período troca os dados.',
    address: 'atlas.app/visao-geral'
  },
  tabela: {
    label: 'Tabela com filtros',
    title: 'Tabela com filtros',
    summary: 'Uma lista de pedidos com busca, filtro por situação e por período, ordenação e redimensionamento das colunas, seleção de linhas, a linha que abre com o histórico do pedido, ações por linha, paginação e o estado de nenhum resultado. Na tela estreita, a coluna do pedido fica fixa enquanto o resto rola.',
    address: 'atlas.app/pedidos'
  },
  registro: {
    label: 'Lista longa',
    title: 'Lista longa',
    summary: 'Um registro de atividade com dez mil linhas, busca e filtro por área. A tabela desenha só as linhas que estão à vista, a rolagem se comporta como se todas estivessem lá, uma linha abre com o detalhe e dois botões levam ao começo e ao fim.',
    address: 'atlas.app/atividade'
  },
  configuracoes: {
    label: 'Configurações',
    title: 'Configurações',
    summary: 'Quatro abas: perfil com validação e botão em carregamento, avisos com chaves e grupos de opção, permissões numa árvore em que marcar o grupo marca os itens, e segurança com uma confirmação antes da ação que não tem volta.',
    address: 'atlas.app/configuracoes'
  },
  cadastro: {
    label: 'Cadastro em etapas',
    title: 'Cadastro em etapas',
    summary: 'Um cadastro em três etapas: cada uma valida antes de avançar, o indicador deixa voltar às etapas já feitas, e os documentos entram por arrastar e soltar, com limite de tipo e de tamanho.',
    address: 'atlas.app/cadastro'
  }
} satisfies Record<ExampleId, ExampleTexts>

const ptBR = {
  title: 'Exemplos',
  header: {
    eyebrow: 'Exemplos',
    title: 'Telas prontas para copiar',
    lead: 'Seis telas comuns de produto, montadas só com componentes da Enchase. Troque o estilo e veja a mesma tela em cada um: o código não muda.'
  },
  languageNote: null as string | null,
  stylePicker: 'Estilo das telas',
  tabs: 'Telas de exemplo',
  examples,
  example: {
    components: 'Componentes usados nesta tela',
    screen: (title: string) => `Tela de exemplo: ${title}`
  },
  source: {
    title: 'O código desta tela',
    text: (count: number) => `É o mesmo arquivo que está rodando acima. Copie os ${count} arquivos para uma pasta e importe o componente.`,
    files: (title: string) => `Arquivos de ${title}`
  }
}

export type ExemplosTexts = typeof ptBR

export default ptBR
