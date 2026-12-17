import type { ReleasesTexts } from '../types.ts'

export const releaseTexts: ReleasesTexts = {
  '0.40.0': {
    title: 'Caixas e chaves que as ferramentas de teste clicam',
    summary: 'O input nativo do `Checkbox`, do `Switch` e do `RadioGroup` agora cobre o desenho, e o `click()` e o `check()` do Playwright funcionam neles. Em desenvolvimento, os providers avisam quando o CSS da biblioteca não está carregado.',
    groups: {
      novo: [
        'Em desenvolvimento, o `ColorModeProvider` e o `UIProvider` mostram um único aviso `[enchase]` quando o CSS da biblioteca não está carregado, dizendo o que importar. Ele sai do build de produção e fica quieto no jsdom e no happy-dom.'
      ],
      mudou: [
        'Um clique do Playwright na caixa, na trilha ou no anel (`[data-slot="checkbox-box"]`, `switch-track`, `radio-group-control`) agora é interceptado pelo input. Clique no input ou no rótulo, ou passe `force: true`.',
        'O tamanho do input vem dos ganchos do desenho, então um CSS que muda o tamanho da caixa, da trilha ou do anel deve mudar o gancho.'
      ],
      corrigido: [
        'O `click()`, o `check()` e o `setChecked()` do Playwright, e o `userEvent.click` do modo navegador do Vitest, alcançam o `Checkbox`, o `Switch`, o `RadioGroup`, o `CheckboxGroup` e a seleção de linhas da `Table`. Nada do que é desenhado muda.'
      ]
    },
    migration: {
      text: 'Nada a mudar, a não ser que um teste de navegador clique no desenho de um desses controles, ou que o seu CSS mude o tamanho dele sem o gancho.',
      blocks: [
        { label: 'Alcançar o controle pelo papel', code: "await page.getByRole('checkbox', { name: 'Aceito os termos' }).check()\nawait page.getByRole('switch', { name: 'Notificações' }).setChecked(true)" },
        { label: 'Mudar o tamanho da caixa pelo gancho', code: ".terms {\n  --enchase-checkbox-box-size: 1.25rem;\n}" }
      ]
    }
  },
  '0.39.0': {
    title: 'O estado de cada envio no campo de arquivos',
    summary: 'O `FileUpload` experimental mostra como vai cada arquivo: na fila, enviando com uma barra de progresso, enviado, ou com falha e um botão para tentar de novo. O envio continua sendo do app. As recusas agora também aparecem na tela.',
    groups: {
      novo: [
        '`itemState` no `FileUpload`: uma função que devolve `{ status, progress?, message? }` para cada arquivo, com `status` `queued`, `uploading`, `done` ou `error`. O item mostra o estado numa segunda linha e ganha `data-state`.',
        '`onRetry` no `FileUpload`: um item com erro ganha o botão "Tentar de novo", e ao apertá-lo o foco vai para o botão de remover do mesmo item.',
        'O campo anuncia quando um arquivo é enviado ou falha, numa frase só para os arquivos que mudam juntos. A fila e o progresso nunca são anunciados.',
        'Uma story nova, `UploadingToABucket`, com o padrão do envio direto para um bucket.'
      ],
      mudou: [
        'As recusas do `FileUpload` agora também aparecem na tela, numa lista abaixo da área de soltar que descreve o input. Até a 0.38.0 elas eram só anunciadas.'
      ]
    },
    migration: {
      text: 'Nada a mudar se você não usa o `FileUpload`. Para mostrar o estado de cada envio, passe `itemState`. Se o seu app já lista as recusas, fique com uma das duas listas.',
      blocks: [
        { label: 'O estado de cada arquivo', code: "<FileUpload\n  label=\"Anexos\"\n  multiple\n  value={files}\n  onValueChange={setFiles}\n  itemState={(file) => states.get(file)}\n  onRetry={(file) => send(file)}\n/>" },
        { label: 'Manter a sua própria lista de recusas', code: "[data-slot='file-upload-rejections'] {\n  display: none;\n}" }
      ]
    }
  },
  '0.38.0': {
    title: 'O menu lateral inteiro dentro da navegação',
    summary: 'O `Sidebar` permanente passa a ser ele mesmo o landmark de navegação, com o cabeçalho e o rodapé dentro. O `VisuallyHidden` pode ser um `div`, e a documentação diz como pôr um ícone no botão e como testar um `Switch`.',
    groups: {
      novo: [
        '`as` no `VisuallyHidden`: `span`, o padrão, ou `div`. Use `div` para esconder conteúdo em bloco, como uma tabela ou uma lista, que um `span` não pode conter.',
        'Documentação: o `Button` não tem prop de ícone, o ícone entra como filho. A variante `danger` dele é pintada com `--enchase-color-error`, e não existe token `danger`.',
        'Documentação: como agir sobre um `Switch`, um `Checkbox` ou um `RadioGroup` num teste. No Playwright, clique no texto do rótulo ou foque o controle e aperte Espaço, porque o input fica visualmente escondido.'
      ],
      mudou: [
        'A raiz do `Sidebar` permanente é um `<nav>`, e o `[data-slot="sidebar-nav"]` é um `<div>` dentro dela. O que aparece na tela é igual, pixel a pixel. A variante em gaveta não mudou.',
        'O `ref` do `Sidebar` e do `VisuallyHidden` passa a ser tipado como `Ref<HTMLElement>`. Um ref tipado para `div` ou para `span` continua compilando.'
      ],
      corrigido: [
        'O cabeçalho, o rodapé e o botão de recolher do `Sidebar` permanente ficavam fora de qualquer landmark, e o axe os apontava com a regra `region` em tela larga. Agora ficam dentro da navegação.'
      ]
    },
    migration: {
      text: 'Nada a mudar na maioria dos apps. Se o seu CSS alcança a lista do menu lateral pela tag, use só o `data-slot`. E uma tabela escondida agora pode ir num `VisuallyHidden` com `as="div"`.',
      blocks: [
        { label: 'Seletor que vale nas duas variantes', code: "[data-slot='sidebar-nav'] {\n  padding-block: 1rem;\n}" },
        { label: 'Uma tabela escondida da vista', code: '<VisuallyHidden as="div">\n  <table>\n    <caption>Visitas por mês</caption>\n    <tbody>\n      <tr>\n        <th scope="row">Janeiro</th>\n        <td>1.204</td>\n      </tr>\n    </tbody>\n  </table>\n</VisuallyHidden>' }
      ]
    }
  },
  '0.37.0': {
    title: 'O nome da opção inclui a descrição',
    summary: 'Uma opção do `Combobox` com `description` passa a ter como nome o rótulo seguido da descrição. A documentação ganhou endereço próprio, e o pacote passa a ser construído com o Vite 8.4, com a ordem do CSS fixada.',
    groups: {
      mudou: [
        'Uma opção do `Combobox` com `description` é nomeada pelo conteúdo: o rótulo seguido da descrição. Na 0.36.0 o nome era só o rótulo. O que aparece na tela é igual, e o campo continua mostrando só o rótulo depois da escolha.',
        'A opção deixa de ter `aria-labelledby` e `aria-describedby`. Opção sem `description` continua nomeada pelo rótulo.',
        'A documentação fica em enchase-docs.othiagosilva.com.br, e os links do pacote apontam para lá. O endereço antigo redireciona para a mesma página.',
        'A ordem das regras do `styles.css` passa a vir de uma lista no repositório, e não da ordem em que o empacotador lê os módulos. A ordem é a mesma da 0.36.0.'
      ]
    },
    migration: {
      text: 'Nada a mudar no app. Só muda para um teste que encontra pelo nome uma opção com descrição: use o rótulo e a descrição juntos.',
      blocks: [{ label: 'Teste que busca uma opção com descrição', code: "screen.getByRole('option', { name: 'Pro Para equipes pequenas' })" }]
    }
  },
  '0.36.0': {
    title: 'Opções com descrição e grupo',
    summary: 'As opções do `Combobox` ganham uma segunda linha de descrição e um título de grupo. E o que abre dentro de um `Modal` ou de um `Drawer` com `container` passa a aparecer no lugar certo. Este site ganhou uma busca, feita com as duas novidades.',
    groups: {
      novo: [
        '`description` nas opções do `Combobox`: uma segunda linha embaixo do rótulo. O leitor de tela diz o rótulo e depois a descrição, e o campo continua mostrando só o rótulo depois da escolha.',
        '`group` nas opções do `Combobox`: as opções do mesmo grupo aparecem juntas sob um título, e as setas nunca param no título. Um grupo sem opção depois do filtro não é desenhado.',
        'As duas funcionam com `multiple`. O filtro padrão continua olhando só o rótulo: passe um `filter` seu para buscar também na descrição.',
        'Site: uma busca no topo de todas as páginas, também com Ctrl K, que encontra as páginas do site, as versões e a documentação de cada componente.'
      ],
      mudou: [
        'O painel do `Modal` e o do `Drawer` deixam de ter `transform` em repouso. Animação, cantos, rolagem e foco continuam iguais. Um elemento com `position: fixed` dentro deles passa a se posicionar pela janela, e não pelo painel.'
      ],
      corrigido: [
        'Com `container` dentro de um `Modal` ou de um `Drawer`, a lista do `Combobox`, o `Popover`, o `Menu`, os calendários e o `Tooltip` abrem no lugar certo e não são cortados pelo painel.',
        'Uma lista do `Combobox` ou um `Popover` largo, perto da borda direita da janela, não fica mais espremido.'
      ]
    },
    migration: {
      text: 'Nada a mudar na maioria dos apps. Se você tinha um elemento fixo seu dentro de um `Modal` ou de um `Drawer` que dependia do painel para se posicionar ou para ser cortado, troque para `position: absolute` dentro de um pai posicionado.',
      blocks: [
        { label: 'Opções com descrição e grupo', code: "const opcoes = [\n  { value: 'table', label: 'Table', description: 'Componentes', group: 'Documentação' },\n  { value: 'forms', label: 'Formulários com validação', group: 'Site' },\n  { value: 'theme', label: 'Construtor de tema', group: 'Site' }\n]\n\n<Combobox label=\"Buscar\" options={opcoes} onValueChange={abrir} />" },
        { label: 'Lista dentro de um diálogo', code: "const corpo = useRef<HTMLDivElement>(null)\n\n<Modal open={aberto} onClose={fechar} title=\"Buscar\">\n  <div ref={corpo}>\n    <Combobox label=\"Buscar\" options={opcoes} container={() => corpo.current} />\n  </div>\n</Modal>" }
      ]
    }
  },
  '0.35.0': {
    title: 'Um arquivo por idioma',
    summary: 'Os textos dos complementos experimentais passam a vir do mesmo objeto de idioma do `UIProvider`, então um idioma novo é um arquivo só. Um item de menu ganha `exact`, para ser a página atual só na própria rota. E este site agora também fala inglês.',
    groups: {
      novo: [
        '`exact` nos itens de `Sidebar`, `Navbar` e `Layout`: o item só é marcado como página atual na própria rota, e não nas rotas dentro dela. É o que uma home fora de `/`, como `/en`, precisa.',
        'Seção `experimental` no objeto de idioma: guarda os textos de `Board`, `CodeBlock`, `DateRangePicker`, `FileUpload`, `Stepper` e `useTableColumnResize`. O `ptBR` e o `en` da biblioteca já vêm com ela preenchida.',
        'Para levar um idioma a esses complementos, escreva a seção no seu objeto, inteira ou em parte: o que faltar fica em inglês, e a prop `labels` de cada um continua vencendo.',
        'Os seis complementos ficaram mais leves, porque só o inglês continua dentro deles.',
        'Site: todas as páginas em português e em inglês, com o idioma no endereço, como em `/tema` e `/en/theme`, e duas páginas novas, o construtor de tema e o guia de formulários.'
      ],
      mudou: [
        'Um objeto de idioma escrito à mão com `locale` igual a `pt-BR` e sem a seção `experimental` recebia português nesses seis complementos e agora recebe inglês. Quem passa o `ptBR` da biblioteca não nota diferença.',
        'O arquivo do `ptBR` cresce cerca de 0,9 kB com gzip, por levar os textos dos complementos.'
      ]
    },
    migration: {
      text: 'Nada a mudar se você usa o `ptBR` ou o `en` da biblioteca. Se o seu app escreve o próprio objeto de idioma em português, inclua nele a seção `experimental` do `ptBR`. Num menu cuja home não é `/`, marque o item da home com `exact`.',
      blocks: [
        { label: 'Idioma escrito à mão', code: "import { ptBR } from 'enchase/locales'\n\nimport type { Locale } from 'enchase/locales'\n\nconst idioma: Locale = {\n  locale: 'pt-BR',\n  dir: 'ltr',\n  messages: meusTextos,\n  experimental: ptBR.experimental\n}" },
        { label: 'Home fora da raiz', code: "const secoes = [\n  {\n    id: 'site',\n    items: [\n      { id: 'home', label: 'Home', href: '/en', exact: true },\n      { id: 'theme', label: 'Theme', href: '/en/theme' }\n    ]\n  }\n]\n\n<Navbar logo=\"Atlas\" sections={secoes} />" }
      ]
    }
  },
  '0.34.0': {
    title: 'Tabelas com milhares de linhas',
    summary: 'Chega o `useTableVirtualRows`, um hook experimental que faz a `Table` desenhar só as linhas que estão à vista, e a `Table` ganha três props para quem mostra uma parte de uma lista maior, como uma página que vem do servidor. Nada do que já existia mudou.',
    groups: {
      novo: [
        '`useTableVirtualRows`, em `enchase/experimental/table-virtual-rows`: com dez mil linhas, a tabela desenha só as que estão à vista, e a rolagem se comporta como se todas estivessem lá. Fora da `Table`, o hook só pesa para quem o importa.',
        'O hook funciona sem configuração com a tabela rolando, com a página rolando ou com um contêiner pai rolando. As linhas podem ter alturas diferentes e abrir um detalhe, e o que está à vista não pula enquanto as linhas de cima são medidas.',
        '`scrollToIndex` leva a uma linha pelo índice, alinhada ao começo, ao centro ou ao fim.',
        '`Table`: `rowCount` e `rowOffset` dizem ao leitor de tela o tamanho da lista inteira e a posição de cada linha, e mantêm as listras nas mesmas linhas de uma página para a outra.',
        '`Table`: `allRowKeys` faz a caixa do cabeçalho selecionar a lista inteira, e não só as linhas da página.',
        'Página de Exemplos: uma tela nova, a lista longa, com dez mil registros, e a tela de pedidos seleciona os pedidos de todas as páginas.'
      ]
    },
    migration: {
      text: 'Nada a mudar. Ao ligar o hook, a tabela passa a usar o layout fixo: as colunas sem `width` dividem o espaço por igual, então defina a largura das colunas estreitas. A busca do navegador, a impressão e o leitor de tela em modo de leitura só alcançam as linhas desenhadas: quando isso pesar, prefira a paginação. O hook é experimental: a API dele pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        { label: 'Lista longa', code: "import { Table } from 'enchase'\nimport { useTableVirtualRows } from 'enchase/experimental/table-virtual-rows'\n\nconst virtual = useTableVirtualRows({\n  rows: registros,\n  getRowKey: (registro) => registro.id,\n  style: { maxBlockSize: 480 }\n})\n\n<Table caption=\"Registros\" columns={colunas} stickyHeader {...virtual.tableProps} />" },
        { label: 'Página que vem do servidor', code: '<Table\n  caption="Pedidos"\n  columns={colunas}\n  rows={pagina.pedidos}\n  rowCount={pagina.total}\n  rowOffset={(pagina.numero - 1) * pagina.tamanho}\n  allRowKeys={todosOsIds}\n  selectedKeys={selecionados}\n  onSelectedKeysChange={setSelecionados}\n/>' }
      ]
    }
  },
  '0.33.0': {
    title: 'Árvore e colunas redimensionáveis',
    summary: 'Chegam a `Tree`, uma árvore de itens que abrem e fecham, e o `useTableColumnResize`, um hook para redimensionar as colunas da `Table`, os dois experimentais. As colunas da `Table` ganham um espaço no cabeçalho, e o `Stepper` troca o destaque de uma etapa clicável. Nada do que é estável mudou.',
    groups: {
      novo: [
        '`Tree`, em `enchase/experimental/tree`: itens que abrem e fecham, seleção única ou múltipla, e `cascade` para marcar um grupo inteiro, como numa lista de permissões. Um item `disabled` desabilita o ramo todo, que ainda abre para leitura.',
        'Na `Tree`, o teclado completo: setas, Home e End, `*` para abrir os irmãos e busca digitando o começo do nome. É um ponto só da tecla Tab.',
        '`useTableColumnResize`, em `enchase/experimental/table-column-resize`: devolve as colunas com uma alça de redimensionar. Dá para arrastar, usar as setas ou, sem arrastar, clicar na alça e depois onde a coluna deve terminar.',
        'No primeiro redimensionamento as outras colunas ficam com a largura que têm, e só a da alça muda. Fora da `Table`, o hook só pesa para quem o importa.',
        'Colunas da `Table`: `headerExtra`, um espaço no cabeçalho para um botão de filtro ou de menu, sem entrar no nome da coluna que o leitor de tela lê.',
        'Página de Exemplos: a tela de pedidos redimensiona as colunas, e a de configurações tem uma aba de permissões em árvore.'
      ],
      mudou: ['`Stepper` (experimental): numa etapa clicável, sai a placa que cobria a etapa inteira. Agora o marcador ganha um realce e o rótulo ganha sublinhado. O anel de foco passa a ser desenhado por dentro da etapa. Em repouso nada muda.']
    },
    migration: {
      text: 'Nada a mudar no que é estável. Se você estiliza o hover de uma etapa do `Stepper` pela camada do botão, passe a estilizar o marcador e o rótulo. A `Tree` e o hook são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        { label: 'Redimensionar colunas', code: "import { Table } from 'enchase'\nimport { useTableColumnResize } from 'enchase/experimental/table-column-resize'\n\nconst resize = useTableColumnResize({ columns: colunas })\n\n<Table {...resize.tableProps} columns={resize.columns} rows={pedidos} />" },
        { label: 'Árvore de permissões', code: "import { Tree } from 'enchase/experimental/tree'\n\n<Tree\n  ariaLabel=\"Permissões\"\n  items={permissoes}\n  selectionMode=\"multiple\"\n  cascade\n  selectedValues={concedidas}\n  onSelectedValuesChange={setConcedidas}\n/>" }
      ]
    }
  },
  '0.32.0': {
    title: 'Colunas fixas e linhas que abrem na tabela',
    summary: 'A `Table` ganha colunas fixas e linhas que abrem um detalhe, e chegam dois componentes experimentais: a `Timeline`, uma lista de acontecimentos em ordem, e o `CodeBlock`, um bloco de código com botão de copiar. Nada do que já existia mudou.',
    groups: {
      novo: [
        'Colunas fixas na `Table`: `sticky` com `start` ou `end` na coluna a mantém à vista enquanto as outras rolam para o lado. A divisória só aparece quando há conteúdo rolado por baixo.',
        'Linhas que abrem na `Table`: `renderExpandedRow` desenha o detalhe numa linha logo abaixo, com a largura da parte visível da tabela. `expandedKeys` controla quais estão abertas e `isRowExpandable` tira o botão de uma linha.',
        'A coluna fixa pega sozinha a cor de onde a tabela está: página, `Card`, `Modal`, `Drawer` ou `Popover`. Em outra superfície, defina `--enchase-table-cell-background-sticky`.',
        '`Timeline`, em `enchase/experimental/timeline`: título, tempo, descrição, ícone e tom por item, empilhada ou com o tempo numa coluna própria.',
        '`CodeBlock`, em `enchase/experimental/code-block`: barra com rótulo e linguagem, botão de copiar, números de linha e quebra de linha. Não traz realçador: você passa o código já colorido em `children`.',
        'Página de Exemplos: a tela de pedidos usa a coluna fixa, a linha que abre e a `Timeline` no histórico do pedido.'
      ]
    },
    migration: {
      text: 'Nada a mudar no que você já usa: os dois recursos da `Table` só ligam quando você pede. A `Timeline` e o `CodeBlock` são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        { label: 'Coluna fixa e linha que abre', code: "const colunas: TableColumn<Pedido>[] = [\n  { key: 'id', header: 'Pedido', rowHeader: true, sticky: 'start' },\n  { key: 'cliente', header: 'Cliente' },\n  { key: 'total', header: 'Total', align: 'end' }\n]\n\n<Table\n  ariaLabel=\"Pedidos\"\n  columns={colunas}\n  rows={pedidos}\n  getRowKey={(pedido) => pedido.id}\n  renderExpandedRow={(pedido) => <Historico pedido={pedido} />}\n/>" },
        { label: 'Linha do tempo', code: "import { Timeline } from 'enchase/experimental/timeline'\n\nconst itens = [\n  { value: 'criado', title: 'Pedido criado', time: '27 de novembro' },\n  { value: 'pago', title: 'Pagamento aprovado', time: '27 de novembro', tone: 'success' as const, current: true }\n]\n\n<Timeline ariaLabel=\"Histórico do pedido\" items={itens} />" }
      ]
    }
  },
  '0.31.0': {
    title: 'Envio de arquivos e passo a passo',
    summary: 'Mais dois componentes experimentais: o `FileUpload`, um campo para escolher arquivos com arrastar e soltar, e o `Stepper`, o indicador de um processo em etapas. Nada do que já existia mudou.',
    groups: {
      novo: [
        '`FileUpload`, em `enchase/experimental/file-upload`: área de soltar sobre o campo de arquivo nativo, limites de tipo, tamanho e quantidade, e a lista dos arquivos com botão de remover. Ele escolhe os arquivos; o envio é do seu app.',
        '`Stepper`, em `enchase/experimental/stepper`: etapas concluídas, atual, a fazer e com erro, na horizontal ou na vertical. Com `onValueChange`, as etapas concluídas viram botões para voltar.',
        'No `Stepper`, quando as etapas não cabem, ficam os marcadores, o rótulo da etapa atual e uma linha como "Etapa 2 de 4", sem rolagem lateral.',
        'Página de Exemplos: uma quinta tela, o cadastro em etapas, usa os dois componentes.'
      ]
    },
    migration: {
      text: 'Nada a mudar no que você já usa. Os dois componentes são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        { label: 'Envio de arquivos', code: "import { FileUpload } from 'enchase/experimental/file-upload'\n\n<FileUpload\n  label=\"Documentos\"\n  name=\"documentos\"\n  accept=\".pdf,.png,.jpg\"\n  maxSize={2_000_000}\n  multiple\n/>" },
        { label: 'Passo a passo', code: "import { Stepper } from 'enchase/experimental/stepper'\n\nconst etapas = [\n  { value: 'empresa', label: 'Empresa' },\n  { value: 'documentos', label: 'Documentos' },\n  { value: 'revisao', label: 'Revisão' }\n]\n\n<Stepper ariaLabel=\"Etapas do cadastro\" steps={etapas} value={etapa} onValueChange={setEtapa} />" }
      ]
    }
  },
  '0.30.0': {
    title: 'Período de datas e estado vazio',
    summary: 'Dois componentes novos, ainda experimentais: o `DateRangePicker`, um campo de período com um calendário só, e o `EmptyState`, o bloco para quando não há nada a mostrar. A `Table` ganha uma largura mínima e os tipos de valor das props passam a ser exportados. Nada do que já existia precisa mudar.',
    groups: {
      novo: [
        '`DateRangePicker`, em `enchase/experimental/date-range-picker`: dois campos de data e um calendário, com a faixa do período, prévia ao passar o ponteiro, digitação nos dois campos e os mesmos limites do `DatePicker` (`min`, `max`, dias desabilitados).',
        '`EmptyState`, em `enchase/experimental/empty-state`: título, descrição, ícone e ações, em três tamanhos, centralizado ou alinhado ao início.',
        '`--enchase-table-element-min-width` na `Table`: com ele a tabela rola de lado em vez de espremer as colunas.',
        '36 tipos de valor exportados de `enchase`, como `BadgeVariant`, `ButtonVariant`, `ModalSize`, `TabsItem` e `TableRowKey`.',
        'Página de Exemplos neste site: quatro telas prontas para copiar, nos cinco estilos.'
      ],
      mudou: ['`Table`: o rótulo de um cabeçalho ordenável não quebra mais no meio da palavra. Quebra só entre palavras, e uma palavra maior que a caixa faz a tabela rolar.'],
      corrigido: ['`Table`: um `VisuallyHidden` dentro de uma tabela mais larga que o contêiner não cria mais rolagem lateral na página.']
    },
    migration: {
      text: 'Nada a mudar no que você já usa. Os dois componentes novos são experimentais: a API deles pode mudar numa versão minor, e as notas avisam.',
      blocks: [
        { label: 'Filtro de período', code: "import { DateRangePicker } from 'enchase/experimental/date-range-picker'\n\nconst [periodo, setPeriodo] = useState({ start: null, end: null })\n\n<DateRangePicker label=\"Período\" value={periodo} onValueChange={setPeriodo} />" },
        { label: 'Estado vazio', code: "import { EmptyState } from 'enchase/experimental/empty-state'\nimport { Button } from 'enchase'\n\n<EmptyState\n  title=\"Nenhum pedido com esses filtros\"\n  description=\"Mude a busca ou a situação para ver outros pedidos.\"\n  actions={<Button variant=\"outline\">Limpar filtros</Button>}\n/>" }
      ]
    }
  },
  '0.29.0': {
    title: 'Um nome só para cada estado',
    summary: 'O fim da arrumação antes da 1.0: sete ganchos de CSS mudam de nome para o estado de erro e a opção escolhida terem uma palavra só, o `Container` deixa de aceitar `2xl` como sinônimo de `xxl`, e a lista das `Tabs` esconde a barra de rolagem. Só muda algo para quem usa esses ganchos ou esse valor.',
    groups: {
      mudou: [
        'Estado de erro: os ganchos de `Checkbox`, `CheckboxGroup` e `RadioGroup` que terminavam em `-invalid` agora terminam em `-error`, como os dos campos.',
        'Opção escolhida: os três ganchos de `--enchase-select-option-*` que terminavam em `-checked` agora terminam em `-selected`, como os do `Combobox`.',
        '`Container`: `maxWidth` não aceita mais `2xl`. Use `xxl`, que dá a mesma largura. A regra é uma só: breakpoint se escreve `xxl`, e tamanho de escala (fonte, espaço, raio) se escreve `2xl`.'
      ],
      corrigido: [
        '`Tabs`: quando as abas não cabem, a lista rola sem barra à mostra. No Windows com mouse a barra deixava a lista 10 px mais alta que as abas.',
        '`Tabs`: a aba clicada vem inteira para a vista, com espaço para a próxima aparecer, como já acontecia pelo teclado.'
      ]
    },
    migration: {
      text: 'Só muda quem define um dos sete ganchos no próprio CSS ou escreve `maxWidth="2xl"`. Um gancho com o nome antigo é ignorado sem erro, então procure por `-invalid` e por `select-option` com `-checked` no seu CSS. Os valores padrão são os mesmos.',
      blocks: [
        { label: 'Antes', code: ':root {\n  --enchase-checkbox-box-border-color-invalid: crimson;\n  --enchase-checkbox-group-legend-color-invalid: crimson;\n  --enchase-radio-group-control-border-color-invalid: crimson;\n  --enchase-radio-group-legend-color-invalid: crimson;\n  --enchase-select-option-background-checked: lavender;\n  --enchase-select-option-color-checked: indigo;\n  --enchase-select-option-font-weight-checked: 600;\n}' },
        { label: 'Depois', code: ':root {\n  --enchase-checkbox-box-border-color-error: crimson;\n  --enchase-checkbox-group-legend-color-error: crimson;\n  --enchase-radio-group-control-border-color-error: crimson;\n  --enchase-radio-group-legend-color-error: crimson;\n  --enchase-select-option-background-selected: lavender;\n  --enchase-select-option-color-selected: indigo;\n  --enchase-select-option-font-weight-selected: 600;\n}' }
      ]
    }
  },
  '0.28.0': {
    title: 'Nomes de props alinhados e Button com loading',
    summary: 'Uma arrumação antes da 1.0: quatro props mudam de nome para a biblioteca usar um nome só para cada coisa, os campos e o `SegmentedControl` passam a caber em espaço estreito, e chegam o `loading` do `Button`, o foco inicial dos diálogos e as ações fixas da barra. Esta versão quebra: é preciso trocar os nomes.',
    groups: {
      mudou: [
        '`Modal` e `ConfirmModal`: `isOpen` agora é `open`, como no `Drawer`, no `Menu` e no `Popover`.',
        '`Tooltip`: `position` agora é `placement`, como no `Menu` e no `Popover`. Na bolha, o atributo `data-position` virou `data-placement`.',
        '`Menu` e `Popover`: `label` agora é `ariaLabel`, como no `Drawer`, no `Modal` e nas `Tabs`. O `label` de cada item do `Menu` continua.',
        'Campos (`Input`, `Textarea`, `NumberInput`, `Select`, `Combobox` e `DatePicker`): a largura mínima de 200 px não passa mais da largura do contêiner. Com espaço, o campo mede o mesmo de antes.',
        '`SegmentedControl`: não quebra mais um rótulo no meio da palavra. Quando as opções não cabem, ele rola de lado, sem barra à mostra, e a opção escolhida vem inteira para a vista.',
        '`Board` (experimental): com `sortable={false}`, o menu "Mover para" não lista mais a coluna em que o cartão já está, e os nomes do menu vêm do `label` da coluna.'
      ],
      novo: [
        '`loading` e `loadingText` no `Button`: mostra um spinner, bloqueia o clique e o envio do formulário, e mantém a largura do botão.',
        '`initialFocus` em `Modal`, `ConfirmModal` e `Drawer`: escolhe o elemento que recebe o foco ao abrir. O atributo `data-autofocus` continua valendo.',
        '`persistentActions` em `Navbar` e `Layout`: ações que ficam na barra em qualquer largura de tela.',
        '`required` no `CheckboxGroup` (ao menos uma opção marcada) e o tamanho `xs` no `Avatar`.',
        '`Board` (experimental): `description` em cada coluna e `renderEmpty` para o conteúdo da coluna vazia. Links e imagens dentro do cartão não iniciam mais o arrasto do navegador.'
      ]
    },
    migration: {
      text: 'Troque os quatro nomes; os valores e o comportamento das props são os mesmos. O TypeScript aponta o `open` do `Modal` e do `ConfirmModal` e o `ariaLabel` do `Menu`, que são obrigatórios; o `position` do `Tooltip` e o `label` do `Popover` são opcionais, então procure por eles. Se você seleciona a bolha do `Tooltip` por `data-position` em CSS ou em teste, troque por `data-placement`.',
      blocks: [
        { label: 'Antes', code: '<Modal isOpen={aberto} onClose={fechar} title="Editar" />\n<Tooltip text="Ajuda" position="bottom">...</Tooltip>\n<Menu label="Ações" items={itens}>...</Menu>\n<Popover label="Detalhes" content={conteudo}>...</Popover>' },
        { label: 'Depois', code: '<Modal open={aberto} onClose={fechar} title="Editar" />\n<Tooltip text="Ajuda" placement="bottom">...</Tooltip>\n<Menu ariaLabel="Ações" items={itens}>...</Menu>\n<Popover ariaLabel="Detalhes" content={conteudo}>...</Popover>' }
      ]
    }
  },
  '0.27.0': {
    title: 'Ações na barra do topo do Layout',
    summary: 'O `Layout` ganha a prop `actions`, para colocar um botão de login ou o avatar de quem entrou na barra do topo. Nada do que já existia mudou.',
    groups: {
      novo: [
        '`actions` no `Layout`: conteúdo extra na barra do topo, antes do botão de tema.',
        'Com `navigation="sidebar"` ele fica na barra em qualquer largura. Com `navigation="navbar"` vai para a barra em tela larga e para o fim do menu móvel em tela estreita.',
        'A página de Sugestões deste site já usa a prop: o login com GitHub fica na barra do topo.'
      ]
    },
    migration: {
      text: 'Nada a mudar no que você já usa. Sem a prop, o HTML e o CSS saem iguais aos da 0.26.0.',
      blocks: [
        { label: 'App.tsx', code: "import { ButtonLink, Layout } from 'enchase'\n\n<Layout\n  navigation=\"navbar\"\n  brand=\"Acme\"\n  navigationSections={secoes}\n  actions={<ButtonLink href=\"/entrar\" size=\"sm\">Entrar</ButtonLink>}\n>\n  {children}\n</Layout>" }
      ]
    }
  },
  '0.26.0': {
    title: 'Board, o quadro Kanban experimental',
    summary: 'Um componente novo, o `Board`: colunas com cartões que mudam de lugar por arrastar, pelo teclado ou por um menu. Ele chega como experimental, em `enchase/experimental/board`, e nada do que já existia mudou.',
    groups: {
      novo: [
        '`Board`, em `enchase/experimental/board`: você entrega as colunas e os cartões, e ele avisa cada movimento uma única vez, ao soltar.',
        'Três jeitos de mover: arrastar (o cartão inteiro no mouse, a alça no toque), teclado (espaço pega, setas movem, Esc cancela) e o menu "Mover para" de cada cartão.',
        '`sortable={false}` mantém a ordem de cada coluna com você, e `readOnly` mostra o quadro sem alça nem menu.',
        'Os anúncios para leitor de tela saem em português ou em inglês conforme o idioma do `UIProvider`, e a prop `labels` aceita outras línguas.'
      ]
    },
    migration: {
      text: 'Nada a mudar no que você já usa. Por ser experimental, o `Board` pode mudar entre versões menores, e cada mudança sai nas notas.',
      blocks: [
        { label: 'Quadro.tsx', code: "import { Board } from 'enchase/experimental/board'\n\n<Board\n  columns={colunas}\n  items={cartoes}\n  getItemLabel={(cartao) => cartao.titulo}\n  renderCard={(cartao) => <span>{cartao.titulo}</span>}\n  onMove={({ item, to }) => salvar(item.id, to.columnId, to.index)}\n/>" }
      ]
    }
  },
  '0.25.1': {
    title: 'A cor da marca no estilo workbench',
    summary: 'Uma correção no estilo `workbench`: com uma cor de marca, o contêiner primário passa a acompanhar a marca. Sem cor de marca, nada muda.',
    groups: {
      corrigido: ['No `workbench` com `brand`, o contêiner primário ficava no azul do estilo. Badge primário, botão secundário, item atual da navegação e linhas selecionadas agora saem na cor da marca.']
    },
    migration: {
      text: 'Só muda quem usa `workbench` com `brand`. Para manter o par azul de antes, passe as duas cores ao tema.',
      blocks: [
        { label: 'main.tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { workbench } from 'enchase/styles/workbench'\n\nconst theme = {\n  style: workbench,\n  brand: '#BE123C',\n  light: { colors: { primaryContainer: '#E6F4FF', onPrimaryContainer: '#0958D9' } },\n  dark: { colors: { primaryContainer: '#15325B', onPrimaryContainer: '#8DC5F8' } }\n}\n\n<ColorModeProvider theme={theme}>\n  <App />\n</ColorModeProvider>" }
      ]
    }
  },
  '0.25.0': {
    title: 'Material 2, o quinto estilo',
    summary: 'O estilo novo `material2` deixa o kit com a cara do tema padrão do Material UI: cantos de 4 px, botões em maiúsculas com elevação e campos com rótulo flutuante. É opcional: quem não importa o estilo continua com o visual que tem.',
    groups: {
      novo: [
        'Estilo `material2`, em `enchase/styles/material2`: próximo do tema padrão do Material UI v5, no claro e no escuro, com o contraste que a biblioteca exige.',
        'Com uma cor de marca, o contêiner primário do `material2` acompanha a marca.',
        'Dez ganchos novos, todos com o valor de antes como padrão: caixa e largura mínima do botão, caixa e espaçamento das abas, tamanho dos itens da paginação, fundo e sombra do acordeão, sombra da barra de navegação e trilho do switch desabilitado.'
      ],
      mudou: ['Um `ButtonLink` dentro de um elemento com `text-transform` não herda mais a caixa desse elemento. O `Button` não muda.']
    },
    migration: {
      text: 'Para usar o estilo novo, passe `material2` ao tema. Ele não embute a Roboto: carregue a fonte no app e passe em `fonts`. Se um `ButtonLink` seu dependia do `text-transform` do elemento em volta, defina `--enchase-button-text-transform` nesse elemento.',
      blocks: [
        { label: 'main.tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { material2 } from 'enchase/styles/material2'\n\n<ColorModeProvider theme={{ style: material2 }}>\n  <App />\n</ColorModeProvider>" }
      ]
    }
  },
  '0.24.0': {
    title: 'Lapidado, o novo visual padrão',
    summary: 'Quem não escolhe um estilo passa a receber o Lapidado: superfícies neutras, bordas precisas e a cor da marca só onde há ação, seleção ou foco. O visual anterior continua disponível, igual ao que era, como o estilo `material3`.',
    groups: {
      novo: [
        'Estilo `material3`, em `enchase/styles/material3`: o visual padrão da 0.23, com o mesmo tema de antes.',
        'Um gancho seu declarado em `:root` vence o estilo padrão em qualquer ordem de CSS, também com a densidade compacta.',
        'Ganchos novos: `--enchase-table-header-background-sticky` e `--enchase-input-outline-padding-inline`.'
      ],
      mudou: [
        'Sem `style`, o visual é o Lapidado, não mais o Material 3: cantos de 10 px nos controles e 16 px nos cards, borda de 1 px com sombra curta e controles um pouco mais baixos.',
        'O rótulo dos campos fica em cima por padrão (`stacked`). No `material3` ele continua flutuante.'
      ],
      corrigido: [
        'Texto longo sem espaços na ajuda e no erro dos campos quebra a linha em vez de alargar a página.',
        'O rótulo ao lado do campo fica centralizado com ele quando quebra em duas linhas.',
        'No estilo shadcn, o cabeçalho fixo da `Table` deixa de mostrar as linhas que rolam por trás.'
      ]
    },
    migration: {
      text: 'Para manter o visual da 0.23, passe o estilo `material3` ao tema. É a única mudança.',
      blocks: [
        { label: 'main.tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { material3 } from 'enchase/styles/material3'\n\n<ColorModeProvider theme={{ style: material3 }}>\n  <App />\n</ColorModeProvider>" }
      ]
    }
  },
  '0.23.0': {
    title: 'A sua classe vence o CSS da biblioteca',
    summary: 'O CSS da Enchase passa a ocupar uma faixa fixa da cascata. Uma classe sua vence as regras da biblioteca em qualquer ordem de carregamento, sem camada de cascata e sem `!important`. Vale para CSS puro, CSS Modules e styled-components.',
    groups: {
      novo: [
        'Uma classe sua vence a regra de repouso da biblioteca, venha antes ou depois do CSS dela.',
        'Uma classe que nomeia um estado, como `.salvar:hover` ou `.salvar:disabled`, vence a regra da biblioteca para aquele estado.',
        'Guia novo, `STYLING.md`, que diz o que vence o quê.'
      ],
      mudou: [
        'Um seletor só de elemento, como `button` ou `h1`, perde para todas as regras da biblioteca. Antes ele podia vencer algumas.',
        'Uma regra sua em estado de elemento, como `a:hover`, não altera mais o hover do `Link` nem o anel de foco dos links de navegação.',
        'O `styles.css` cresce 4,5% em gzip (de 27,3 para 28,6 kB). Nenhuma API foi removida.'
      ]
    },
    migration: {
      text: 'Se você mudava um componente com um seletor de elemento, troque por uma classe.',
      blocks: [
        { label: 'Antes', code: 'button {\n  border-radius: 0;\n}' },
        { label: 'Depois', code: '.salvar {\n  border-radius: 0;\n}' }
      ]
    }
  },
  '0.22.0': {
    title: 'CSS por componente',
    summary: 'Agora dá para importar só o CSS dos componentes que você usa, e o item do `Breadcrumbs` passa a ser nomeado como nos outros componentes de lista.',
    groups: {
      novo: [
        '`enchase/css/<nome>.css` traz o CSS de um componente só. O mapa `enchase/css/index.json` diz de quais outros arquivos cada um precisa.',
        '`BreadcrumbItem` aceita `value`, como `TabsItem` e `AccordionItem`. O `id` continua valendo até a 1.0.',
        '`contrastChecks` passa a ser exportado de `enchase/theme`.'
      ]
    },
    migration: {
      text: 'Opcional. Use os arquivos por componente no lugar do `enchase/styles.css`, nunca os dois juntos.',
      blocks: [
        { label: 'main.tsx', code: "import 'enchase/theme.css'\nimport 'enchase/css/icon.css'\nimport 'enchase/css/button.css'" }
      ]
    }
  },
  '0.21.1': {
    title: 'Correção no estilo shadcn',
    summary: 'Uma correção visual, sem mudança na API.',
    groups: {
      corrigido: ['O rótulo do `SegmentedControl` agora segue o estilo shadcn.']
    }
  },
  '0.21.0': {
    title: 'ButtonLink só com ícone e ref em todo componente',
    summary: 'Quatro recursos pedidos no uso do dia a dia. Nada foi removido nem mudou de comportamento.',
    groups: {
      novo: [
        '`ButtonLink` aceita `iconOnly`, como o `Button`: um quadrado para um ícone só, nomeado por `aria-label`.',
        '`SegmentedControl` ganha um rótulo visível com a prop `label`.',
        'Todo componente que desenha um elemento aceita `ref`.',
        'No `Combobox`, a primeira opção que combina com o texto já fica ativa enquanto você digita.'
      ],
      corrigido: ['O `padding` do `Card` deixa de ser escrito inline: uma classe sua agora vence a prop.']
    }
  },
  '0.20.0': {
    title: 'Hooks headless em caminhos estáveis',
    summary: 'Os cinco hooks sem interface saem do caminho experimental, e o `enchase eject` passa a ser estável.',
    groups: {
      novo: [
        '`useTabs`, `useAccordion`, `usePagination`, `useSegmentedControl` e `useSlider` são exportados de `enchase/headless/<nome>`.',
        '`enchase eject` congela os comandos, as opções e o formato do `enchase.eject.json`.'
      ],
      mudou: ['Os caminhos `enchase/experimental/*` continuam funcionando, com aviso de depreciação no editor, até a 1.0.']
    },
    migration: {
      text: 'Troque o caminho do import. O hook é o mesmo.',
      blocks: [
        { label: 'Antes', code: "import { useTabs } from 'enchase/experimental/tabs'" },
        { label: 'Depois', code: "import { useTabs } from 'enchase/headless/tabs'" }
      ]
    }
  }
}
