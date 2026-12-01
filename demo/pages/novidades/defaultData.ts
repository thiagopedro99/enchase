import type { GroupKind, ReleaseNote } from './types.ts'

export const groupLabels: Record<GroupKind, { label: string; variant: 'success' | 'warning' | 'info' }> = {
  novo: { label: 'Novo', variant: 'success' },
  mudou: { label: 'Mudou', variant: 'warning' },
  corrigido: { label: 'Corrigido', variant: 'info' }
}

export const anchorOf = (version: string) => `v-${version.replace(/\./g, '-')}`

export const releases: ReleaseNote[] = [
  {
    version: '0.34.0',
    previous: '0.33.0',
    date: '1 de dezembro de 2026',
    shortDate: '1 dez',
    title: 'Tabelas com milhares de linhas',
    summary: 'Chega o `useTableVirtualRows`, um hook experimental que faz a `Table` desenhar só as linhas que estão à vista, e a `Table` ganha três props para quem mostra uma parte de uma lista maior, como uma página que vem do servidor. Nada do que já existia mudou.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          '`useTableVirtualRows`, em `enchase/experimental/table-virtual-rows`: com dez mil linhas, a tabela desenha só as que estão à vista, e a rolagem se comporta como se todas estivessem lá. Fora da `Table`, o hook só pesa para quem o importa.',
          'O hook funciona sem configuração com a tabela rolando, com a página rolando ou com um contêiner pai rolando. As linhas podem ter alturas diferentes e abrir um detalhe, e o que está à vista não pula enquanto as linhas de cima são medidas.',
          '`scrollToIndex` leva a uma linha pelo índice, alinhada ao começo, ao centro ou ao fim.',
          '`Table`: `rowCount` e `rowOffset` dizem ao leitor de tela o tamanho da lista inteira e a posição de cada linha, e mantêm as listras nas mesmas linhas de uma página para a outra.',
          '`Table`: `allRowKeys` faz a caixa do cabeçalho selecionar a lista inteira, e não só as linhas da página.',
          'Página de Exemplos: uma tela nova, a lista longa, com dez mil registros, e a tela de pedidos seleciona os pedidos de todas as páginas.'
        ]
      }
    ],
    migration: {
      text: 'Nada a mudar. Ao ligar o hook, a tabela passa a usar o layout fixo: as colunas sem `width` dividem o espaço por igual, então defina a largura das colunas estreitas. A busca do navegador, a impressão e o leitor de tela em modo de leitura só alcançam as linhas desenhadas: quando isso pesar, prefira a paginação. O hook é experimental: a API dele pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        {
          label: 'Lista longa',
          language: 'tsx',
          code: "import { Table } from 'enchase'\nimport { useTableVirtualRows } from 'enchase/experimental/table-virtual-rows'\n\nconst virtual = useTableVirtualRows({\n  rows: registros,\n  getRowKey: (registro) => registro.id,\n  style: { maxBlockSize: 480 }\n})\n\n<Table caption=\"Registros\" columns={colunas} stickyHeader {...virtual.tableProps} />"
        },
        {
          label: 'Página que vem do servidor',
          language: 'tsx',
          code: "<Table\n  caption=\"Pedidos\"\n  columns={colunas}\n  rows={pagina.pedidos}\n  rowCount={pagina.total}\n  rowOffset={(pagina.numero - 1) * pagina.tamanho}\n  allRowKeys={todosOsIds}\n  selectedKeys={selecionados}\n  onSelectedKeysChange={setSelecionados}\n/>"
        }
      ]
    }
  },
  {
    version: '0.33.0',
    previous: '0.32.0',
    date: '1 de dezembro de 2026',
    shortDate: '1 dez',
    title: 'Árvore e colunas redimensionáveis',
    summary: 'Chegam a `Tree`, uma árvore de itens que abrem e fecham, e o `useTableColumnResize`, um hook para redimensionar as colunas da `Table`, os dois experimentais. As colunas da `Table` ganham um espaço no cabeçalho, e o `Stepper` troca o destaque de uma etapa clicável. Nada do que é estável mudou.',
    behavior: true,
    groups: [
      {
        kind: 'novo',
        items: [
          '`Tree`, em `enchase/experimental/tree`: itens que abrem e fecham, seleção única ou múltipla, e `cascade` para marcar um grupo inteiro, como numa lista de permissões. Um item `disabled` desabilita o ramo todo, que ainda abre para leitura.',
          'Na `Tree`, o teclado completo: setas, Home e End, `*` para abrir os irmãos e busca digitando o começo do nome. É um ponto só da tecla Tab.',
          '`useTableColumnResize`, em `enchase/experimental/table-column-resize`: devolve as colunas com uma alça de redimensionar. Dá para arrastar, usar as setas ou, sem arrastar, clicar na alça e depois onde a coluna deve terminar.',
          'No primeiro redimensionamento as outras colunas ficam com a largura que têm, e só a da alça muda. Fora da `Table`, o hook só pesa para quem o importa.',
          'Colunas da `Table`: `headerExtra`, um espaço no cabeçalho para um botão de filtro ou de menu, sem entrar no nome da coluna que o leitor de tela lê.',
          'Página de Exemplos: a tela de pedidos redimensiona as colunas, e a de configurações tem uma aba de permissões em árvore.'
        ]
      },
      {
        kind: 'mudou',
        items: [
          '`Stepper` (experimental): numa etapa clicável, sai a placa que cobria a etapa inteira. Agora o marcador ganha um realce e o rótulo ganha sublinhado. O anel de foco passa a ser desenhado por dentro da etapa. Em repouso nada muda.'
        ]
      }
    ],
    migration: {
      text: 'Nada a mudar no que é estável. Se você estiliza o hover de uma etapa do `Stepper` pela camada do botão, passe a estilizar o marcador e o rótulo. A `Tree` e o hook são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        {
          label: 'Redimensionar colunas',
          language: 'tsx',
          code: "import { Table } from 'enchase'\nimport { useTableColumnResize } from 'enchase/experimental/table-column-resize'\n\nconst resize = useTableColumnResize({ columns: colunas })\n\n<Table {...resize.tableProps} columns={resize.columns} rows={pedidos} />"
        },
        {
          label: 'Árvore de permissões',
          language: 'tsx',
          code: "import { Tree } from 'enchase/experimental/tree'\n\n<Tree\n  ariaLabel=\"Permissões\"\n  items={permissoes}\n  selectionMode=\"multiple\"\n  cascade\n  selectedValues={concedidas}\n  onSelectedValuesChange={setConcedidas}\n/>"
        }
      ]
    }
  },
  {
    version: '0.32.0',
    previous: '0.31.0',
    date: '30 de novembro de 2026',
    shortDate: '30 nov',
    title: 'Colunas fixas e linhas que abrem na tabela',
    summary: 'A `Table` ganha colunas fixas e linhas que abrem um detalhe, e chegam dois componentes experimentais: a `Timeline`, uma lista de acontecimentos em ordem, e o `CodeBlock`, um bloco de código com botão de copiar. Nada do que já existia mudou.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          'Colunas fixas na `Table`: `sticky` com `start` ou `end` na coluna a mantém à vista enquanto as outras rolam para o lado. A divisória só aparece quando há conteúdo rolado por baixo.',
          'Linhas que abrem na `Table`: `renderExpandedRow` desenha o detalhe numa linha logo abaixo, com a largura da parte visível da tabela. `expandedKeys` controla quais estão abertas e `isRowExpandable` tira o botão de uma linha.',
          'A coluna fixa pega sozinha a cor de onde a tabela está: página, `Card`, `Modal`, `Drawer` ou `Popover`. Em outra superfície, defina `--enchase-table-cell-background-sticky`.',
          '`Timeline`, em `enchase/experimental/timeline`: título, tempo, descrição, ícone e tom por item, empilhada ou com o tempo numa coluna própria.',
          '`CodeBlock`, em `enchase/experimental/code-block`: barra com rótulo e linguagem, botão de copiar, números de linha e quebra de linha. Não traz realçador: você passa o código já colorido em `children`.',
          'Página de Exemplos: a tela de pedidos usa a coluna fixa, a linha que abre e a `Timeline` no histórico do pedido.'
        ]
      }
    ],
    migration: {
      text: 'Nada a mudar no que você já usa: os dois recursos da `Table` só ligam quando você pede. A `Timeline` e o `CodeBlock` são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        {
          label: 'Coluna fixa e linha que abre',
          language: 'tsx',
          code: "const colunas: TableColumn<Pedido>[] = [\n  { key: 'id', header: 'Pedido', rowHeader: true, sticky: 'start' },\n  { key: 'cliente', header: 'Cliente' },\n  { key: 'total', header: 'Total', align: 'end' }\n]\n\n<Table\n  ariaLabel=\"Pedidos\"\n  columns={colunas}\n  rows={pedidos}\n  getRowKey={(pedido) => pedido.id}\n  renderExpandedRow={(pedido) => <Historico pedido={pedido} />}\n/>"
        },
        {
          label: 'Linha do tempo',
          language: 'tsx',
          code: "import { Timeline } from 'enchase/experimental/timeline'\n\nconst itens = [\n  { value: 'criado', title: 'Pedido criado', time: '27 de novembro' },\n  { value: 'pago', title: 'Pagamento aprovado', time: '27 de novembro', tone: 'success' as const, current: true }\n]\n\n<Timeline ariaLabel=\"Histórico do pedido\" items={itens} />"
        }
      ]
    }
  },
  {
    version: '0.31.0',
    previous: '0.30.0',
    date: '30 de novembro de 2026',
    shortDate: '30 nov',
    title: 'Envio de arquivos e passo a passo',
    summary: 'Mais dois componentes experimentais: o `FileUpload`, um campo para escolher arquivos com arrastar e soltar, e o `Stepper`, o indicador de um processo em etapas. Nada do que já existia mudou.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          '`FileUpload`, em `enchase/experimental/file-upload`: área de soltar sobre o campo de arquivo nativo, limites de tipo, tamanho e quantidade, e a lista dos arquivos com botão de remover. Ele escolhe os arquivos; o envio é do seu app.',
          '`Stepper`, em `enchase/experimental/stepper`: etapas concluídas, atual, a fazer e com erro, na horizontal ou na vertical. Com `onValueChange`, as etapas concluídas viram botões para voltar.',
          'No `Stepper`, quando as etapas não cabem, ficam os marcadores, o rótulo da etapa atual e uma linha como "Etapa 2 de 4", sem rolagem lateral.',
          'Página de Exemplos: uma quinta tela, o cadastro em etapas, usa os dois componentes.'
        ]
      }
    ],
    migration: {
      text: 'Nada a mudar no que você já usa. Os dois componentes são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        {
          label: 'Envio de arquivos',
          language: 'tsx',
          code: "import { FileUpload } from 'enchase/experimental/file-upload'\n\n<FileUpload\n  label=\"Documentos\"\n  name=\"documentos\"\n  accept=\".pdf,.png,.jpg\"\n  maxSize={2_000_000}\n  multiple\n/>"
        },
        {
          label: 'Passo a passo',
          language: 'tsx',
          code: "import { Stepper } from 'enchase/experimental/stepper'\n\nconst etapas = [\n  { value: 'empresa', label: 'Empresa' },\n  { value: 'documentos', label: 'Documentos' },\n  { value: 'revisao', label: 'Revisão' }\n]\n\n<Stepper ariaLabel=\"Etapas do cadastro\" steps={etapas} value={etapa} onValueChange={setEtapa} />"
        }
      ]
    }
  },
  {
    version: '0.30.0',
    previous: '0.29.0',
    date: '30 de novembro de 2026',
    shortDate: '30 nov',
    title: 'Período de datas e estado vazio',
    summary: 'Dois componentes novos, ainda experimentais: o `DateRangePicker`, um campo de período com um calendário só, e o `EmptyState`, o bloco para quando não há nada a mostrar. A `Table` ganha uma largura mínima e os tipos de valor das props passam a ser exportados. Nada do que já existia precisa mudar.',
    behavior: true,
    groups: [
      {
        kind: 'novo',
        items: [
          '`DateRangePicker`, em `enchase/experimental/date-range-picker`: dois campos de data e um calendário, com a faixa do período, prévia ao passar o ponteiro, digitação nos dois campos e os mesmos limites do `DatePicker` (`min`, `max`, dias desabilitados).',
          '`EmptyState`, em `enchase/experimental/empty-state`: título, descrição, ícone e ações, em três tamanhos, centralizado ou alinhado ao início.',
          '`--enchase-table-element-min-width` na `Table`: com ele a tabela rola de lado em vez de espremer as colunas.',
          '36 tipos de valor exportados de `enchase`, como `BadgeVariant`, `ButtonVariant`, `ModalSize`, `TabsItem` e `TableRowKey`.',
          'Página de Exemplos neste site: quatro telas prontas para copiar, nos cinco estilos.'
        ]
      },
      {
        kind: 'mudou',
        items: ['`Table`: o rótulo de um cabeçalho ordenável não quebra mais no meio da palavra. Quebra só entre palavras, e uma palavra maior que a caixa faz a tabela rolar.']
      },
      {
        kind: 'corrigido',
        items: ['`Table`: um `VisuallyHidden` dentro de uma tabela mais larga que o contêiner não cria mais rolagem lateral na página.']
      }
    ],
    migration: {
      text: 'Nada a mudar no que você já usa. Os dois componentes novos são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        {
          label: 'Filtro de período',
          language: 'tsx',
          code: "import { DateRangePicker } from 'enchase/experimental/date-range-picker'\n\nconst [periodo, setPeriodo] = useState({ start: null, end: null })\n\n<DateRangePicker label=\"Período\" value={periodo} onValueChange={setPeriodo} />"
        },
        {
          label: 'Estado vazio',
          language: 'tsx',
          code: "import { EmptyState } from 'enchase/experimental/empty-state'\nimport { Button } from 'enchase'\n\n<EmptyState\n  title=\"Nenhum pedido com esses filtros\"\n  description=\"Mude a busca ou a situação para ver outros pedidos.\"\n  actions={<Button variant=\"outline\">Limpar filtros</Button>}\n/>"
        }
      ]
    }
  },
  {
    version: '0.29.0',
    previous: '0.28.0',
    date: '27 de novembro de 2026',
    shortDate: '27 nov',
    title: 'Um nome só para cada estado',
    summary: 'O fim da arrumação antes da 1.0: sete ganchos de CSS mudam de nome para o estado de erro e a opção escolhida terem uma palavra só, o `Container` deixa de aceitar `2xl` como sinônimo de `xxl`, e a lista das `Tabs` esconde a barra de rolagem. Só muda algo para quem usa esses ganchos ou esse valor.',
    behavior: true,
    groups: [
      {
        kind: 'mudou',
        items: [
          'Estado de erro: os ganchos de `Checkbox`, `CheckboxGroup` e `RadioGroup` que terminavam em `-invalid` agora terminam em `-error`, como os dos campos.',
          'Opção escolhida: os três ganchos de `--enchase-select-option-*` que terminavam em `-checked` agora terminam em `-selected`, como os do `Combobox`.',
          '`Container`: `maxWidth` não aceita mais `2xl`. Use `xxl`, que dá a mesma largura. A regra é uma só: breakpoint se escreve `xxl`, e tamanho de escala (fonte, espaço, raio) se escreve `2xl`.'
        ]
      },
      {
        kind: 'corrigido',
        items: [
          '`Tabs`: quando as abas não cabem, a lista rola sem barra à mostra. No Windows com mouse a barra deixava a lista 10 px mais alta que as abas.',
          '`Tabs`: a aba clicada vem inteira para a vista, com espaço para a próxima aparecer, como já acontecia pelo teclado.'
        ]
      }
    ],
    migration: {
      text: 'Só muda quem define um dos sete ganchos no próprio CSS ou escreve `maxWidth="2xl"`. Um gancho com o nome antigo é ignorado sem erro, então procure por `-invalid` e por `select-option` com `-checked` no seu CSS. Os valores padrão são os mesmos.',
      blocks: [
        {
          label: 'Antes',
          language: 'css',
          code: ':root {\n  --enchase-checkbox-box-border-color-invalid: crimson;\n  --enchase-checkbox-group-legend-color-invalid: crimson;\n  --enchase-radio-group-control-border-color-invalid: crimson;\n  --enchase-radio-group-legend-color-invalid: crimson;\n  --enchase-select-option-background-checked: lavender;\n  --enchase-select-option-color-checked: indigo;\n  --enchase-select-option-font-weight-checked: 600;\n}'
        },
        {
          label: 'Depois',
          language: 'css',
          code: ':root {\n  --enchase-checkbox-box-border-color-error: crimson;\n  --enchase-checkbox-group-legend-color-error: crimson;\n  --enchase-radio-group-control-border-color-error: crimson;\n  --enchase-radio-group-legend-color-error: crimson;\n  --enchase-select-option-background-selected: lavender;\n  --enchase-select-option-color-selected: indigo;\n  --enchase-select-option-font-weight-selected: 600;\n}'
        }
      ]
    }
  },
  {
    version: '0.28.0',
    previous: '0.27.0',
    date: '27 de novembro de 2026',
    shortDate: '27 nov',
    title: 'Nomes de props alinhados e Button com loading',
    summary: 'Uma arrumação antes da 1.0: quatro props mudam de nome para a biblioteca usar um nome só para cada coisa, os campos e o `SegmentedControl` passam a caber em espaço estreito, e chegam o `loading` do `Button`, o foco inicial dos diálogos e as ações fixas da barra. Esta versão quebra: é preciso trocar os nomes.',
    behavior: true,
    groups: [
      {
        kind: 'mudou',
        items: [
          '`Modal` e `ConfirmModal`: `isOpen` agora é `open`, como no `Drawer`, no `Menu` e no `Popover`.',
          '`Tooltip`: `position` agora é `placement`, como no `Menu` e no `Popover`. Na bolha, o atributo `data-position` virou `data-placement`.',
          '`Menu` e `Popover`: `label` agora é `ariaLabel`, como no `Drawer`, no `Modal` e nas `Tabs`. O `label` de cada item do `Menu` continua.',
          'Campos (`Input`, `Textarea`, `NumberInput`, `Select`, `Combobox` e `DatePicker`): a largura mínima de 200 px não passa mais da largura do contêiner. Com espaço, o campo mede o mesmo de antes.',
          '`SegmentedControl`: não quebra mais um rótulo no meio da palavra. Quando as opções não cabem, ele rola de lado, sem barra à mostra, e a opção escolhida vem inteira para a vista.',
          '`Board` (experimental): com `sortable={false}`, o menu "Mover para" não lista mais a coluna em que o cartão já está, e os nomes do menu vêm do `label` da coluna.'
        ]
      },
      {
        kind: 'novo',
        items: [
          '`loading` e `loadingText` no `Button`: mostra um spinner, bloqueia o clique e o envio do formulário, e mantém a largura do botão.',
          '`initialFocus` em `Modal`, `ConfirmModal` e `Drawer`: escolhe o elemento que recebe o foco ao abrir. O atributo `data-autofocus` continua valendo.',
          '`persistentActions` em `Navbar` e `Layout`: ações que ficam na barra em qualquer largura de tela.',
          '`required` no `CheckboxGroup` (ao menos uma opção marcada) e o tamanho `xs` no `Avatar`.',
          '`Board` (experimental): `description` em cada coluna e `renderEmpty` para o conteúdo da coluna vazia. Links e imagens dentro do cartão não iniciam mais o arrasto do navegador.'
        ]
      }
    ],
    migration: {
      text: 'Troque os quatro nomes; os valores e o comportamento das props são os mesmos. O TypeScript aponta o `open` do `Modal` e do `ConfirmModal` e o `ariaLabel` do `Menu`, que são obrigatórios; o `position` do `Tooltip` e o `label` do `Popover` são opcionais, então procure por eles. Se você seleciona a bolha do `Tooltip` por `data-position` em CSS ou em teste, troque por `data-placement`.',
      blocks: [
        {
          label: 'Antes',
          language: 'tsx',
          code: '<Modal isOpen={aberto} onClose={fechar} title="Editar" />\n<Tooltip text="Ajuda" position="bottom">...</Tooltip>\n<Menu label="Ações" items={itens}>...</Menu>\n<Popover label="Detalhes" content={conteudo}>...</Popover>'
        },
        {
          label: 'Depois',
          language: 'tsx',
          code: '<Modal open={aberto} onClose={fechar} title="Editar" />\n<Tooltip text="Ajuda" placement="bottom">...</Tooltip>\n<Menu ariaLabel="Ações" items={itens}>...</Menu>\n<Popover ariaLabel="Detalhes" content={conteudo}>...</Popover>'
        }
      ]
    }
  },
  {
    version: '0.27.0',
    previous: '0.26.0',
    date: '26 de novembro de 2026',
    shortDate: '26 nov',
    title: 'Ações na barra do topo do Layout',
    summary: 'O `Layout` ganha a prop `actions`, para colocar um botão de login ou o avatar de quem entrou na barra do topo. Nada do que já existia mudou.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          '`actions` no `Layout`: conteúdo extra na barra do topo, antes do botão de tema.',
          'Com `navigation="sidebar"` ele fica na barra em qualquer largura. Com `navigation="navbar"` vai para a barra em tela larga e para o fim do menu móvel em tela estreita.',
          'A página de Sugestões deste site já usa a prop: o login com GitHub fica na barra do topo.'
        ]
      }
    ],
    migration: {
      text: 'Nada a mudar no que você já usa. Sem a prop, o HTML e o CSS saem iguais aos da 0.26.0.',
      blocks: [
        {
          label: 'App.tsx',
          language: 'tsx',
          code: "import { ButtonLink, Layout } from 'enchase'\n\n<Layout\n  navigation=\"navbar\"\n  brand=\"Acme\"\n  navigationSections={secoes}\n  actions={<ButtonLink href=\"/entrar\" size=\"sm\">Entrar</ButtonLink>}\n>\n  {children}\n</Layout>"
        }
      ]
    }
  },
  {
    version: '0.26.0',
    previous: '0.25.1',
    date: '25 de novembro de 2026',
    shortDate: '25 nov',
    title: 'Board, o quadro Kanban experimental',
    summary: 'Um componente novo, o `Board`: colunas com cartões que mudam de lugar por arrastar, pelo teclado ou por um menu. Ele chega como experimental, em `enchase/experimental/board`, e nada do que já existia mudou.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          '`Board`, em `enchase/experimental/board`: você entrega as colunas e os cartões, e ele avisa cada movimento uma única vez, ao soltar.',
          'Três jeitos de mover: arrastar (o cartão inteiro no mouse, a alça no toque), teclado (espaço pega, setas movem, Esc cancela) e o menu "Mover para" de cada cartão.',
          '`sortable={false}` mantém a ordem de cada coluna com você, e `readOnly` mostra o quadro sem alça nem menu.',
          'Os anúncios para leitor de tela saem em português ou em inglês conforme o idioma do `UIProvider`, e a prop `labels` aceita outras línguas.'
        ]
      }
    ],
    migration: {
      text: 'Nada a mudar no que você já usa. Por ser experimental, o `Board` pode mudar entre versões menores, e cada mudança sai nas notas.',
      blocks: [
        {
          label: 'Quadro.tsx',
          language: 'tsx',
          code: "import { Board } from 'enchase/experimental/board'\n\n<Board\n  columns={colunas}\n  items={cartoes}\n  getItemLabel={(cartao) => cartao.titulo}\n  renderCard={(cartao) => <span>{cartao.titulo}</span>}\n  onMove={({ item, to }) => salvar(item.id, to.columnId, to.index)}\n/>"
        }
      ]
    }
  },
  {
    version: '0.25.1',
    previous: '0.25.0',
    date: '25 de novembro de 2026',
    shortDate: '25 nov',
    title: 'A cor da marca no estilo workbench',
    summary: 'Uma correção no estilo `workbench`: com uma cor de marca, o contêiner primário passa a acompanhar a marca. Sem cor de marca, nada muda.',
    behavior: true,
    groups: [
      {
        kind: 'corrigido',
        items: ['No `workbench` com `brand`, o contêiner primário ficava no azul do estilo. Badge primário, botão secundário, item atual da navegação e linhas selecionadas agora saem na cor da marca.']
      }
    ],
    migration: {
      text: 'Só muda quem usa `workbench` com `brand`. Para manter o par azul de antes, passe as duas cores ao tema.',
      blocks: [
        {
          label: 'main.tsx',
          language: 'tsx',
          code: "import { ColorModeProvider } from 'enchase'\nimport { workbench } from 'enchase/styles/workbench'\n\nconst theme = {\n  style: workbench,\n  brand: '#BE123C',\n  light: { colors: { primaryContainer: '#E6F4FF', onPrimaryContainer: '#0958D9' } },\n  dark: { colors: { primaryContainer: '#15325B', onPrimaryContainer: '#8DC5F8' } }\n}\n\n<ColorModeProvider theme={theme}>\n  <App />\n</ColorModeProvider>"
        }
      ]
    }
  },
  {
    version: '0.25.0',
    previous: '0.24.0',
    date: '24 de novembro de 2026',
    shortDate: '24 nov',
    title: 'Material 2, o quinto estilo',
    summary: 'O estilo novo `material2` deixa o kit com a cara do tema padrão do Material UI: cantos de 4 px, botões em maiúsculas com elevação e campos com rótulo flutuante. É opcional: quem não importa o estilo continua com o visual que tem.',
    behavior: true,
    groups: [
      {
        kind: 'novo',
        items: [
          'Estilo `material2`, em `enchase/styles/material2`: próximo do tema padrão do Material UI v5, no claro e no escuro, com o contraste que a biblioteca exige.',
          'Com uma cor de marca, o contêiner primário do `material2` acompanha a marca.',
          'Dez ganchos novos, todos com o valor de antes como padrão: caixa e largura mínima do botão, caixa e espaçamento das abas, tamanho dos itens da paginação, fundo e sombra do acordeão, sombra da barra de navegação e trilho do switch desabilitado.'
        ]
      },
      {
        kind: 'mudou',
        items: ['Um `ButtonLink` dentro de um elemento com `text-transform` não herda mais a caixa desse elemento. O `Button` não muda.']
      }
    ],
    migration: {
      text: 'Para usar o estilo novo, passe `material2` ao tema. Ele não embute a Roboto: carregue a fonte no app e passe em `fonts`. Se um `ButtonLink` seu dependia do `text-transform` do elemento em volta, defina `--enchase-button-text-transform` nesse elemento.',
      blocks: [{ label: 'main.tsx', language: 'tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { material2 } from 'enchase/styles/material2'\n\n<ColorModeProvider theme={{ style: material2 }}>\n  <App />\n</ColorModeProvider>" }]
    }
  },
  {
    version: '0.24.0',
    previous: '0.23.0',
    date: '24 de novembro de 2026',
    shortDate: '24 nov',
    title: 'Lapidado, o novo visual padrão',
    summary: 'Quem não escolhe um estilo passa a receber o Lapidado: superfícies neutras, bordas precisas e a cor da marca só onde há ação, seleção ou foco. O visual anterior continua disponível, igual ao que era, como o estilo `material3`.',
    behavior: true,
    groups: [
      {
        kind: 'novo',
        items: [
          'Estilo `material3`, em `enchase/styles/material3`: o visual padrão da 0.23, com o mesmo tema de antes.',
          'Um gancho seu declarado em `:root` vence o estilo padrão em qualquer ordem de CSS, também com a densidade compacta.',
          'Ganchos novos: `--enchase-table-header-background-sticky` e `--enchase-input-outline-padding-inline`.'
        ]
      },
      {
        kind: 'mudou',
        items: [
          'Sem `style`, o visual é o Lapidado, não mais o Material 3: cantos de 10 px nos controles e 16 px nos cards, borda de 1 px com sombra curta e controles um pouco mais baixos.',
          'O rótulo dos campos fica em cima por padrão (`stacked`). No `material3` ele continua flutuante.'
        ]
      },
      {
        kind: 'corrigido',
        items: [
          'Texto longo sem espaços na ajuda e no erro dos campos quebra a linha em vez de alargar a página.',
          'O rótulo ao lado do campo fica centralizado com ele quando quebra em duas linhas.',
          'No estilo shadcn, o cabeçalho fixo da `Table` deixa de mostrar as linhas que rolam por trás.'
        ]
      }
    ],
    migration: {
      text: 'Para manter o visual da 0.23, passe o estilo `material3` ao tema. É a única mudança.',
      blocks: [{ label: 'main.tsx', language: 'tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { material3 } from 'enchase/styles/material3'\n\n<ColorModeProvider theme={{ style: material3 }}>\n  <App />\n</ColorModeProvider>" }]
    }
  },
  {
    version: '0.23.0',
    previous: '0.22.0',
    date: '12 de novembro de 2026',
    shortDate: '12 nov',
    title: 'A sua classe vence o CSS da biblioteca',
    summary: 'O CSS da Enchase passa a ocupar uma faixa fixa da cascata. Uma classe sua vence as regras da biblioteca em qualquer ordem de carregamento, sem camada de cascata e sem `!important`. Vale para CSS puro, CSS Modules e styled-components.',
    behavior: true,
    groups: [
      {
        kind: 'novo',
        items: [
          'Uma classe sua vence a regra de repouso da biblioteca, venha antes ou depois do CSS dela.',
          'Uma classe que nomeia um estado, como `.salvar:hover` ou `.salvar:disabled`, vence a regra da biblioteca para aquele estado.',
          'Guia novo, `STYLING.md`, que diz o que vence o quê.'
        ]
      },
      {
        kind: 'mudou',
        items: [
          'Um seletor só de elemento, como `button` ou `h1`, perde para todas as regras da biblioteca. Antes ele podia vencer algumas.',
          'Uma regra sua em estado de elemento, como `a:hover`, não altera mais o hover do `Link` nem o anel de foco dos links de navegação.',
          'O `styles.css` cresce 4,5% em gzip (de 27,3 para 28,6 kB). Nenhuma API foi removida.'
        ]
      }
    ],
    migration: {
      text: 'Se você mudava um componente com um seletor de elemento, troque por uma classe.',
      blocks: [
        { label: 'Antes', language: 'css', code: 'button {\n  border-radius: 0;\n}' },
        { label: 'Depois', language: 'css', code: '.salvar {\n  border-radius: 0;\n}' }
      ]
    }
  },
  {
    version: '0.22.0',
    previous: '0.21.1',
    date: '6 de novembro de 2026',
    shortDate: '6 nov',
    title: 'CSS por componente',
    summary: 'Agora dá para importar só o CSS dos componentes que você usa, e o item do `Breadcrumbs` passa a ser nomeado como nos outros componentes de lista.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          '`enchase/css/<nome>.css` traz o CSS de um componente só. O mapa `enchase/css/index.json` diz de quais outros arquivos cada um precisa.',
          '`BreadcrumbItem` aceita `value`, como `TabsItem` e `AccordionItem`. O `id` continua valendo até a 1.0.',
          '`contrastChecks` passa a ser exportado de `enchase/theme`.'
        ]
      }
    ],
    migration: {
      text: 'Opcional. Use os arquivos por componente no lugar do `enchase/styles.css`, nunca os dois juntos.',
      blocks: [{ label: 'main.tsx', language: 'tsx', code: "import 'enchase/theme.css'\nimport 'enchase/css/icon.css'\nimport 'enchase/css/button.css'" }]
    }
  },
  {
    version: '0.21.1',
    previous: '0.21.0',
    date: '6 de novembro de 2026',
    shortDate: '6 nov',
    title: 'Correção no estilo shadcn',
    summary: 'Uma correção visual, sem mudança na API.',
    behavior: false,
    groups: [{ kind: 'corrigido', items: ['O rótulo do `SegmentedControl` agora segue o estilo shadcn.'] }]
  },
  {
    version: '0.21.0',
    previous: '0.20.0',
    date: '6 de novembro de 2026',
    shortDate: '6 nov',
    title: 'ButtonLink só com ícone e ref em todo componente',
    summary: 'Quatro recursos pedidos no uso do dia a dia. Nada foi removido nem mudou de comportamento.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          '`ButtonLink` aceita `iconOnly`, como o `Button`: um quadrado para um ícone só, nomeado por `aria-label`.',
          '`SegmentedControl` ganha um rótulo visível com a prop `label`.',
          'Todo componente que desenha um elemento aceita `ref`.',
          'No `Combobox`, a primeira opção que combina com o texto já fica ativa enquanto você digita.'
        ]
      },
      { kind: 'corrigido', items: ['O `padding` do `Card` deixa de ser escrito inline: uma classe sua agora vence a prop.'] }
    ]
  },
  {
    version: '0.20.0',
    previous: '0.19.1',
    date: '5 de novembro de 2026',
    shortDate: '5 nov',
    title: 'Hooks headless em caminhos estáveis',
    summary: 'Os cinco hooks sem interface saem do caminho experimental, e o `enchase eject` passa a ser estável.',
    behavior: false,
    groups: [
      {
        kind: 'novo',
        items: [
          '`useTabs`, `useAccordion`, `usePagination`, `useSegmentedControl` e `useSlider` são exportados de `enchase/headless/<nome>`.',
          '`enchase eject` congela os comandos, as opções e o formato do `enchase.eject.json`.'
        ]
      },
      { kind: 'mudou', items: ['Os caminhos `enchase/experimental/*` continuam funcionando, com aviso de depreciação no editor, até a 1.0.'] }
    ],
    migration: {
      text: 'Troque o caminho do import. O hook é o mesmo.',
      blocks: [
        { label: 'Antes', language: 'tsx', code: "import { useTabs } from 'enchase/experimental/tabs'" },
        { label: 'Depois', language: 'tsx', code: "import { useTabs } from 'enchase/headless/tabs'" }
      ]
    }
  }
]

export const currentVersion = releases[0]?.version ?? ''

export const oldestVersion = releases[releases.length - 1]?.version ?? ''
