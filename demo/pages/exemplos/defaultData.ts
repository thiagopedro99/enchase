import signupStyles from './subcomponentes/SignupExample/styles.module.css?raw'
import signupData from './subcomponentes/SignupExample/defaultData.ts?raw'
import signupSource from './subcomponentes/SignupExample/index.tsx?raw'
import SignupExample from './subcomponentes/SignupExample/index.tsx'
import dashboardStyles from './subcomponentes/DashboardExample/styles.module.css?raw'
import settingsStyles from './subcomponentes/SettingsExample/styles.module.css?raw'
import dashboardData from './subcomponentes/DashboardExample/defaultData.ts?raw'
import settingsData from './subcomponentes/SettingsExample/defaultData.ts?raw'
import ordersStyles from './subcomponentes/OrdersExample/styles.module.css?raw'
import loginStyles from './subcomponentes/LoginExample/styles.module.css?raw'
import ordersData from './subcomponentes/OrdersExample/defaultData.ts?raw'
import dashboardSource from './subcomponentes/DashboardExample/index.tsx?raw'
import settingsSource from './subcomponentes/SettingsExample/index.tsx?raw'
import DashboardExample from './subcomponentes/DashboardExample/index.tsx'
import SettingsExample from './subcomponentes/SettingsExample/index.tsx'
import ordersSource from './subcomponentes/OrdersExample/index.tsx?raw'
import loginSource from './subcomponentes/LoginExample/index.tsx?raw'
import OrdersExample from './subcomponentes/OrdersExample/index.tsx'
import LoginExample from './subcomponentes/LoginExample/index.tsx'
import activityStyles from './subcomponentes/ActivityExample/styles.module.css?raw'
import activityData from './subcomponentes/ActivityExample/defaultData.ts?raw'
import activitySource from './subcomponentes/ActivityExample/index.tsx?raw'
import ActivityExample from './subcomponentes/ActivityExample/index.tsx'

import type { Example } from './types.ts'

export const exampleParameter = 'exemplo'

export const examples: Example[] = [
  {
    id: 'login',
    label: 'Login',
    title: 'Login',
    summary: 'Um formulário de entrada com validação ao enviar, o botão em carregamento enquanto a resposta não chega e um aviso no fim. Nada é enviado.',
    address: 'atlas.app/entrar',
    components: ['Card', 'Input', 'Checkbox', 'Link', 'Button', 'Divider', 'useToast'],
    Screen: LoginExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: loginSource },
      { name: 'styles.module.css', language: 'css', code: loginStyles }
    ]
  },
  {
    id: 'painel',
    label: 'Painel',
    title: 'Painel',
    summary: 'Uma visão geral com números do período, metas em barras de progresso, a atividade do time e os últimos pedidos. Trocar o período troca os dados.',
    address: 'atlas.app/visao-geral',
    components: ['SegmentedControl', 'Card', 'Badge', 'Progress', 'Avatar', 'Table'],
    Screen: DashboardExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: dashboardSource },
      { name: 'defaultData.ts', language: 'tsx', code: dashboardData },
      { name: 'styles.module.css', language: 'css', code: dashboardStyles }
    ]
  },
  {
    id: 'tabela',
    label: 'Tabela com filtros',
    title: 'Tabela com filtros',
    summary: 'Uma lista de pedidos com busca, filtro por situação e por período, ordenação e redimensionamento das colunas, seleção de linhas, a linha que abre com o histórico do pedido, ações por linha, paginação e o estado de nenhum resultado. Na tela estreita, a coluna do pedido fica fixa enquanto o resto rola.',
    address: 'atlas.app/pedidos',
    components: ['Input', 'Select', 'DateRangePicker', 'Table', 'useTableColumnResize', 'Timeline', 'Badge', 'Menu', 'Pagination', 'EmptyState', 'Button', 'useToast'],
    Screen: OrdersExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: ordersSource },
      { name: 'defaultData.ts', language: 'tsx', code: ordersData },
      { name: 'styles.module.css', language: 'css', code: ordersStyles }
    ]
  },
  {
    id: 'registro',
    label: 'Lista longa',
    title: 'Lista longa',
    summary: 'Um registro de atividade com dez mil linhas, busca e filtro por área. A tabela desenha só as linhas que estão à vista, a rolagem se comporta como se todas estivessem lá, uma linha abre com o detalhe e dois botões levam ao começo e ao fim.',
    address: 'atlas.app/atividade',
    components: ['Table', 'useTableVirtualRows', 'Input', 'Select', 'Badge', 'EmptyState', 'Button', 'Card'],
    Screen: ActivityExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: activitySource },
      { name: 'defaultData.ts', language: 'tsx', code: activityData },
      { name: 'styles.module.css', language: 'css', code: activityStyles }
    ]
  },
  {
    id: 'configuracoes',
    label: 'Configurações',
    title: 'Configurações',
    summary: 'Quatro abas: perfil com validação e botão em carregamento, avisos com chaves e grupos de opção, permissões numa árvore em que marcar o grupo marca os itens, e segurança com uma confirmação antes da ação que não tem volta.',
    address: 'atlas.app/configuracoes',
    components: ['Tabs', 'Input', 'Select', 'Textarea', 'Switch', 'RadioGroup', 'CheckboxGroup', 'Tree', 'Alert', 'ConfirmModal', 'Avatar'],
    Screen: SettingsExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: settingsSource },
      { name: 'defaultData.ts', language: 'tsx', code: settingsData },
      { name: 'styles.module.css', language: 'css', code: settingsStyles }
    ]
  },
  {
    id: 'cadastro',
    label: 'Cadastro em etapas',
    title: 'Cadastro em etapas',
    summary: 'Um cadastro em três etapas: cada uma valida antes de avançar, o indicador deixa voltar às etapas já feitas, e os documentos entram por arrastar e soltar, com limite de tipo e de tamanho.',
    address: 'atlas.app/cadastro',
    components: ['Stepper', 'FileUpload', 'Input', 'Select', 'Alert', 'Button', 'Card', 'useToast'],
    Screen: SignupExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: signupSource },
      { name: 'defaultData.ts', language: 'tsx', code: signupData },
      { name: 'styles.module.css', language: 'css', code: signupStyles }
    ]
  }
]
