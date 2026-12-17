<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/thiagopedro99/enchase/main/public/enchase-logo-branco.svg">
    <img src="https://raw.githubusercontent.com/thiagopedro99/enchase/main/public/enchase-logo.svg" alt="Enchase" width="360">
  </picture>
</p>

<p align="center"><a href="README.md">English</a> · <b>Português</b></p>

# Enchase

Componentes React acessíveis por contrato: tema com contraste validado, CSS primeiro, movimento próprio, SSR e RTL, e nenhuma dependência de runtime além do React.

> Versão `0.x`: a API ainda pode mudar entre versões menores.

[Documentação no Storybook](https://enchase-docs.othiagosilva.com.br/) · [Demonstração](https://enchase.othiagosilva.com.br/)

## O que a biblioteca garante (e o que não garante)

**Verificado por testes automatizados:**
- Todo componente passa no axe (vitest-axe) em jsdom, e os fluxos de foco, `inert`, scroll lock, Esc empilhado e restauração de foco rodam em Chromium, Firefox e WebKit reais.
- Os pares de cor da paleta padrão (claro e escuro) atingem 4,5:1 para texto e 3:1 para bordas de campos e anel de foco. O `createTheme` lança erro em valor de cor inválido, e `validateTheme` lista os pares abaixo do mínimo.
- Alvos interativos têm pelo menos 24 x 24 px, e os componentes respeitam `prefers-reduced-motion` (o deslocamento some, o fade continua).
- Renderização no servidor e hidratação sem erro em 6 variantes de ambiente (largura, tema salvo, sistema escuro e movimento reduzido), mais um app Next 15 mínimo (`npm run test:next`) importando os componentes num Server Component.
- O `className` de quem usa vence os estilos de repouso da biblioteca em qualquer ordem de carregamento, uma classe que nomeia o estado vence a regra daquele estado, e um seletor só de elemento de quem usa perde para qualquer regra da biblioteca (provado em navegador). O [STYLING.md](STYLING.md) diz o que vence o quê.
- A densidade `compact`, em Chromium, Firefox e WebKit reais: o tamanho de cada peça nos dois estilos, alvos de 24px ou mais (menos o polegar do `Slider`, que já era menor), o visual padrão idêntico sem o atributo, nada muda com o atributo fora do `<html>` e a precedência contra a variante em camada e contra o CSS do app. O compacto que um estilo declara em `density` tem o mesmo tratamento num estilo de teste: o tamanho das peças, nenhum alvo mais alto nem abaixo de 24px (menos o polegar do `Slider`) e a precedência dos ganchos dele.

**Não garantido:**
- Conformidade total com WCAG: a lib verifica o que os tokens e os testes cobrem, e não substitui auditoria nem teste com leitores de tela (nada foi testado com NVDA, JAWS ou VoiceOver).
- Firefox e WebKit rodam a mesma suíte de navegador do Chromium, um arquivo por vez. No Linux ficam pulados 19 testes no Firefox e 19 no WebKit, porque dependem de chamadas só do Chromium (emulação de toque, mouse cru, métricas de layout e transparência reduzida) ou de uma emulação que o navegador não tem (cores forçadas no WebKit, contraste aumentado no Firefox); a lista central com o motivo está em `src/tests-browser/support/browserSkips.ts`, e os testes que dependem de um recurso que o navegador não tem são pulados só onde ele falta. Os testes de toque rodam no WebKit com o perfil de um iPhone (toque nativo), o mais perto do Safari que dá para automatizar. Os três navegadores passam no CI em Linux (Ubuntu 24.04) e bloqueiam o workflow. A devolução do foco ao gatilho e a armadilha de Tab funcionam também no Safari, onde clicar num botão não o focaliza: a biblioteca guarda o gatilho a partir do último ponteiro ou tecla. Revisão manual em Safari de verdade e com leitores de tela continua necessária.
- Contraste de temas personalizados em `hsl()`, `oklch()` ou `oklab()`: esses formatos não são medidos, e o aviso diz quantos pares ficaram sem checar.
- Gestos com velocidade (arrastar para dispensar, inércia) e um estilo Material 2: ainda não existem.
- A densidade `compact` fora dos estilos embutidos: o bloco padrão é um conjunto de valores absolutos, escolhidos para o `enchase` e o `shadcn` (o `workbench` traz o compacto dele, com valores medidos para ele). Um estilo próprio, feito com `defineStyle`, recebe esse bloco e pode trocá-lo pelo compacto dele (`density`), mas os valores que ele declara são dele e a biblioteca não os confere contra o tamanho padrão do estilo: o que ele não declara fica com o bloco padrão, e num estilo cujo padrão já é mais denso que o do `enchase` algumas peças podem não compactar ou até crescer (o piso de 24px continua valendo).

## Instalação

```bash
npm install enchase
```

`react` e `react-dom` (versão 19) são peer dependencies. O pacote é ESM e traz os tipos.

### Navegadores suportados

A matriz completa, com React, Node e o que cada versão testa, está na seção [Support](README.md#support) do README em inglês; este trecho resume os navegadores.

Chrome e Edge 120, Firefox 129 e Safari 17.5 (iOS 17.5) ou mais novos. A lista está no campo `browserslist` do `package.json`, que também define o alvo do CSS publicado, e é a política de suporte da biblioteca. A única exigência dura é o `inert`, que isola a página atrás de um modal (Chrome 102, Safari 15.5 e Firefox 112). O resto degrada bem em um navegador mais antigo: sem `@starting-style` a animação de entrada some, sem `linear()` a mola cai na curva `ease` e sem `color-mix()` alguns fundos de estado (hover e desabilitado) não aparecem.

## Início rápido

### Next.js (App Router)

```tsx
import { ColorModeProvider, ColorModeScript, GlobalStyles, UIProvider } from 'enchase'
import 'enchase/styles.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <ColorModeScript />
      </head>
      <body>
        <ColorModeProvider>
          <GlobalStyles />
          <UIProvider>{children}</UIProvider>
        </ColorModeProvider>
      </body>
    </html>
  )
}
```

### Vite

```tsx
import { createRoot } from 'react-dom/client'
import { ColorModeProvider, GlobalStyles, ToastProvider, UIProvider } from 'enchase'
import { ptBR } from 'enchase/locales'
import 'enchase/styles.css'

createRoot(document.getElementById('root')!).render(
  <ColorModeProvider>
    <GlobalStyles />
    <UIProvider locale={ptBR}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </UIProvider>
  </ColorModeProvider>
)
```

A fonte padrão é Figtree: carregue-a no app (por exemplo com `@fontsource-variable/figtree`) ou troque a família pelo tema.

O `GlobalStyles` é opcional. Ele acrescenta uma folha pequena, em `@layer enchase-base`: um reset de `box-sizing`, margem e padding, a fonte, a cor e o fundo do tema no `<body>`, o tamanho e o peso dos títulos (o peso lê `--enchase-heading-font-weight`, que cai no peso `medium` do tema), barras de rolagem finas, o anel de foco (com a margem de rolagem que o mantém à vista), a cor da seleção e animações encurtadas sob `prefers-reduced-motion`. Deixe-o de fora se o app já tem a base dele: os componentes se estilizam sozinhos. Nesse caso, dê ao `<body>` as cores do tema (`background-color: var(--enchase-color-background)` e `color: var(--enchase-color-text-primary)`) e ponha `scrollbar-gutter: stable` no `<html>`, para a página não deslocar para o lado quando um modal trava a rolagem.

## Entradas do pacote

| Entrada | Conteúdo |
| --- | --- |
| `enchase` | Componentes, provedores, hooks e tipos. Marcada como `'use client'`. |
| `enchase/theme` | `createTheme`, `defineStyle`, `validateTheme`, `validateMotion`, `contrastChecks`, `contrastRatio`, `spring`, `timedSpring`, `themeCss` e os tokens (veja "O que `enchase/theme` exporta"), com os tipos. Sem React. |
| `enchase/styles/<nome>` | Um estilo visual por entrada: `enchase/styles/enchase` (o visual Lapidado, o padrão), `enchase/styles/material2`, `enchase/styles/material3`, `enchase/styles/shadcn` e `enchase/styles/workbench`. Só dados, sem React. Os dados do Lapidado já fazem parte do núcleo do pacote; os outros quatro só entram no bundle de quem os importa. |
| `enchase/locales` | `en` e `ptBR` (`{ locale, dir, messages, experimental? }`). Só dados. |
| `enchase/icons` | Os 20 ícones que os componentes usam por dentro, um componente por ícone. Funciona em Server Components. |
| `enchase/headless/<nome>` | Um hook sem markup por entrada (`tabs`, `pagination`, `segmented-control`, `accordion` e `slider`), com os tipos. Para Client Components, sem CSS e sem componente. |
| `enchase/experimental/<nome>` | O caminho antigo dos mesmos cinco hooks: um alias deprecado, removido na 1.0. Use `enchase/headless/<nome>`. |
| `enchase/experimental/board` | `Board`, novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/empty-state` | `EmptyState`, o bloco de "não há nada aqui", novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/date-range-picker` | `DateRangePicker`, novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/file-upload` | `FileUpload`, o campo para escolher arquivos, novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/stepper` | `Stepper`, o indicador de um processo em etapas, novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/timeline` | `Timeline`, a lista vertical de acontecimentos em ordem, nova e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/code-block` | `CodeBlock`, um bloco de código com barra, botão de copiar e rolagem, novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/tree` | `Tree`, uma árvore de itens que abrem e fecham, nova e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/table-column-resize` | `useTableColumnResize`, o hook que deixa as colunas de uma `Table` mudarem de largura, novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/experimental/table-virtual-rows` | `useTableVirtualRows`, o hook que desenha só as linhas de uma `Table` longa que estão à vista, novo e ainda fora da API estável. Veja "Experimental". |
| `enchase/styles.css` | CSS dos componentes. |
| `enchase/styles.layer.css` | O mesmo CSS dentro de `@layer enchase`. |
| `enchase/css/<nome>.css` | O CSS de um componente, cortado de `enchase/styles.css`. O `enchase/css/index.json` é o mapa: o arquivo de cada componente e os arquivos de que ele precisa. |
| `enchase/theme.css` | Variáveis do tema padrão, claro e escuro, como arquivo estático. |

Quem consome importa só dessas entradas. O código interno (`src/`) não é público.

O pacote traz um arquivo por módulo e declara `sideEffects` só para CSS, então o bundler de quem usa descarta o que não for importado.

## Componentes

Cada componente tem uma story no [Storybook publicado](https://enchase-docs.othiagosilva.com.br/) (ou `npm run storybook`, em `Components/<Name>`).

| Componente | Exemplo mínimo |
| --- | --- |
| `Button` | `<Button variant="primary">Salvar</Button>`; `<Button loading={salvando} loadingText="Salvando">Salvar</Button>` mostra um spinner e ignora o clique e o envio do formulário enquanto carrega (sem `loadingText`, o botão não muda de tamanho) |
| `ButtonLink` | `<ButtonLink href="/docs">Documentação</ButtonLink>` |
| `Link` | `<Link href="/sobre">Sobre</Link>` |
| `Input` | `<Input label="E-mail" type="email" error="Informe um e-mail" />` |
| `Textarea` | `<Textarea label="Mensagem" rows={4} helperText="Conte o que aconteceu" />` |
| `NumberInput` | `<NumberInput label="Preço" min={0} step={0.5} formatOptions={{ style: 'currency', currency: 'BRL' }} onValueChange={setPreco} />`: o texto segue o idioma do `UIProvider` (vírgula decimal e ponto de milhar em pt-BR); a prop `locale`, uma tag BCP 47 (`de`, `en-IN`), dá ao campo um idioma só dele para o separador decimal, o agrupamento, os dígitos e o lugar do símbolo da moeda, no que aparece e no que se digita, sem mudar os textos de acessibilidade nem a direção, que seguem o provider, e uma tag inválida cai em `en`. |
| `Select` | `<Select label="País" options={[{ value: 'br', label: 'Brasil' }]} />` |
| `Combobox` | `<Combobox label="Framework" options={[{ value: 'react', label: 'React' }, { value: 'vue', label: 'Vue' }]} onValueChange={setFramework} />`: campo de texto com uma lista de opções embaixo, no padrão combobox do ARIA 1.2 (o foco fica no campo e a opção ativa é anunciada por `aria-activedescendant`). Digitar filtra as opções, sem diferenciar maiúsculas nem acentos, e a primeira opção habilitada que sobra já fica ativa; as setas andam pela lista a partir dela, Enter escolhe a ativa, Esc fecha e Tab sai. Com a lista fechada, sem texto digitado, sem opção habilitada que combine ou durante `loading`, nenhuma opção fica ativa e o Enter segue o formulário. Com `multiple`, as opções escolhidas viram etiquetas antes do campo, a lista continua aberta e Backspace no campo vazio remove a última. O valor é sempre o `value` de uma opção, nunca o texto digitado: ao sair do campo, volta o rótulo da opção escolhida, e esvaziar o texto e sair limpa a escolha. `name` envia um campo oculto por valor escolhido. Para opções que vêm de um servidor, desligue o filtro (`filter={false}`), busque em `onInputChange` e mostre `loading`; o rótulo de uma opção escolhida é lembrado, então trocar `options` no meio da busca não esvazia o campo nem as etiquetas. Cada opção aceita `description`, uma segunda linha sob o rótulo, menor e na cor de texto secundária: ela não entra no nome da opção, que continua sendo o rótulo, e é a descrição dela (`aria-describedby`), então o leitor de tela a lê depois do nome; o campo continua mostrando o rótulo da opção escolhida. Cada opção aceita também `group`: as opções com o mesmo grupo aparecem juntas sob esse texto como título, num `role="group"` que tem o título como nome, na ordem em que cada grupo aparece pela primeira vez em `options`, depois das opções sem grupo; um grupo sem nenhuma opção depois do filtro não é desenhado, e as setas andam pelas opções na ordem em que são desenhadas, sem nunca parar num título. O filtro padrão olha só o rótulo; passe o seu `filter` para buscar também na descrição. Os ganchos são `--enchase-combobox-option-description-{gap,font-size,font-weight,color}` e `--enchase-combobox-group-label-{padding-block,padding-inline,font-size,font-weight,line-height,color}`. A lista abre embaixo do campo (sobe quando falta espaço) e renderiza num portal no `<body>`, como o `Popover`; `container` muda o lugar |
| `DatePicker` | `<DatePicker label="Data" value={data} onValueChange={setData} />`: campo para uma data que o usuário digita, na ordem e com os separadores do idioma do `UIProvider` (28/10/2026 em pt-BR e 10/28/2026 em en; ele lê também `28102026` e `2026-10-28`), ou escolhe num calendário que abre num diálogo pelo botão no fim do campo. O valor é o texto ISO local `YYYY-MM-DD`, sem hora e sem fuso (o mesmo do `<input type="date">`), ou `null` com o campo vazio: nenhum objeto `Date` entra na conta, então o dia nunca anda com o fuso da máquina. O texto é lido ao sair do campo ou com Enter, e o que não é uma data, ou é uma data que `min`, `max` ou `isDateDisabled` recusam, volta como estava. O calendário é uma grade: as setas andam um dia ou uma semana, Home e End vão ao começo e ao fim da semana, Page Up e Page Down trocam o mês e, com Shift, o ano, Enter e Espaço escolhem e Esc fecha e devolve o foco ao botão; ele abre com o foco no dia escolhido, ou em hoje. Os nomes dos meses e dos dias, o primeiro dia da semana (`firstDayOfWeek` troca o do idioma) e o espelhamento em RTL seguem o `locale` do `UIProvider`; a prop `locale`, uma tag BCP 47 (`en-GB`, `en-CA`, `de`), dá a um campo um idioma só dele para a ordem, os separadores e os dígitos do texto, os nomes e o primeiro dia da semana (o `firstDayOfWeek` continua valendo antes dela), sem mudar os textos de acessibilidade nem a direção, que seguem o provider; uma string vazia vale como sem tag e uma tag inválida, ou que o ambiente não conhece, cai em `en`. O servidor renderiza só o campo: o calendário abre depois da montagem e "hoje" é lido no navegador. `name` envia o texto ISO num campo oculto. O calendário renderiza num portal no `<body>`, como o `Popover`; `container` muda onde ele é renderizado. Ele tem seis semanas de altura: quando nem em cima nem embaixo do campo há espaço para ele inteiro, abre do lado com mais espaço e o corpo rola. As teclas que movem o foco (as setas, Home, End, Page Up e Page Down) levam à vista o dia que recebe o foco, mas o foco que o calendário toma ao abrir não rola, então numa tela muito baixa o dia em que ele abre pode ficar fora de vista até uma tecla mover o foco |
| `Checkbox` | `<Checkbox label="Aceito os termos" />`: com `indeterminate`, mostra o estado misto de uma caixa que resume outras, como um "selecionar todos" (`<Checkbox label="Todos" checked={todos} indeterminate={algum && !todos} onChange={alternarTodos} />`). A prop liga a propriedade `indeterminate` do `<input>` nativo, então o leitor de tela lê "misto"; ela não muda `checked`, o clique não a limpa (quem usa a limpa no `onChange`) e, como não existe atributo HTML para ela, uma caixa mista renderizada no servidor aparece marcada ou desmarcada até a hidratação. Com `error` ou `helperText`, a mensagem aparece embaixo do texto do rótulo, alinhada com ele, e fica fora do `<label>`: o nome acessível continua sendo o rótulo, e um clique na mensagem não marca a caixa. O `error` marca o `<input>` com `aria-invalid`, é lido como alerta, pinta a borda de uma caixa desmarcada e substitui o `helperText`, e a mensagem que está na tela entra no `aria-describedby`, depois do `aria-describedby` de quem usa. O `<label>` fica sempre dentro de um `<span data-slot="checkbox-field">` (a mensagem é `checkbox-error` ou `checkbox-helper`), que não gera caixa (`display: contents`) enquanto não há mensagem e vira uma coluna (`inline-flex`, com `data-has-message`) quando há: a árvore não muda, então o `<input>` nunca é recriado, e o layout sem mensagem é o de antes. `wrapperClassName`, `wrapperStyle` e o `data-slot="checkbox"` ficam no `<label>`. |
| `Switch` | `<Switch label="Receber notificações" defaultChecked />`: aceita `error` e `helperText` como o `Checkbox`, com a mensagem embaixo do rótulo e fora do `<label>` (`data-slot` `switch-error` e `switch-helper`), e o `<label>` fica sempre dentro de um `switch-field`, que não gera caixa sem mensagem. O `error` marca o `<input>` com `aria-invalid` e é lido como alerta, mas não muda a cor da trilha |
| `RadioGroup` | `<RadioGroup label="Plano" options={[{ value: 'free', label: 'Grátis' }, { value: 'pro', label: 'Pro' }]} defaultValue="free" />` |
| `CheckboxGroup` | `<CheckboxGroup label="Assuntos" options={[{ value: 'novidades', label: 'Novidades' }, { value: 'ofertas', label: 'Ofertas' }]} defaultValue={['novidades']} onValueChange={setAssuntos} />`: vários itens marcáveis num `<fieldset>`; o valor é a lista dos marcados, na ordem das opções. O grupo não exige escolha sozinho: valide no formulário e passe `error` |
| `Accordion` | `<Accordion items={[{ value: 'envio', title: 'Quanto tempo leva o envio?', content: <p>Até dois dias úteis.</p> }]} />` |
| `Pagination` | `<Pagination pageCount={20} page={page} onPageChange={setPage} />` |
| `Table` | `<Table caption="Pedidos" columns={[{ key: 'id', header: 'Pedido' }, { key: 'total', header: 'Total', align: 'end', sortable: true }]} rows={pedidos} sort={ordem} onSortChange={setOrdem} />`: a coluna com `sortable` ganha um botão no cabeçalho e a tabela marca `aria-sort`, mas quem ordena as linhas é o app (`sort` é `{ key, direction }`). `header` aceita elementos, `stickyHeader` fixa o cabeçalho enquanto as linhas rolam (limite a altura da tabela com `style`), num contêiner estreito a tabela encolhe as colunas até o conteúdo antes de rolar, e `--enchase-table-element-min-width` (sem valor por padrão) fixa a largura abaixo da qual ela não encolhe, a partir de onde a raiz rola (o rótulo de um cabeçalho ordenável nunca quebra no meio de uma palavra), `loading` troca as linhas por placeholders e `selectedKeys` (a lista das chaves selecionadas, mesmo vazia) acrescenta uma primeira coluna de caixas, com um "selecionar todos" no cabeçalho que fica marcado quando todas as linhas estão selecionadas e misto quando só algumas estão. `onSelectedKeysChange` recebe a lista inteira nova (a linha entra no fim ou sai; o "selecionar todos" acrescenta as que faltam, ou tira as da tabela quando todas já estão selecionadas, e preserva as chaves de outras páginas) e quem usa a devolve em `selectedKeys`. A chave é o que `getRowKey` devolve (sem ele, a posição da linha, então passe `getRowKey` se as linhas puderem ser ordenadas ou filtradas), a linha selecionada leva `data-selected` e não há `aria-selected`, porque é uma tabela e não uma grade. As caixas se chamam pelos rótulos `selectRow` e `selectAllRows` do `UIProvider`, e a de cada linha também lê o cabeçalho de linha. `sticky: 'start'` ou `'end'` em uma coluna a mantém junto da borda inicial ou final enquanto a tabela rola na horizontal: valem as colunas `start` contíguas a partir da primeira e as `end` contíguas a partir da última (uma marcada em outro lugar rola com as demais), a coluna das caixas e a do botão de expandir acompanham o grupo `start`, os valores são lógicos e espelham em RTL, as larguras são medidas e escritas em variáveis, as células ficam opacas em todo estado da linha (`--enchase-table-cell-background-sticky`, padrão `--enchase-color-background`, o fundo da página; dentro de um `Card`, de um `Modal` (e do `ConfirmModal`), de um `Drawer` ou de um `Popover` a superfície o declara com o próprio fundo, então a célula fixa acompanha a cor de onde a tabela está, e em outra superfície defina o gancho nela), uma linha divisória (`--enchase-table-cell-border-color-sticky` e `--enchase-table-cell-border-width-sticky`) aparece na borda do grupo só enquanto há conteúdo rolado por baixo (`data-scrolled-start` e `data-scrolled-end` na raiz) e um controle que recebe o foco do teclado sai de trás da coluna fixa. `renderExpandedRow` dá a cada linha um botão (`aria-expanded`, e `aria-controls` só com a linha aberta) numa coluna depois da de seleção, que abre logo abaixo uma linha de detalhe: um `<tr>` com um único `<td>` que cobre todas as colunas, na largura da janela visível, que só existe no DOM enquanto está aberta e não conta na seleção nem nas faixas de `striped`. `expandedKeys`, `defaultExpandedKeys` e `onExpandedKeysChange` seguem o par `selectedKeys` e `onSelectedKeysChange` (controlado ou não, com a mesma regra de chave), `isRowExpandable` tira o botão das linhas sem detalhe e os textos são os rótulos `expandRow` ("Mostrar detalhes"), `collapseRow` ("Ocultar detalhes") e `rowDetails` (o cabeçalho da coluna) do `UIProvider`, sem preposição: o nome do botão é o texto dele seguido do cabeçalho de linha, por `aria-labelledby`. `headerExtra` em uma coluna reserva um espaço no cabeçalho, depois do conteúdo e na mesma linha (antes, numa coluna `end`), para um botão de filtro ou de menu: é irmão do botão de ordenar, não aumenta a célula (mantenha o controle em 24px) e o nome do cabeçalho continua sendo só o `header`. Quando `rows` traz só uma parte do conjunto (uma página que vem do servidor, ou uma janela de uma lista longa), `rowCount` (o total de linhas), `rowOffset` (a posição, no conjunto, da primeira linha de `rows`; padrão 0) e `allRowKeys` (as chaves do conjunto inteiro) fazem a tabela dizer a verdade: a `<table>` leva `aria-rowcount` (o total mais a linha de cabeçalho) e cada linha leva `aria-rowindex` (o cabeçalho é 1 e a linha de índice `i` de `rows` é `rowOffset + i + 2`; a linha de detalhe leva o número da linha de que sai, para a contagem continuar sendo a de registros), as listras de `striped` seguem `rowOffset` mais o índice, e o "selecionar todos" lê e alterna o conjunto inteiro (marcado quando todas as chaves estão em `selectedKeys`, misto quando só parte). Os índices que `cell`, `getRowKey`, `isRowExpandable` e `renderExpandedRow` recebem continuam sendo a posição em `rows`. Sem as três props a tabela é a de sempre |
| `SegmentedControl` | `<SegmentedControl label="Visão" items={[{ value: 'lista', label: 'Lista' }, { value: 'quadro', label: 'Quadro' }]} value={visao} onValueChange={setVisao} />`: botões conectados para alternar entre poucas opções do mesmo tipo, com o nome visível em `label` ou, sem texto, em `ariaLabel`. Por padrão escolhe uma (`radiogroup`, Tab entra na marcada e as setas movem e marcam); com `multiple`, é um grupo de botões de alternância (`aria-pressed`) e o valor é a lista dos pressionados. Não troca painéis: para isso, use `Tabs`. Um rótulo nunca quebra no meio de uma palavra: quando as opções não cabem, o controle rola na horizontal dentro do contêiner |
| `Slider` | `<Slider label="Volume" showValue value={volume} onValueChange={setVolume} />`: escolhe um número numa faixa, arrastando o botão, clicando na trilha ou com o teclado (setas, `PageUp`, `PageDown`, `Home` e `End`). É um `slider` com `aria-valuemin`, `aria-valuemax` e `aria-valuenow`; `formatValue` põe a unidade no texto mostrado e no `aria-valuetext`. Escolhe um valor só: não há faixa com dois botões. Em páginas da direita para a esquerda, a trilha enche pela direita e as setas se invertem |
| `Tabs` | `<Tabs ariaLabel="Conta" items={[{ value: 'perfil', label: 'Perfil', content: <p>Seus dados</p> }, { value: 'plano', label: 'Plano', content: <p>Sua assinatura</p> }]} />`: quando as abas não cabem, a lista rola na horizontal sem barra de rolagem, e a aba escolhida vem inteira para a vista |
| `Card` | `<Card variant="elevated">Conteúdo</Card>` |
| `CardButton` | `<CardButton onClick={escolher}><span>React</span></CardButton>` |
| `CardLink` | `<CardLink href="/projetos/enchase"><h3>Enchase</h3><p>Biblioteca de componentes</p></CardLink>` |
| `Badge` | `<Badge variant="success">Pago</Badge>` |
| `Tag` | `<Tag onRemove={remover}>React</Tag>`: sem `onRemove` é só um rótulo; com ele ganha um botão de remover, nomeado por `labels.removeTag` e pelo conteúdo da etiqueta |
| `Avatar` | `<Avatar name="Ana Souza" src="/ana.png" />`: sem `src`, ou se a imagem falhar, mostra as iniciais do nome; `size` vai de `xs` (24 px) a `lg` (56 px) |
| `Alert` | `<Alert variant="warning" title="Atenção" onClose={fechar}>O prazo termina hoje.</Alert>` |
| `Container`, `Flex`, `Grid` | `<Grid as="ul" minColumnWidth="14rem" gap="1rem">...</Grid>` |
| `Modal` | `<Modal open={open} onClose={close} title="Editar">...</Modal>` |
| `ConfirmModal` | `<ConfirmModal open={open} onClose={close} onConfirm={apagar} message="Apagar item?" />` |
| `Drawer` | `<Drawer open={open} onClose={close} title="Filtros" side="end">...</Drawer>`: painel que desliza de uma borda da página, com portal, `container`, foco preso e a página inerte, como o `Modal`; `side` (`start` ou `end`) acompanha a direção da página |
| `Tooltip` | `<Tooltip text="Ajuda" placement="bottom"><button>?</button></Tooltip>`: `placement` é o lado (`top`, `bottom`, `left`, `right`, `start` ou `end`), como no `Menu` e no `Popover` |
| `Popover` | `<Popover ariaLabel="Detalhes" content={<p>Conteúdo</p>}><button>Abrir</button></Popover>` |
| `Menu` | `<Menu ariaLabel="Ações" items={[{ id: 'editar', label: 'Editar', onSelect: editar }, { id: 'sep', separator: true }, { id: 'apagar', label: 'Apagar', onSelect: apagar }]}><button>Ações</button></Menu>`: lista de ações aberta por um botão (`role="menu"`, sobre o `Popover`), com setas, Home, End e digitação para ir a um item; escolher um item chama o `onSelect` dele, fecha o menu e devolve o foco ao botão, e Esc e Tab também fecham |
| `Loading`, `InlineLoading` | `<Loading overlay text="Carregando" />` |
| `Progress` | `<Progress value={40} aria-label="Enviando fotos" />`; sem `value` é indeterminado, e `variant="circular"` desenha um anel |
| `Skeleton` | `<Skeleton variant="text" width="12rem" />` |
| `Divider` | `<Divider />`, ou `<Divider orientation="vertical" />` entre botões de uma linha `Flex` |
| `Breadcrumbs` | `<Breadcrumbs items={[{ value: 'home', label: 'Início', href: '/' }, { value: 'page', label: 'Atual' }]} />` |
| `Sidebar` | `<Sidebar sections={sections} collapsed={collapsed} onToggleCollapsed={toggle} />` |
| `Navbar` | `<Navbar logo="Meu app" sections={sections} />` |
| `Footer` | `<Footer companyName="Acme" notice="Licença MIT." />` |
| `Layout` | `<Layout brand="Acme" navigationSections={sections}>...</Layout>` |
| `ThemeToggle` | `<ThemeToggle />` |
| `Icon` | `<Icon><circle cx="12" cy="12" r="1" /></Icon>` |
| `VisuallyHidden` | `<VisuallyHidden>Texto só para leitores de tela</VisuallyHidden>` |

`enchase/icons` exporta os 20 ícones que os componentes usam por dentro, um componente por ícone: `AlertTriangleIcon`, `CalendarIcon`, `CheckIcon`, `ChevronDownIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronsLeftIcon`, `ChevronsRightIcon`, `CloseIcon`, `ExternalLinkIcon`, `EyeIcon`, `EyeOffIcon`, `InfoIcon`, `LogOutIcon`, `MenuIcon`, `MenuOpenIcon`, `MinusIcon`, `MoonIcon`, `PlusIcon` e `SunIcon`. Só entra nessa lista o que algum componente usa, então ela não é uma biblioteca de ícones: para os demais, use uma (lucide-react, Phosphor, Heroicons) direto, ou o `Icon`, o contêiner SVG de 24x24, com traço de 2 px e a cor do texto, para os seus próprios caminhos. Qualquer nó React serve no conteúdo de um `Button` ou na prop `icon` de um item da `Sidebar`.

```tsx
import { Button, Icon } from 'enchase'
import { ChevronRightIcon, CloseIcon } from 'enchase/icons'
import { Rocket } from 'lucide-react'

<Button variant="ghost" iconOnly aria-label="Fechar">
  <CloseIcon size={20} />
</Button>

<Button variant="primary">
  Continuar
  <ChevronRightIcon size={18} />
</Button>

<Button variant="outline">
  <Rocket size={18} aria-hidden="true" />
  Começar
</Button>

<Icon title="Adicionar" size={20}>
  <path d="M12 5v14M5 12h14" />
</Icon>
```

Cada ícone aceita `size` (24 por padrão), `title` e os atributos de um `<svg>`. Sem `title`, o ícone é decorativo (`aria-hidden`); com `title`, vira uma imagem com nome acessível, e um botão só de ícone precisa de `aria-label`. Os que apontam para um lado (setas, chevrons, sair, link externo e o menu aberto) espelham em RTL sozinhos; no `Icon` próprio, use `directional`. O `enchase/icons` não leva `'use client'`: pode ser importado em um Server Component. Mudar o desenho de um ícone não é uma quebra; renomear ou remover é.

Notificações usam o hook `useToast` dentro do `ToastProvider`. Cada método (`success`, `error`, `warning`, `info` e `addToast`) devolve o id da notificação, que o `removeToast` aceita para fechá-la, o que ajuda com `duration` 0, que a mantém aberta até alguém fechá-la:

```tsx
import { useToast } from 'enchase'

const { success, info, removeToast } = useToast()

success('Salvo com sucesso')

const id = info('Enviando...', 0)

removeToast(id)
```

A mensagem pode ser texto ou nós (`success(<>Salvo em <strong>Drive</strong></>)`). O terceiro argumento aceita `className`, `style`, `action` (`{ label, onClick }`: um botão que chama `onClick` e fecha a notificação) e `dismissible: false` (sem botão de fechar e sem fechar por clique ou Esc: só fecha ao fim da duração ou com `removeToast`). O `useToast` tem ainda `update(id, patch)`, que muda uma notificação no lugar (`message`, `type`, `duration`, `action`, `dismissible`, `className` ou `style`), e `promise(tarefa, { loading, success, error })`, que mostra a mensagem de carregamento numa notificação que não expira e a transforma no resultado quando a promise termina (`success` e `error` podem ser funções do valor ou do motivo, e a chamada devolve a mesma promise). O `ToastProvider` aceita `position` (`top-end` por padrão, `top-start`, `bottom-end` ou `bottom-start`, seguindo a direção da página) e `limit` (o máximo de notificações na tela de uma vez: as outras esperam numa fila e aparecem quando as visíveis fecham). A contagem de todas para enquanto o ponteiro ou o foco do teclado estiver em qualquer lugar da região. A região de notificações é só um `role="region"` nomeado, sem `aria-live`: dois anunciadores ocultos, criados junto do `ToastProvider` e antes da primeira notificação, leem o texto de cada uma em voz alta, com `role="status"` para `success`, `info` e `warning` e `role="alert"` para `error`. Como os anunciadores ficam na página desde a montagem, uma busca como `getByRole('alert')` nos seus testes encontra também o anunciador vazio: restrinja a busca com `within` ou procure pelo texto.

### Props comuns

Os componentes repetem o mesmo vocabulário. A lista completa de cada um está no [API.md](API.md), que também vai dentro do pacote (`node_modules/enchase/API.md`).

| Prop | Onde | O que faz |
| --- | --- | --- |
| `variant` | `Button`, `ButtonLink` (`primary`, `secondary`, `outline`, `ghost`, `danger`, `dashed`, `link`), `Card`, `CardButton` e `CardLink` (`default`, `elevated`, `outlined`), `Accordion` (`outlined`, `borderless`, `ghost`), `Badge` (`neutral`, `primary`, `success`, `warning`, `error`, `info`), `Alert` (`info`, `success`, `warning`, `error`), `Skeleton` (`text`, `circular`, `rectangular`), `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox` e `DatePicker` (`outlined`, `filled`, `borderless`, `underlined`) | Aparência. O `danger` é o botão preenchido na cor de erro do tema, para uma ação que apaga ou não se desfaz, e o `confirmVariant` do `ConfirmModal` aceita os mesmos valores. O padrão de `Button` e `ButtonLink` é `primary`, o de `Badge`, `neutral`, o de `Alert`, `info`, e o dos campos, `outlined` (veja [Estilo visual](#estilo-visual)). |
| `size` | `Button`, `ButtonLink` e `SegmentedControl` (`sm`, `md`, `lg`), `Badge` (`sm`, `md`), `Pagination` e `Table` (`sm`, `md`), `Loading` (`xs` a `xl`), `InlineLoading` (`xs`, `sm`, `md`), `Modal` (`sm` a `xl` e `full`), `Drawer` (`sm`, `md`, `lg`) | Tamanho. |
| `label` | `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox`, `DatePicker`, `Checkbox`, `Switch`, `RadioGroup`, `CheckboxGroup`, `Slider`, `SegmentedControl` | Rótulo visível, ligado ao controle. No `RadioGroup` e no `CheckboxGroup`, é o título do grupo; no `SegmentedControl`, é o texto acima do grupo, que dá nome a ele por `aria-labelledby` (com `label`, o `ariaLabel` não vale). |
| `error` | `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox`, `DatePicker`, `Checkbox`, `Switch`, `RadioGroup`, `CheckboxGroup` | Mensagem de erro: marca o campo com `aria-invalid` (no `CheckboxGroup`, cada caixa), aparece com `role="alert"` e substitui o `helperText`. No `Checkbox` e no `Switch`, fica embaixo do rótulo e fora do `<label>`. |
| `helperText` | `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox`, `DatePicker`, `Checkbox`, `Switch`, `RadioGroup`, `CheckboxGroup` | Texto de apoio sob o campo, ligado ao controle por `aria-describedby`. No `Checkbox` e no `Switch`, fica embaixo do rótulo e fora do `<label>`. |
| `fullWidth` | `Button`, `ButtonLink`, `SegmentedControl`, `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox`, `DatePicker` | Ocupa toda a largura disponível. |
| `iconOnly` | `Button`, `ButtonLink` | Botão (ou link) só de ícone: quadrado, com a largura igual à altura do tamanho (a densidade `compact` e `--enchase-control-height-*` mexem nela), o mesmo preenchimento nos quatro lados e o ícone no centro, em qualquer variante. Não há texto para dar nome a ele, então passe `aria-label`. No `ButtonLink` com `target="_blank"`, não desenha o ícone de link externo e mantém só o texto "abre em nova aba" para leitores de tela: ponha o aviso no próprio rótulo. |
| `labelPlacement` | `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox`, `DatePicker` | Onde fica o rótulo: `floating` (dentro do campo, sobe ao focar), `stacked` (acima do controle) ou `start` (antes do controle, na mesma linha, com a largura da coluna em `--enchase-input-label-width`). Sem a prop, vale o `style` do tema: `floating` no `enchase` e `stacked` no `shadcn`. Com uma `variant` diferente de `outlined`, o `floating` vira `stacked`. |
| `iconPosition` | `Accordion` | Onde fica a seta: `end` (depois do título, apontando para baixo e virando para cima ao abrir) ou `start` (antes do título, apontando para o lado em que o texto segue e virando para baixo ao abrir). Padrão: `end`. A ordem de leitura e a do foco não mudam. |
| `required` | `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox`, `DatePicker` | Campo obrigatório: o atributo nativo `required` vai ao elemento (é ele que a tecnologia assistiva e a validação do navegador leem) e, com `label`, um `*` depois do texto do rótulo, na cor `error` do tema, mostra isso a quem vê. O `*` é só visual (`aria-hidden`) e não entra no nome acessível. |
| `required` | `RadioGroup`, `CheckboxGroup` | No `RadioGroup`, exige uma opção marcada (`required` nativo em cada rádio e `aria-required` no grupo). No `CheckboxGroup`, exige ao menos uma: enquanto nenhuma caixa está marcada, todas levam o `required` nativo; marcada a primeira, nenhuma leva. |
| `externalIcon` | `ButtonLink` | Com `target="_blank"`, mostra o ícone de link externo (padrão `true`). `false` tira só o ícone e mantém o texto "abre em nova aba" para leitores de tela. Um link com um único ícone próprio usa `iconOnly`, que já deixa o ícone externo de fora. |
| `as` | `Container`, `Flex`, `Grid`, `Card` | Tag HTML da raiz, só entre as de estrutura: `div` (padrão), `section`, `article`, `aside`, `nav`, `header`, `footer`, `main`, `ul`, `ol` e `li`. Com `ul` e `ol` a raiz leva `role="list"`. Veja [Listas e cartões clicáveis](#listas-e-cartões-clicáveis). |
| `animation` | Componentes com movimento | `false` desliga o movimento do componente; `{ recipe, tuning }` troca a receita. Veja [Movimento](#movimento). |
| `padding` | `Card`, `CardButton`, `CardLink` | Espaço interno, um valor CSS fixo (`0`, `1rem`). Vai numa variável do card, e não num `padding` inline: uma classe sua ainda vence, e um card dentro deste não herda o valor. Para um valor que muda com o tamanho da tela, use o gancho `--enchase-card-padding` (`--enchase-card-body-padding` no corpo de um card com `header`) no seu CSS, com uma media query. |
| `className`, `style` | Toda raiz | A classe de quem usa vence a da biblioteca. Nos campos, vão para o controle nativo, e `wrapperClassName` e `wrapperStyle` para o contêiner. No `RadioGroup` e no `CheckboxGroup`, vão para o `<fieldset>`, que é a raiz. |
| `ref` | Os componentes que desenham um elemento | O elemento da raiz (nos campos, o controle nativo). Nas camadas flutuantes (`Modal`, `ConfirmModal`, `Drawer`, `Popover`, `Menu`, `Tooltip` e a `Sidebar` modal) é o painel, que só existe aberto: vale `null` enquanto a camada está fechada. |
| `open` e `onClose` | `Modal`, `ConfirmModal` | Sempre controlados. |
| `open` e `onClose` | `Drawer` | Sempre controlados. |
| `initialFocus` | `Modal`, `ConfirmModal`, `Drawer` | Ref do elemento que recebe o foco ao abrir, dentro do painel. Sem ela, o foco vai ao primeiro elemento com o atributo `data-autofocus` (o `ConfirmModal` começa no botão de cancelar), ou ao primeiro controle que o Tab alcança. |
| `value`, `defaultValue` e `onValueChange` | `RadioGroup`, `SegmentedControl`, `Tabs`, `Accordion` | Valor da opção marcada, da aba escolhida ou, no `Accordion` e no `SegmentedControl` com `multiple`, a lista dos itens abertos ou pressionados (`string[]`), controlado ou não. `onValueChange` recebe o valor que o usuário acabou de escolher. |
| `value`, `defaultValue` e `onValueChange` (lista) | `CheckboxGroup` | A lista (`string[]`) dos valores marcados, controlada ou não. `onValueChange` recebe a lista inteira, na ordem das opções, a cada marca ou desmarca; uma opção desabilitada que está marcada continua na lista. |
| `value`, `defaultValue` e `onValueChange` (numérico) | `NumberInput` | O número do campo, ou `null` com o campo vazio, controlado ou não. `onValueChange` recebe o número já confirmado (ao sair do campo, com Enter, com as setas e com os botões), limitado a `min` e `max` e arredondado às casas do formato, nunca a cada tecla. |
| `value`, `defaultValue` e `onValueChange` (número) | `Slider` | O número escolhido, controlado ou não; sem `defaultValue`, começa em `min`. Um valor fora da faixa ou fora de um passo aparece no passo permitido mais próximo, e `onValueChange` recebe o valor já arredondado ao `step` e dentro da faixa, só quando ele muda. |
| `value`, `defaultValue` e `onValueChange` (opção) | `Combobox` | O `value` da opção escolhida (`string`, ou `null` com nada escolhido), ou a lista dos valores escolhidos (`string[]`) com `multiple`, controlado ou não. `onValueChange` recebe o valor que o usuário acabou de escolher, ou `null` quando ele esvazia o campo e sai, e com `multiple` a lista inteira, na ordem em que foram escolhidos; não é chamado de novo ao escolher a opção que já estava escolhida. |
| `value`, `defaultValue` e `onValueChange` (data) | `DatePicker` | A data do campo como texto ISO local `YYYY-MM-DD` (nunca um `Date`), ou `null` com o campo vazio, controlada ou não. Um texto que não é uma data vale como vazio. `onValueChange` recebe a data nova ao escolher um dia, ao confirmar o texto digitado (ao sair do campo ou com Enter) e `null` ao esvaziar o campo; não é chamado para um texto que não é data, para uma data que `min`, `max` ou `isDateDisabled` recusam nem para a data que o campo já tem. |
| `page`, `defaultPage` e `onPageChange` | `Pagination` | Página atual (a primeira é 1), controlada ou não. `onPageChange` recebe o número da página que o usuário escolheu. |
| `onClose` | `Alert` | Mostra o botão de fechar. O `Alert` não some sozinho: quem usa o remove ao receber o evento. |
| `open`, `defaultOpen` e `onOpenChange` | `Popover`, `Menu`, `Combobox`, `DatePicker` e o drawer do `Layout` | Controlados ou não. A `Sidebar` modal usa `open` e `onClose`. |

Componentes que estendem um elemento HTML (`Button`, `Input`, `Card`, `Footer`, `Layout` e outros) repassam os demais atributos para ele, como `id`, `aria-*`, `data-*` e handlers.

### Listas e cartões clicáveis

`Container`, `Flex`, `Grid` e `Card` aceitam `as` com uma tag de estrutura: `div` (padrão), `section`, `article`, `aside`, `nav`, `header`, `footer`, `main`, `ul`, `ol` ou `li`. Com `ul` ou `ol`, a raiz perde marcadores, margem e recuo e ganha `role="list"`, que mantém a semântica de lista no Safari com o VoiceOver quando o marcador some (o `role` que você passar vence). Link e botão não entram em `as`: para isso há `CardLink` e `CardButton`.

```tsx
import { Badge, CardLink, Flex, Grid } from 'enchase'

<Grid as="ul" columns={{ xs: 1, md: 3 }} aria-label="Projetos">
  {projects.map((project) => (
    <li key={project.href}>
      <CardLink href={project.href} variant="outlined">
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
      </CardLink>
    </li>
  ))}
</Grid>

<Flex as="ul" wrap gap="0.5rem" aria-label="Tecnologias">
  {stack.map((name) => (
    <li key={name}>
      <Badge>{name}</Badge>
    </li>
  ))}
</Flex>
```

Uma lista de etiquetas não precisa de componente próprio: é um `Flex as="ul"` com `wrap` e um `Badge` em cada `li`. Um `Card as="li"` direto num `Grid as="ul"` estica até a altura da linha sem `block-size: 100%`, e um `CardLink` ou `CardButton` dentro do `li` já ocupa a altura do item.

`CardLink` e `CardButton` são o cartão inteiro clicável, com o elemento certo: um `<a href>`, que segue as mesmas regras de `href` do `Link` (rota do app pelo `navigate` do `UIProvider`, e `native`, `target` e `download` deixam o clique com o navegador), e um `<button type="button">`, que não envia um formulário sozinho. Os dois têm a superfície do `Card` (`variant`, `padding` e `animation`, e os mesmos ganchos `--enchase-card-*`, então um estilo que redesenha o `Card` redesenha os dois), o anel de foco, as camadas de hover e de pressionado dos tokens `--enchase-state-*` e, no botão, `disabled`, que usa `--enchase-card-opacity-disabled` (padrão: o token `--enchase-state-disabled-content`). Com `target="_blank"`, o `CardLink` põe `rel="noopener noreferrer"` e o texto "abre em nova aba" no nome acessível, sem ícone: o desenho do cartão é seu.

Duas regras do HTML valem para o que fica dentro: tudo entra no nome acessível (prefira um título curto e um apoio curto) e não pode haver outro link, botão ou campo. Um `<button>` só aceita elementos de texto (`span`, `strong`, `Badge`, imagens), enquanto um `<a>` aceita também títulos e parágrafos.

O `title` de um item do `Accordion` e o `label` de uma aba do `Tabs` também aceitam nós, não só texto, como um logo e um selo ao lado do nome. A mesma regra vale: eles ficam dentro de um `<button>`, então só cabem elementos de texto, e o texto de tudo o que está dentro é o nome do botão e do painel (um logo decorativo leva `alt=""` ou `aria-hidden`).

```tsx
<Accordion
  items={[
    {
      value: 'acme',
      title: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <img src="/acme.svg" alt="" width={24} height={24} />
          <span>Acme Ltda</span>
          <Badge variant="success">Atual</Badge>
        </span>
      ),
      content: <p>Desde 2023.</p>
    }
  ]}
/>
```

### Layout e navegação

O `Layout` oferece duas navegações pela prop `navigation`: `sidebar` (padrão, com `AppBar`, breadcrumb e botão de tema, e menu lateral que recolhe para ícones e vira drawer modal no mobile) e `navbar` (barra clássica no topo).

```tsx
const sections = [
  { id: 'nav', title: 'Navegação', items: [{ id: 'home', label: 'Início', href: '/' }] }
]

<Layout brand="Acme" navigationSections={sections} storageKey="acme-sidebar">
  <h1>Conteúdo</h1>
</Layout>
```

- `navigationSections`, `pageSections` e `activePageSectionId`: itens do menu e âncoras da página (use o hook `useScrollSpy`). O `Layout` não traz navegação, marca nem rodapé próprios e não altera o `document.title`.
- `collapsed`, `defaultCollapsed`, `onCollapsedChange`, `open`, `defaultOpen` e `onOpenChange` controlam a sidebar e o drawer, controlados ou não. `storageKey` guarda o estado recolhido no `localStorage`, lido só depois de montar.
- `breadcrumbs`: trilha explícita; sem ela o `Layout` a deriva da rota atual.
- `brand`, `brandLogo`, `sidebarFooter`, `footerProps` e `hideNavbar` completam a casca.
- `actions` põe conteúdo extra na barra do topo (um botão de login, o avatar), antes do botão de tema: na `AppBar` com a navegação `sidebar`, e no `actions` da `Navbar` com a navegação `navbar` (na barra em tela larga, no fim do menu móvel em tela estreita). `persistentActions` é para o que deve ficar na barra em qualquer largura, como o login e o avatar.
- `translucent` deixa a barra do topo semitransparente, a `AppBar` (navegação `sidebar`) ou a `Navbar` (navegação `navbar`); veja a `Navbar` abaixo. Nas duas navegações a barra fica fixa no topo enquanto a página rola.

Cada item de menu pode ser uma rota (`href: '/caminho'`), uma âncora (`href: '#id'`) ou uma ação (`onClick`); `native: true` faz o link sair do app.

Para marcar a âncora da seção que está na tela, use `useScrollSpy(ids, topOffset = 96)` e passe o resultado em `activeSectionId` (`Navbar` e `Sidebar`) ou `activePageSectionId` (`Layout`):

```tsx
const sectionIds = ['recursos', 'demos', 'contato']

const active = useScrollSpy(sectionIds)

<Navbar logo="Acme" sections={sections} activeSectionId={active} />
```

O hook devolve o `id` da seção que está na faixa de leitura (de `topOffset` px do topo até 45% da altura da tela) ou `undefined` enquanto nenhuma chegou, por exemplo com um hero acima da primeira seção: nenhum item fica marcado. Depois da última seção, ela continua ativa. O hook acompanha as seções que montam depois, remontam ou saem da página, e só o conteúdo do array de `ids` conta, não a identidade dele: pode criá-lo a cada renderização.

Na `Navbar`, `logo` aceita texto ou qualquer nó React (uma imagem, ou um SVG com texto) e leva a `logoHref` (padrão `/`; pode ser uma âncora como `#inicio`). `actions` recebe nós, como um botão de chamada: em telas largas ficam na barra, entre o menu e o botão de tema, e em telas estreitas vão para o drawer, abaixo dos links; um clique em link dentro delas fecha o drawer. O nó é renderizado em um lugar por vez.

```tsx
<Navbar
  logo={<img src="/marca.svg" alt="Acme" height={28} />}
  logoHref="#inicio"
  sections={sections}
  activeSectionId={active}
  actions={
    <ButtonLink href="#contato" variant="primary">
      Fale conosco
    </ButtonLink>
  }
/>
```

`translucent` deixa a barra da `Navbar` semitransparente, com desfoque do conteúdo que rola por baixo (`backdrop-filter`). O fundo e o desfoque saem de duas variáveis, que você muda no seu CSS ou no `style` da barra: `--enchase-navbar-background` (padrão: a cor `--enchase-navbar-background-solid`, a `surfaceContainer` do tema, a `--enchase-navbar-background-alpha`, 0,8) e `--enchase-navbar-blur` (padrão `12px`). Sem `translucent`, essas variáveis não fazem nada e a barra continua opaca, com o fundo de `--enchase-navbar-background-solid`, que também é o fundo de volta quando o sistema pede menos transparência. No `Layout`, a prop `translucent` vale para a barra do topo da navegação escolhida: com `sidebar`, a `AppBar` usa `--enchase-app-bar-background` (a `--enchase-app-bar-background-solid`, a `surface`, a `--enchase-app-bar-background-alpha`) e `--enchase-app-bar-blur`, com as mesmas regras de volta ao fundo opaco.

```tsx
<Navbar logo="Acme" sections={sections} translucent />
```

```css
[data-slot='navbar'] {
  --enchase-navbar-background: color-mix(in srgb, var(--enchase-color-primary-container) 60%, transparent);
  --enchase-navbar-blur: 20px;
}
```

A barra volta ao fundo opaco do tema, mesmo com uma cor sua em `--enchase-navbar-background`, quando o sistema pede menos transparência (`prefers-reduced-transparency`) ou mais contraste (`prefers-contrast: more`), em cores forçadas (o alto contraste do Windows) e em navegadores sem `backdrop-filter`. Com o tema padrão, o texto da marca e do menu mantém 4,5:1 mesmo sobre preto ou branco puro (3:1 na cor de destaque da marca ao passar o mouse), e um teste de navegador mede isso nos dois modos de cor. Com outra cor de fundo ou um tema próprio, confira o contraste sobre o conteúdo que passa por trás da barra.

## Navegação sem roteador

Os componentes não dependem de roteador. `Link`, `ButtonLink`, os itens da `Sidebar` e da `Navbar`, os `Breadcrumbs` e os links do `Footer` são `<a href>` de verdade, e um clique simples em uma rota do app chama o `navigate` do `UIProvider`. Sem `navigate`, os links recarregam a página.

```tsx
<UIProvider navigate={(href) => router.push(href)} currentHref={pathname}>
  <App />
</UIProvider>
```

Como cada `href` é tratado:

| `href` | Quem trata o clique |
| --- | --- |
| `/rota`, `/rota?a=1` | `navigate`, quando o provider tem um |
| `/rota#id`, em outra página | `navigate`, com o hash no `href` |
| `/rota#id`, na página atual | O navegador rola até o elemento; o `navigate` não é chamado |
| `#id` | O navegador |
| `https://...`, `//host`, `mailto:`, `tel:` e caminhos relativos (`sobre`, `?a=1`) | O navegador |
| Qualquer `href` com `native`, `target` diferente de `_self` ou `download` | O navegador |
| Ctrl, Cmd, Shift, Alt ou botão do meio | O navegador |

A página atual é o caminho de `currentHref` ou, quando o provider não tem `currentHref`, o `window.location.pathname` no momento do clique. Por isso `/#recursos` na home e `/sobre#equipe` em `/sobre` rolam a página sem `native` e sem passar pelo roteador.

`currentHref` também marca o item ativo do menu e deriva os `Breadcrumbs` do `Layout`:

- Uma rota (`/docs`) recebe `aria-current="page"` quando `currentHref` é essa rota ou está dentro dela (`/docs/api`); `/` marca só a home. Um item com `exact: true` só é a página atual quando `currentHref` é a própria rota dele, sem contar a barra do fim, a query nem o hash, e nunca quando está dentro dela: é como uma home que não é `/`, como `/en` num site com a língua no endereço, deixa de ser marcada em todas as páginas. Sem `exact` nada muda. Na trilha dos `Breadcrumbs`, um item `exact` que é a rota-mãe da página abre a trilha como a home em `/` abre, e a trilha termina nele quando é a própria página.
- Uma âncora (`#recursos`, ou `/#recursos` estando em `/`) recebe `aria-current="location"` quando é o `activeSectionId`, nunca `page`. Use `useScrollSpy` para ele.
- Itens `native`, externos e âncoras da página não entram na trilha dos `Breadcrumbs`, e os `native` nunca são marcados.

## Formulários com react-hook-form e Zod

Os campos funcionam com o `react-hook-form` e um schema do Zod, pelo `@hookform/resolvers`, sem adaptador. O código abaixo é um componente de verdade do repositório (`src/docs/components/FormRecipe/index.tsx`), o mesmo que roda ao vivo na página **System/Forms guide** do Storybook: os testes o preenchem e o conferem, e o `npm run test:consumer` o compila contra o pacote empacotado, com `exactOptionalPropertyTypes` e `skipLibCheck: false`. Ele usa a API do Zod 4 (`z.email()`, `z.iso.date()`) e o `react-hook-form` 7. As versões testadas são as fixas do `devDependencies` do `package.json`, e nenhum dos três pacotes entra no `enchase`: quem usa a receita os instala no app. Num app Next.js (App Router), ponha `'use client'` no topo do arquivo, porque ele usa hooks.

```tsx
import { Button, Checkbox, Combobox, DatePicker, Flex, Input, RadioGroup, Select } from 'enchase'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const ticketOptions = [
  { value: 'standard', label: 'Standard' },
  { value: 'student', label: 'Student' },
  { value: 'team', label: 'Team' }
]

const countryOptions = [
  { value: 'br', label: 'Brazil' },
  { value: 'pt', label: 'Portugal' },
  { value: 'ar', label: 'Argentina' }
]

const attendanceOptions = [
  { value: 'in-person', label: 'In person' },
  { value: 'online', label: 'Online' }
]

const schema = z.object({
  email: z.email('Enter a valid email'),
  ticket: z.string().min(1, 'Choose a ticket'),
  country: z.string().nullable().pipe(z.string('Choose a country')),
  date: z.string().nullable().pipe(z.iso.date('Pick a date')),
  attendance: z.string().min(1, 'Choose how you will attend'),
  terms: z.boolean().pipe(z.literal(true, 'Accept the terms to continue'))
})

type FormValues = z.input<typeof schema>

export type Registration = z.output<typeof schema>

const defaultValues: FormValues = {
  email: '',
  ticket: '',
  country: null,
  date: null,
  attendance: '',
  terms: false
}

export const FormRecipe = ({ onSubmit }: { onSubmit: (values: Registration) => void }) => {
  const { register, control, handleSubmit, formState } = useForm<FormValues, unknown, Registration>({
    resolver: zodResolver(schema),
    defaultValues
  })
  const { errors } = formState

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <Flex direction="column" gap="1.25rem">
        <Input
          label="Email"
          type="email"
          helperText="We send the confirmation here"
          error={errors.email?.message}
          {...register('email')}
        />

        <Select
          label="Ticket"
          placeholder="Choose a ticket"
          options={ticketOptions}
          error={errors.ticket?.message}
          {...register('ticket')}
        />

        <Controller
          name="country"
          control={control}
          render={({ field, fieldState }) => (
            <Combobox
              label="Country"
              helperText="Type to filter the list"
              options={countryOptions}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="date"
          control={control}
          render={({ field, fieldState }) => (
            <DatePicker
              label="Session date"
              helperText="Type it or pick it in the calendar"
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="attendance"
          control={control}
          render={({ field, fieldState }) => (
            <RadioGroup
              label="Attendance"
              orientation="horizontal"
              options={attendanceOptions}
              value={field.value}
              onValueChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />

        <Checkbox
          label="I accept the terms"
          error={errors.terms?.message}
          {...register('terms')}
        />

        <Button type="submit">Register</Button>
      </Flex>
    </form>
  )
}
```

Como cada campo se liga:

- `Input`, `Select` e `Checkbox` aceitam `ref` e os atributos do elemento nativo, então o `register` basta: `{...register('email')}` leva `name`, `onChange`, `onBlur` e `ref`. Depois de um envio com erro, o `react-hook-form` põe o foco no primeiro campo inválido por esse `ref`.
- `Combobox`, `DatePicker` e `RadioGroup` avisam a escolha em `onValueChange`, e não num evento `onChange`, então vão por `Controller`, com `value={field.value}` e `onValueChange={field.onChange}` escritos à mão. Não espalhe `field` neles: o compilador aceita, mas no `Combobox` e no `DatePicker` o `field.onChange` passa a rodar nos eventos de texto do campo de dentro, e o formulário recebe o texto digitado (`'Bra'`, e não `'br'`). No `RadioGroup` espalhar só parece funcionar, porque o `change` dos rádios sobe até o `<fieldset>`.
- A mensagem entra na prop `error`, no `Checkbox` também (`errors.email?.message` e `fieldState.error?.message` são `string | undefined`, que as props aceitam também com `exactOptionalPropertyTypes`): o campo marca `aria-invalid`, mostra a mensagem com `role="alert"` e troca o `helperText` por ela, e o `helperText` volta quando o campo fica válido.
- Respostas vazias: quando nada está escolhido, `Combobox` e `DatePicker` valem `null`, o `Select` e o `RadioGroup` valem `''` e o `Checkbox` vale `false`. O schema aceita `null` e `false` na entrada e os passa por `.pipe(...)` para a regra que os recusa com a mensagem, e o `''` não passa do `min(1)`. Assim `z.input` tem o que os controles guardam, e `z.output` é o resultado tipado.
- O valor do `DatePicker` é o texto ISO local `YYYY-MM-DD`, sem hora e sem fuso. O `z.iso.date()` o confere e o resultado tipado é uma `string`: não há `Date` para converter.
- `noValidate` no `<form>` deixa a validação para o schema, e não para o navegador.

## Tema

As cores são papéis (`primary`, `surface`, `error`, `inverseSurface` e outros), nunca hex solto nos componentes, e chegam por variáveis `--enchase-*`. Trocar o modo muda só o `data-theme` do `<html>`.

```tsx
<ColorModeProvider
  theme={{
    fonts: { primary: "'Inter Variable', system-ui, sans-serif" },
    light: { colors: { primary: '#0B6BCB', onPrimary: '#FFFFFF' } },
    dark: { colors: { primary: '#9CCBFF', onPrimary: '#00325A' } }
  }}
>
  <App />
</ColorModeProvider>
```

- Todo valor é validado antes de virar CSS (cores em hex, `rgb()`, `hsl()`, `oklch()` ou `oklab()`; famílias, tamanhos e pesos de fonte). Valor inválido ou chave desconhecida lança erro dizendo qual token falhou.
- Em desenvolvimento o provider confere o contraste dos pares e avisa no console. Fora do React (build, servidor, CI):

```ts
import { createTheme, validateTheme } from 'enchase/theme'

const theme = createTheme({ light: { colors: { primary: '#0B6BCB' } } })
const issues = validateTheme(theme)
```

- O visual padrão segue a linguagem do Material Design 3 (paleta tonal em índigo, cantos arredondados, camadas de estado). O `style` troca o visual inteiro de uma vez (veja "Estilo visual", abaixo), a forma dos cantos tem três presets (`shape`) e paleta, fonte e movimento são seções à parte do `createTheme`.
- `useColorMode()` devolve `{ mode, resolvedMode, setMode, toggleMode }`. O modo (`light`, `dark` ou `system`, o padrão) fica no `localStorage`.

### O que `enchase/theme` exporta

| Nome | O que é |
| --- | --- |
| `createTheme(input)` | Valida a entrada (`style`, `brand`, `fonts`, `motion`, `shape`, `radius`, `light` e `dark`) e devolve o conjunto `{ base, light, dark, hooks }`. |
| `defineStyle(style)` | Confere um estilo visual e o devolve congelado. |
| `validateTheme(theme)` | Lista os pares de cor abaixo do contraste mínimo. |
| `validateMotion(base)` | Lista as durações de movimento acima do recomendado. |
| `contrastChecks(colors)` | Lista os pares de cor de um modo que o `validateTheme` confere, cada um com `label`, `foreground`, `background` e o contraste mínimo (`minimum`) que exige. Um token de cor novo traz os seus pares, então a lista pode crescer numa minor. |
| `contrastRatio(foreground, background)` | A razão de contraste do WCAG entre duas cores. |
| `spring(input)`, `timedSpring({ duration, bounce })` | A curva `linear()` de uma mola e a duração em milissegundos, por física (`stiffness`, `damping`) ou por duração e `bounce`. |
| `themeCss(theme, { layer })` | O CSS das variáveis de um tema, para o `ThemeVariables`. Com `layer`, dentro dessa camada. |
| `defaultThemeCss` | O CSS do tema padrão, o mesmo de `enchase/theme.css`. |
| `defaultTheme` | O conjunto do tema padrão: `{ base: baseTokens, light: lightTheme, dark: darkTheme }`. |
| `baseTokens` | Os tokens que não mudam com o modo: fontes, espaçamento, cantos, foco, borda, estado, movimento, breakpoints e `zIndex`. |
| `lightTheme`, `darkTheme` | As cores e as sombras de cada modo. |
| `breakpoints` | Os breakpoints em pixels, de `xs` a `xxl`. |
| `colorRoles`, `themeModes` | Os papéis de cor (`primary`, `secondary`, `error`, `success`, `warning`, `info`) e os modos (`light`, `dark`). |

Os tipos dessas funções também saem de `enchase/theme` (`ThemeInput`, `ThemeSet`, `ThemeStyle` e outros). O que não está aqui é interno e pode mudar sem aviso.

### Paleta a partir da cor da marca

Passe só a cor da marca e o `createTheme` gera as paletas clara e escura:

```tsx
<ColorModeProvider theme={{ brand: '#0F766E' }}>
  <App />
</ColorModeProvider>
```

- `brand` é um hex (`#0F766E`, `#0fe`) ou `rgb()`, sem transparência. Outro formato lança erro dizendo o motivo.
- No tema claro, o `primary` é a sua cor quando ela passa nos contrastes que o tema exige (texto e link sobre as superfícies, texto sobre o próprio `primary`). Se for clara demais para ser lida como texto, como um amarelo, o `primary` é a mesma cor, com o mesmo matiz, escurecida o mínimo necessário. No tema escuro, o `primary` é a versão clara da cor.
- O resto do primário (`onPrimary`, os contêineres, `primaryHover`, `inversePrimary`), o secundário e os neutros (superfícies, texto e bordas) saem do matiz da marca, com as mesmas luminosidades do tema padrão. Erro, sucesso, aviso, info, sombras, fontes e movimento não mudam.
- O que você passar em `light.colors` e `dark.colors` vence o gerado, token a token: `createTheme({ brand: '#0F766E', dark: { colors: { primary: '#7FE0D6' } } })`.
- Para qualquer cor de marca o `validateTheme` não aponta nenhum par abaixo do contraste mínimo. O teste da biblioteca percorre centenas de cores, de todos os matizes, do muito claro ao muito escuro e do cinza ao vibrante, e exige zero pares reprovados. A página System/Brand do Storybook deixa você experimentar a sua cor.

### Forma dos cantos

O `createTheme` troca os raios com a seção `shape` (um preset) e com `radius` (um ou mais tokens, por cima do preset):

```tsx
<ColorModeProvider theme={{ shape: 'soft' }}>
  <App />
</ColorModeProvider>

<ColorModeProvider theme={{ shape: 'square', radius: { button: '0.5rem' } }}>
  <App />
</ColorModeProvider>
```

| Preset | Botões, itens de menu e badges | Campos | Cartões | Diálogos |
| --- | --- | --- | --- | --- |
| Lapidado (padrão, sem `shape`) | `0.625rem` | `0.625rem` | `1rem` | `1.25rem` |
| `pill` | pílula | `0.5rem` | `1.5rem` | `1.75rem` |
| `soft` | `0.75rem` | `0.75rem` | `1rem` | `1.25rem` |
| `square` | `0.25rem` | `0.25rem` | `0.375rem` | `0.5rem` |

- Os tokens de `radius` são `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `control` (campos e a paginação), `button` (botões, botões de ícone, itens de menu e de navegação, links de trilha e badges) e `full`. Cada um vira `--enchase-radius-<nome>`. O `full` segue sendo a pílula de verdade (a chave, a bolinha do radio e o avatar), em todos os presets, inclusive no padrão.
- Um valor é `0` ou um número com `rem`, `em`, `px` ou `%`. Valor inválido, token desconhecido ou preset que não existe lançam erro dizendo qual falhou.
- Sem `shape` e sem `radius`, o raio é o do visual Lapidado (a linha da tabela acima), não o do preset `pill`: `pill` é um preset como outro qualquer agora, independente do padrão. Só o `pill` tem `--enchase-radius-button` como alias de `--enchase-radius-full` (e só com ele uma sobrescrita de `--enchase-radius-full` no `:root` move os botões); no padrão, no `material3` (que tem os mesmos números do `pill`, mas o botão como valor fixo, não como alias) e nos outros presets o botão tem o próprio valor.
- O `Button` ainda lê `--enchase-button-radius` antes do tema, para mudar um botão só, e cada tamanho tem o seu gancho (`--enchase-button-radius-sm`, `-md` e `-lg`), que vale antes dele. Sem os ganchos de tamanho, o raio é o do preset ou do padrão.
- O `shape` muda só os raios: o contraste das cores e o movimento ficam como estão. A página System/Shape do Storybook mostra os presets no kit inteiro.

### Estilo visual

`style` troca o visual do kit inteiro de uma vez: a paleta, os raios, as alturas, os pesos, as bordas, as sombras e o lugar do rótulo dos campos. Sem `style`, o visual é o Lapidado: superfícies neutras frias, borda de 1px com sombra curta, a cor da marca só em ação, seleção e foco, cantos de `0.625rem` nos controles e `1rem` nos cartões, um filete de luz no botão preenchido, peso `semibold` no texto do botão e o rótulo acima do campo (perto do `shadcn` na geometria e nos estados, se isso ajudar a escolher entre os dois). É o mesmo estilo que o `createTheme` dá quando você passa `style: enchase` (`enchase/styles/enchase`) de propósito. O `material2` aproxima o kit do tema padrão do Material UI v5 (Material Design 2), com cantos de 4px e o rótulo flutuante (veja "O estilo `material2`"). O visual anterior ao Lapidado continua disponível no `material3` (`enchase/styles/material3`): paleta e raios de antes (a pílula nos botões), sem gancho próprio, e o rótulo flutuante dentro do campo. O `shadcn` aproxima o kit do shadcn/ui: paleta neutra, bordas no lugar de sombras, botões e campos de 36px com texto de 14px, cantos de `0.5rem` e o rótulo acima do campo. O `workbench` é um visual neutro e denso para telas de trabalho, com compacto próprio (veja "O estilo `workbench`").

```tsx
import { shadcn } from 'enchase/styles/shadcn'

<ColorModeProvider theme={{ style: shadcn }}>
  <App />
</ColorModeProvider>

<ColorModeProvider theme={{ style: shadcn, brand: '#0B6BCB', shape: 'soft' }}>
  <App />
</ColorModeProvider>
```

- Cada estilo tem a própria entrada, `enchase/styles/<nome>` (`enchase/styles/enchase`, `enchase/styles/material2`, `enchase/styles/material3`, `enchase/styles/shadcn` e `enchase/styles/workbench`). Os dados do Lapidado (o estilo `enchase`) já fazem parte do núcleo do pacote, porque são o padrão; os outros quatro só entram no bundle de quem os importa, e quem importa o `shadcn` paga por ele (cerca de 2,5 kB em gzip) e por nenhum outro, nem mesmo em um bundler que não remove código morto. Também dá para carregar um estilo sob demanda, com `import('enchase/styles/shadcn')`. Não existe `enchase/styles` sozinho, de propósito: o CSS é `enchase/styles.css`, e esquecer o `.css` dá erro em vez de um import que não faz nada. Um estilo é só dado, então vale em Server Components: importe-o no layout de servidor e passe-o à prop `theme` do `ColorModeProvider`.
- O `style` é um objeto, não um nome: `style: 'shadcn'` lança erro dizendo para importar o estilo de `enchase/styles/shadcn`.
- O estilo é "inspirado em", não uma cópia: o contrato de acessibilidade da biblioteca vale mais que a fidelidade. Onde o original fica abaixo dele, o estilo ajusta. A borda dos campos e a trilha da chave desligada são `#808080` (3:1 contra o fundo; a do original tem 1,26:1). O anel de foco é sólido, de 2px, na cor `primary` e com 2px de folga (o original usa um anel translúcido, que não chega a 3:1). O texto secundário sobre as superfícies cinza e o vermelho de erro usado como texto têm 4,5:1. Em cores forçadas (o modo de alto contraste do Windows), a borda do campo em foco engrossa para 2px, porque a sombra do anel some. O desenho do checkbox e do radio é de 16px, mas a área de toque continua com 24px ou mais.
- Além das cores e dos raios, o estilo muda: botões de 32, 36 e 40px, campos de 36px e texto de 14px nos controles, uma sombra pequena nos botões e nos campos, alertas neutros com o ícone e o título coloridos, badges tingidos (sólidos só o `primary` e o de erro), abas só com o sublinhado, acordeão sem contorno e com linhas entre os itens, diálogo, popover e notificação com borda, e o rótulo acima do controle.
- A precedência, do mais fraco ao mais forte, é: o padrão da biblioteca, o `style` e o que você passa (`shape`, `radius`, `fonts`, `motion`, `brand`, `light` e `dark`). `shape: 'pill'` com o `shadcn` devolve os botões em pílula, e `radius: { button: '1rem' }` muda só o raio dos botões. Com `brand`, só o acento muda (o `primary` e o que deriva dele): os neutros continuam os do estilo, e o `validateTheme` confere o contraste do resultado como em qualquer tema.
- Por baixo, um estilo é um conjunto de tokens e de ganchos de CSS (veja "Customização por CSS"). O `createTheme` os junta ao tema e o `ColorModeProvider` os escreve no `:root` e nos blocos de cada modo, então o CSS da sua aplicação vence o estilo: `:root { --enchase-button-font-size-md: 16px; }` muda só esse valor. O `ThemeSet` que o `createTheme` devolve ganha `hooks`, `density` e `defaults`, que são opcionais, então um `ThemeSet` montado à mão continua valendo.
- A página System/Styles do Storybook mostra os estilos no kit inteiro, e a barra de ferramentas do Storybook troca o estilo de todas as stories.

O lugar do rótulo dos campos é a prop `labelPlacement` do `Input`, do `Textarea`, do `NumberInput`, do `Select`, do `Combobox` e do `DatePicker`: `floating` deixa o rótulo dentro do campo, e ele sobe para o contorno ao focar ou preencher; `stacked` (o padrão do estilo `enchase`, do `shadcn` e do `workbench`) põe o rótulo acima do controle, sem entalhe no contorno, com a ajuda e o erro abaixo; `start` põe o rótulo antes do controle, na mesma linha (o formulário horizontal), sem entalhe. No `start` o rótulo fica alinhado ao fim da coluna do rótulo e centralizado na altura do controle, e o erro e o texto de ajuda vão embaixo do controle, na borda dele. A prop vence o estilo, nos dois sentidos, e sem `ColorModeProvider` o rótulo é `stacked`, o padrão do Lapidado; `material2` e `material3` são os únicos estilos embutidos com `floating` como padrão. A ordem no HTML é a visual (o `<label>` vem antes do controle), igual no servidor e no cliente.

A largura da coluna do rótulo do `start` vem de um só gancho, herdado do contêiner: `--enchase-input-label-width` (`7.5rem` por padrão). Ponha-o num `<form>` ou num `div`, e os controles de todos os campos de dentro começam na mesma esquerda, qualquer que seja o tamanho do rótulo; o rótulo que não cabe na coluna quebra em linhas. O gancho vale só no `start`, e o espaço entre a coluna e o controle é o dobro de `--enchase-input-gap`. A coluna soma-se à largura mínima do campo (`--enchase-input-min-width`, 200px) enquanto há espaço; o mínimo nunca passa da largura do contêiner, então num contêiner estreito o controle encolhe em vez de vazar (para dar mais espaço ao controle, reduza a coluna pelo gancho ou use `stacked`). O `start` funciona com qualquer `variant`, não tem entalhe, em RTL espelha sozinho (a coluna do rótulo passa para a direita) e usa os mesmos ganchos de cor e de tipografia do rótulo do `stacked`. Num campo alto (o `Textarea`, o `Combobox` com `multiple`), o rótulo fica centralizado na altura do controle inteiro.

```css
form {
  --enchase-input-label-width: 8rem;
}
```

A prop `variant` dos mesmos seis campos muda o desenho do campo, sem mudar a estrutura nem o que o leitor de tela lê: `outlined` (o padrão) é o contorno de sempre, e as outras três são `filled`, `underlined` e `borderless`. O `data-variant` do contêiner só aparece quando a variante não é a padrão, então o DOM e o CSS de `outlined` são os de antes.

- `filled` pinta o fundo do campo e deixa uma linha na base, na cor da borda do campo, sem contorno nos outros lados. O fundo sozinho não marca o limite do campo, e a linha tem os 3:1 que o WCAG 1.4.11 pede. Os fundos saem de quatro ganchos próprios da variante: `--enchase-input-field-background-filled` (papel `surfaceContainer`, também em foco), `-hover` (`surfaceContainerHigh`), `-focus` (o de repouso) e `-disabled` (a camada de desabilitado dos tokens `--enchase-state-*`). São papéis de superfície de propósito: o `validateTheme` já confere o contraste do texto, do placeholder e da borda sobre cada um, e uma camada de hover de 8% sobre o fundo levaria o placeholder do tema claro a 4,3:1.
- `underlined` não tem fundo e só a linha da base, com a cor e a espessura da borda do campo; em foco a linha engrossa para 2px.
- `borderless` não tem borda, e o foco é o anel de foco do tema (`outline`, que lê `--enchase-focus-width`, `--enchase-focus-color` e `--enchase-focus-offset`). Sem borda, o limite do campo é por conta de quem usa (WCAG 1.4.11): use onde um cartão, um divisor ou o layout já mostra onde o campo começa.

A linha da base é uma borda de verdade, não `box-shadow`, porque o modo de cores forçadas some com a sombra e mantém a borda e o `outline`: em foco a borda de `filled` e de `underlined` tem 2px ou mais nesse modo, e o `borderless` mantém o anel. Erro, desabilitado, somente leitura, hover e o rótulo de erro funcionam em todas as variantes. Os ganchos de fundo comuns dos campos (`--enchase-input-field-background` e os de hover, foco e desabilitado) valem para `outlined`, `underlined` e `borderless`, e `filled` lê os dele.

**O rótulo flutuante só existe em `outlined`**, porque o entalhe no contorno é do `<fieldset>` que só ele desenha. Com qualquer outra variante, um `labelPlacement` `floating` (passado na prop ou vindo do estilo) vira `stacked`: o rótulo fica acima do campo, com o placeholder visível, e o `data-label-placement` do contêiner diz `stacked`.

A prop `required` dos seis campos passa o atributo nativo `required` ao elemento e, quando há `label`, desenha um `*` depois do texto do rótulo, na cor `error` do tema, a `0.25rem` do texto. **É uma mudança visível para quem já passava `required` a esses campos**: o `*` passa a aparecer, sem mais nada. A marca é só visual: um `<span aria-hidden="true">` dentro do `<label>` cujo `*` vem do CSS (`::after`), então ela não entra no nome acessível nem no texto do rótulo (o `getByLabelText('E-mail')` continua achando o campo), e o que a tecnologia assistiva lê é o `required` nativo, nunca o asterisco. Ela aparece em `floating`, `stacked` e `start`; no flutuante, o entalhe do contorno, que é medido pelo texto do `<legend>`, ganha a largura dela para o contorno não passar por baixo. Três ganchos mudam a marca: `--enchase-input-required-color` (`var(--enchase-color-error)`), `--enchase-input-required-gap` (`0.25rem`) e `--enchase-input-required-display` (`inline`; `none` esconde a marca, num campo, num contêiner ou no `:root`, e o entalhe volta à largura de antes). No `Combobox` com `multiple`, o `required` nativo vai ao campo de texto, que fica vazio quando há etiquetas.

#### O estilo `material2`

`import { material2 } from 'enchase/styles/material2'`. Um visual próximo do tema padrão do Material UI v5 (Material Design 2): é um estilo do Enchase, inspirado na linguagem visual dele, não um port e não é compatível com o `@mui/material`. Cantos de 4px no botão, no campo, no cartão, no modal, no menu e no alerta (a caixa do checkbox fica em 2px; o chip, a trilha da chave, o avatar e a paginação continuam cheios), botão com o texto em caixa alta e `letter-spacing` de `0.02857em`, campo com rótulo flutuante de 56px (40px no compacto), as sombras de elevação do Material (1, 2, 4, 6, 8, 16 e 24), o azul `#066CC8` como `primary` e, no escuro, um azul claro com texto escuro (`#90CAF9`). Passa nas conferências de contraste do tema (no claro e no escuro, com e sem cor de marca), onde o original reprovaria em alguns pares.

Onde o `material2` sai do original de propósito, mantendo o matiz e ajustando só o necessário para o contraste mínimo:

| Parte | No `material2` | Por quê |
| --- | --- | --- |
| `warning` e `info`, no claro | `#B24F00` e `#0071B0` | O original (`#ED6C02` e `#0288D1`) reprova o texto branco sobre eles e o próprio texto sobre a superfície (abaixo de 4,5:1); no escuro o original já passa, sem ajuste |
| `primary`, `error` e `success`, no claro | `#066CC8`, `#CF2A2C` e `#2C7B31` | O original reprova por pouco contra os tons mais escuros dos contêineres de superfície |
| `error`, no escuro | `#FF7362` em vez de `#F9483A` | Com os contêineres de superfície do escuro mais claros (`#1E1E1E`/`#272727`/`#2E2E2E`), o original cai a 3,89:1 contra o mais claro deles |
| Borda do campo | 45% de alfa no claro, 40% no escuro (3:1 ou mais) | A do original tem 0,23 (1,76:1) |
| Trilha da chave desligada | 45% de alfa no claro, 40% no escuro (3:1 ou mais), a mesma borda forte do tema | A do original tem 0,23 (1,76:1) |
| Bolinha da chave desligada, no escuro | `#E0E0E0` em vez do branco | O branco do claro é o token de superfície; no escuro, esse token é a própria cor do fundo da página, e a bolinha desaparecia |
| Placeholder | 60% de alfa | O original (42% sobre o texto) fica perto de 3:1; o Enchase pede 4,5:1 por ser texto |
| Fundo do `Avatar` | `#767676` com texto branco | O cinza do original (`#BDBDBD`) não dá 4,5:1 com texto branco |
| Borda do botão `outline` | 75% de alfa do `primary` no claro, 50% no escuro | A metade do original só passa de 3:1 no escuro, onde o `primary` já é claro |
| `secondaryContainer` e `onSecondaryContainer`, no escuro | `#424242` e branco | O original é um roxo escuro (`#302732`/`#CE93D8`); o claro já usa um cinza neutro (`#E0E0E0`), e o escuro passa a seguir o mesmo critério |

O que o estilo não reproduz (limites conhecidos): o `Toast` continua com as quatro cores por tipo (`info`, `success`, `warning`, `error`) em vez do `Snackbar` cinza-neutro do original, porque o componente não tem uma variante sem tipo, e criar uma mudaria o contrato dele; a `Navbar` e a barra do `Layout` ficam na superfície, com sombra, em vez do `primary` sólido do `AppBar`, porque o anel de foco do link e do botão de menu usa a cor `primary` por padrão, que ficaria invisível sobre um fundo `primary`; o botão não baixa a sombra ao ser pressionado, só no hover. Como nenhum estilo embute uma família de fonte, a Roboto não vem com o `material2`: carregue-a por fora (`@fontsource/roboto`, por exemplo) e passe-a pelo `fonts` do `createTheme`, que já existe para qualquer estilo: `createTheme({ style: material2, fonts: { primary: "'Roboto', sans-serif" } })`.

O `material2` não usa `base.spacing`, `base.focus`, `base.border` nem `base.halo`: mantém a escala de espaço e o anel de foco do Enchase, e ajusta só o que é próprio do Material 2 pelos ganchos de cada componente. A lista dos ganchos que ele declara está em `src/styles/presets/material2.ts`.

#### O estilo `workbench`

`import { workbench } from 'enchase/styles/workbench'`. Um visual neutro e denso para telas de trabalho, inspirado na linguagem visual do Ant Design (MIT): é um estilo do Enchase, não um port, e não é compatível com o `antd`. Controles de 24, 32 e 40px, cantos de 2, 4, 6 e 8px (os botões, de 4, 6 e 8px por tamanho), bordas de 1px, o rótulo acima do campo, texto de 14px, o azul `#0958D9` como `primary` e, no escuro, um azul claro com texto escuro (`#65A9F3`), sombras leves nos popups no claro e as sombras do Enchase no escuro. Passa nas conferências de contraste do tema (152 pares, no claro e no escuro, com e sem cor de marca), onde o original reprovaria 93 delas.

Onde o `workbench` sai do original de propósito:

| Parte | No `workbench` | Por quê |
| --- | --- | --- |
| Texto desabilitado | 38% | O original usa 25% (1,83:1 de contraste) |
| Placeholder | 55% | Ajustado ao contraste que o tema confere |
| Borda do campo | 45% de alfa (3,28:1 ou mais) | A do original tem 1,24:1 |
| Hover e pressionado | Uma camada de 6% e de 10% do estado, não uma cor mais clara | O mesmo mecanismo dos outros estilos |
| Borda do `Alert` por tipo | Os papéis de estado, que passam AA, mais escuros que o pastel do original | Quem aceitar o contraste menor põe o pastel pelo gancho `--enchase-alert-border-color-<tipo>` (`info`, `success`, `warning` e `error`) |
| Alvos de 24px | `Alert` de 43px, fechar do `Alert` e remover do `Tag` de 24 × 24, `Tag` removível de 26px e link do `Breadcrumbs` de 24px | O piso de 24px do WCAG 2.5.8: o original tem alvos menores |
| Compacto | Não encolhe a tipografia e mantém os alvos em 24px ou mais | Veja "O compacto do `workbench`" |
| Rótulo flutuante | Com `labelPlacement="floating"`, o rótulo fica a 4px do entalhe, a 14 e a 12px | O estilo põe o rótulo acima do campo por padrão |
| `Switch` | Sem tamanho pequeno | O componente não tem a prop `size` |

O que o estilo não reproduz (limites conhecidos): a entrelinha do título do `Modal` e do `Drawer` é de 19,2px (24px no original), porque o título recebe a entrelinha global dos títulos; o `ConfirmModal` tem a largura do `Modal` (520px; 416px no original); o `Alert` com descrição usa o título e o padding do `Alert` sem descrição, e o ícone dele e o do toast têm o tamanho do componente; o `Avatar` é redondo, o título do `Popover` é uma prop, e o item atual da `Navbar` usa o fundo `primaryContainer`, sem o sublinhado de 2px; o toast usa o fundo do tipo, onde o original é branco com o ícone colorido.

O `workbench` não usa `base.spacing`: mantém a escala de espaço do Enchase e ajusta o que difere pelos ganchos de cada componente. A lista dos ganchos que ele declara está em `src/styles/presets/workbench.ts`.

### Criar um estilo

Um estilo é um objeto de dados. O `defineStyle`, de `enchase/theme`, confere o objeto, diz qual parte está errada e o devolve congelado. O estilo só diz o que muda em relação ao padrão; o resto fica como está.

```tsx
import { defineStyle } from 'enchase/theme'

export const dense = defineStyle({
  base: { control: { height: { sm: '1.75rem', md: '2rem', lg: '2.25rem' } }, hit: { size: '1.5rem' } },
  fonts: { weights: { medium: 500 } },
  radius: { button: '0.375rem', control: '0.375rem' },
  hooks: { '--enchase-button-font-size-md': 'var(--enchase-font-size-sm)' },
  colorHooks: { '--enchase-button-border-color-outline': 'var(--enchase-color-border)' },
  light: { colors: { background: '#FAFAFA' }, shadows: { sm: '0 1px 2px rgb(0 0 0 / 0.08)' } },
  dark: { colors: { background: '#0A0A0A' } },
  brand: ['primary', 'onPrimary'],
  defaults: { labelPlacement: 'stacked' }
})

<ColorModeProvider theme={{ style: dense }}>
  <App />
</ColorModeProvider>
```

| Seção | O que vai nela |
| --- | --- |
| `base` | Os tokens `spacing`, `control`, `focus`, `border`, `halo`, `hit` e `state` que mudam, no mesmo formato do tema padrão. |
| `fonts` | `sizes`, `weights`, `lineHeights` e `letterSpacings`. As famílias (`primary` e `mono`) são de quem usa o estilo, pela seção `fonts` do `createTheme`. |
| `radius` | Os raios (`xs` a `full`, menos `none`), como na seção `radius` do `createTheme`. |
| `hooks` | Ganchos de CSS (`--enchase-<data-slot>-<propriedade>`) cujo valor não cita uma cor nem uma sombra do tema. Vão para o `:root`. |
| `colorHooks` | Ganchos cujo valor cita uma cor ou uma sombra do tema (`var(--enchase-color-…)`, `var(--enchase-shadow-…)`). Vão para o bloco de cada modo, onde essas variáveis existem. |
| `light` e `dark` | O que vale só em um modo: `colors` (qualquer papel de cor), `shadows` (menos `none`) e `hooks`. |
| `brand` | Quais papéis da paleta vêm da cor da marca quando quem usa passa `brand`. Sem a lista, a marca tinge a paleta inteira. |
| `density` | O compacto do estilo (`compact`, a única densidade): `tokens`, com a área de toque, as alturas de controle, o espaço, o tamanho de fonte e a entrelinha pelo nome da variável (`--enchase-space-md`), e `hooks`, com ganchos de CSS como em `hooks`. |
| `defaults` | Hoje só `labelPlacement` (`floating`, `stacked` ou `start`). |

- O `defineStyle` lança erro, com o caminho da parte que falhou, para uma seção ou um token que não existe, para um valor de CSS inseguro (com `;`, `{`, `}`, `<`, `>`, `\`, um comentário, `url()`, `@import`, parêntese ou aspas sem fechar, ou com mais de 400 caracteres), para um nome de gancho fora do formato `--enchase-<palavras-em-minúsculas-com-hífen>`, para um "gancho" que na verdade é um token do tema (`--enchase-space-md`) e para um gancho da raiz que cita uma cor ou uma sombra do tema (esse vai em `colorHooks`).
- O `createTheme` confere de novo todo estilo que não saiu do `defineStyle`, porque um estilo pode chegar de um JSON ou atravessar a fronteira de um Server Component sem a marca de que já foi conferido. O que saiu do `defineStyle` é congelado e não é conferido outra vez.
- O contraste das cores depende da paleta final e não é conferido pelo `defineStyle`: rode `validateTheme(createTheme({ style: dense }))`, também com `brand`, no teste do seu estilo.
- O estilo é a base: o que quem usa passa ao `createTheme` (`shape`, `radius`, `fonts`, `motion`, `brand`, `light` e `dark`) vence o estilo, e o CSS da aplicação vence os dois.
- Para partir de um estilo pronto, espalhe-o: `defineStyle({ ...shadcn, defaults: { labelPlacement: 'floating' } })`.

## Idiomas e RTL

Os textos de acessibilidade vêm do `locale` do `UIProvider`. O padrão é inglês; `ptBR` acompanha o pacote, e `labels` sobrescreve textos avulsos:

```tsx
import { ptBR } from 'enchase/locales'

<UIProvider locale={ptBR} labels={{ closeModal: 'Fechar' }}>
  <App />
</UIProvider>
```

Um `locale` tem a forma `{ locale, dir, messages, experimental? }`; use `dir: 'rtl'` para línguas da direita para a esquerda. O CSS usa propriedades lógicas, e o que precisa espelhar (os ícones direcionais, a bolinha da chave, o entalhe dos rótulos flutuantes, a barra de progresso do toast) segue o atributo `dir` do documento ou de um ancestral, qualquer que seja a `lang`, por seletores de atributo que nenhuma etapa de build reescreve. Pôr `dir="rtl"` no `<html>` é com o app, e uma ilha `dir="ltr"` dentro de uma página RTL não é desespelhada. As chaves `pagination`, `previousPage`, `nextPage` (os textos da `Pagination`), `increaseValue` e `decreaseValue` (os botões do `NumberInput`), `removeTag` (o botão de remover da `Tag`), `selectRow` e `selectAllRows` (as caixas da seleção de linhas da `Table`), `expandRow`, `collapseRow` e `rowDetails` (os botões e o cabeçalho das linhas que expandem da `Table`), `noResults` e `showOptions` (a lista e o botão do `Combobox`), `previousMonth` e `nextMonth` (os botões de mês do calendário) e `openCalendar` e `chooseDate` (o botão e o diálogo do calendário do `DatePicker`) são opcionais num `locale` próprio: sem elas, valem as do inglês. O `locale` também decide como o `NumberInput` escreve e lê os números (`1.234,5` em `pt-BR`, `1,234.5` em `en`) e como o `DatePicker` escreve, lê e nomeia as datas (`28/10/2026` em `pt-BR`, `10/28/2026` em `en`), e a prop `locale` do `DatePicker` e a do `NumberInput`, uma tag como `en-GB` ou `de`, troca isso para um campo só, sem mudar os textos nem a direção; `useUIConfig().locale` devolve o código do idioma. A tag passa por uma só checagem, que vale para o provider e para a prop `locale` do `DatePicker` e do `NumberInput`: uma tag malformada (`en_US`, uma string vazia) e uma tag que o `Intl` do ambiente não conhece (`xx`, ou um idioma sem dados de ICU, como tudo que não é inglês num Node com `small-icu`) caem em `en`, sem erro, e uma região que o ambiente não conhece num idioma que ele conhece (`en-XX`) fica com o idioma. O servidor e o navegador só escrevem o mesmo número e a mesma data se os dois conhecem a tag: rode o servidor num Node com ICU completo (o das distribuições oficiais desde o Node 13) e use tags BCP 47 padrão, como `en-GB` (o WebKit não normaliza `en-UK`). O `dir` do `<html>` continua sendo do app.

Para acrescentar uma língua, escreva um `locale` seu: `messages` leva os textos dos componentes estáveis (as chaves opcionais caem no inglês) e `experimental` leva os das peças de `enchase/experimental` que têm texto próprio: `board`, `codeBlock`, `dateRangePicker`, `fileUpload`, `stepper` e `tableColumnResize`. Cada chave dessa seção é opcional e parcial, e o que faltar vale o inglês que cada peça traz dentro dela; a prop `labels` da peça ainda vence o `locale`. O `en` e o `ptBR` preenchem todos os textos de todas as peças.

```tsx
import { en, ptBR } from 'enchase/locales'
import type { Locale } from 'enchase/locales'

const espanol: Locale = {
  locale: 'es',
  dir: 'ltr',
  messages: { ...en.messages, closeModal: 'Cerrar' },
  experimental: {
    stepper: { steps: 'Pasos', stepOf: (position, total) => `Paso ${position} de ${total}` },
    board: { board: 'Tablero' }
  }
}

const meuPtBR: Locale = { ...ptBR, messages: { ...ptBR.messages, closeModal: 'Fechar janela' } }
```

A seção `experimental` segue as regras de experimental, peça por peça: as chaves e os textos dela podem mudar numa minor, e os textos de uma peça passam para `messages` quando ela é promovida. A língua dessas peças não sai da tag do `locale`: um `locale` seu com `locale: 'pt-BR'` e sem a seção deixa as peças em inglês, e quem escreveu o próprio `pt-BR` espalha a seção do pacote nele (`{ ...meuLocale, experimental: ptBR.experimental }`); sem `UIProvider`, ou com um provider sem `locale`, elas falam inglês.

## Responsividade

Os breakpoints seguem o Bootstrap 5 (mobile-first, `min-width`): `xs` 0, `sm` 576 px, `md` 768 px, `lg` 992 px, `xl` 1200 px e `xxl` 1400 px. Breakpoint se escreve `xxl`, também no `maxWidth` do `Container` (`sm`, `md`, `lg`, `xl`, `xxl` ou `full`); `2xl` e `3xl` são tamanhos de escala (fonte, espaço, raio), não breakpoints.

```tsx
<UIProvider breakpoints={{ md: '1000px' }}>
  <Layout breakpoint="md" navigationSections={sections}>...</Layout>
</UIProvider>
```

- `UIProvider breakpoints` sobrescreve qualquer valor e vale para os componentes e hooks.
- `Layout` e `Navbar` aceitam `breakpoint` (padrão `md`) e expõem `data-layout="compact"` ou `"wide"` na raiz, para você estilizar por atributo.
- `useBreakpoint()` devolve `{ current, up(name), down(name) }`.
- `Footer`, `Modal`, `toast` e `Breadcrumbs` se ajustam pela largura disponível, sem `@media`, e o `Grid` também enquanto `columns` for um número (o máximo de colunas, que ele reduz sozinho quando não cabem). O `Container` limita a largura pelo breakpoint escolhido em `maxWidth`.
- `Grid` aceita `columns` em objeto, com o número de colunas a partir de cada breakpoint, e `centerLastRow` (veja abaixo).

### Colunas do Grid por breakpoint

```tsx
<Grid columns={{ xs: 1, md: 2, lg: 4 }} gap="1rem" centerLastRow>
  {cards}
</Grid>
```

- É mobile first: o valor de um breakpoint vale dele para cima, e um breakpoint sem valor repete o menor que veio antes. Sem `xs`, a grade começa com uma coluna. Os números viram inteiros de pelo menos 1.
- Os breakpoints são os do `UIProvider` (`breakpoints` personalizado vale aqui também). As regras são CSS puro, geradas pelo `UIProvider`, então a coluna certa já vem no HTML do servidor, sem JavaScript e sem quadro errado antes da hidratação. Sem `UIProvider`, valem os breakpoints padrão.
- `centerLastRow` centraliza a última linha incompleta (os dois últimos cards de cinco em três colunas, por exemplo). Para isso o `Grid` vira uma linha flexível que quebra: cada célula tem a largura de uma coluna, as linhas cheias continuam alinhadas nas colunas e as células de uma linha têm a mesma altura. Vale com `columns` (número ou objeto); com `minColumnWidth` ele é ignorado, porque o número de colunas então depende da largura.
- O número `columns` e o `minColumnWidth` continuam como antes: o `Grid` reduz as colunas sozinho, sem `@media`.

### Celular e toque

Os componentes já cuidam do que é da biblioteca:

- Controles sem o brilho de toque e sem o atraso do toque duplo (`touch-action: manipulation`), e hover só em ponteiro fino.
- Campos com fonte de pelo menos 16 px em ponteiro de toque, para o iOS não dar zoom ao focar.
- Alturas com `dvh` (a barra de endereço do celular muda a altura útil), `env(safe-area-inset-*)` nos elementos fixos nas bordas (toast e gavetas) e `overscroll-behavior: contain` nas áreas rolantes internas (gavetas, corpo do modal, popover).
- O bloqueio de rolagem da página (`Modal`, gavetas) bloqueia também o encadeamento de rolagem.
- Textos longos quebram ou encolhem com reticências em vez de empurrar a página para o lado (nomes, e-mails sem espaços, rótulos traduzidos), e a inicial do avatar usa a letra inteira, inclusive emoji.
- A densidade `compact` baixa o alvo de toque a 32px em qualquer ponteiro: não a use em interface pensada para o dedo (veja "Densidade").

O que é do seu app, não da biblioteca: a meta `viewport` (use `viewport-fit=cover` para a área segura valer, e `interactive-widget=resizes-content` se quiser que o teclado virtual reduza o layout), a cor da barra de status (`theme-color`, uma por esquema de cor) e a fonte dos seus próprios campos.

## Movimento

O movimento é CSS (transições, `@starting-style`, `@keyframes` só para loops e `linear()` para molas), mais o hook interno `usePresence`, que mantém o elemento montado até a saída terminar, lendo a duração real do estilo calculado. Não há biblioteca de animação.

Quatro níveis de configuração, do mais amplo ao mais específico:

```tsx
<UIProvider motion={{ mode: 'auto', preset: 'subtle', recipes: { slide: { distance: 48 } } }}>
  <Modal animation={{ recipe: 'fade' }} open={open} onClose={close} />
  <Button animation={false}>Sem animação</Button>
</UIProvider>
```

1. `UIProvider motion`: `mode` (`auto` respeita `prefers-reduced-motion`; `never` desliga tudo), `preset` (`off`, `subtle`, `standard`, `expressive`) e `recipes` (`fade`, `pop`, `slide`, `press`, `lift`, `spin`, `shimmer`).
2. A prop `animation` de cada componente animado: `false` desliga; `{ recipe, from, tuning }` ajusta.
3. O tema: `createTheme({ motion: { duration, easing, distance } })` é validado, e duração acima de 300 ms vira aviso. `validateMotion` lista os avisos sem React. Cada mola vem no tema com a curva e a duração juntas: `--enchase-motion-spring-gentle` e `--enchase-motion-spring-gentle-duration` (300 ms, sem elasticidade), `-snappy` e `-snappy-duration` (300 ms, elasticidade 0,15) e `-bouncy` e `-bouncy-duration` (400 ms, elasticidade 0,3). A curva toca inteira nessa duração, então o overshoot não muda quando o componente a usa. Troque no tema com `createTheme({ motion: { spring: { snappy: { duration: '240ms', bounce: 0.2 } } } })`; o aviso de duração acima de 300 ms vale para `gentle` e `snappy`, e `bouncy` tem até 400 ms. `spring()` gera a curva a partir de `{ stiffness, damping, mass }` ou `{ duration, bounce }`, e `timedSpring({ duration, bounce })` a faz caber exatamente numa duração em segundos.
4. O seu CSS: cada componente lê variáveis `--enchase-<componente>-duration`, `-ease`, `-distance` e outras.

| Componente | Variáveis (prefixo `--enchase-<componente>`) |
| --- | --- |
| `modal` | `-duration` (padrão: `--enchase-motion-spring-gentle-duration`), `-exit-duration` (metade da entrada), `-distance`, `-dx`, `-dy`, `-scale`, `-ease`, `-fade-ease`, `-exit-ease` |
| `sidebar` | `-duration`, `-exit-duration`, `-distance`, `-dx`, `-dy`, `-ease`, `-label-duration`, `-width`, `-width-collapsed`, `-item-duration`, `-item-scale`, `-indicator-duration`, `-stagger`, `-item-offset` |
| `navbar` | `-duration`, `-exit-duration`, `-distance`, `-dx`, `-dy`, `-ease`, `-stagger`, `-item-offset` |
| `toast` | `-duration` (padrão: `--enchase-motion-spring-snappy-duration`), `-exit-duration`, `-distance`, `-dx`, `-dy`, `-ease`, `-fade-ease`, `-exit-ease`, `-lifetime` |
| `tooltip` | `-duration`, `-scale`, `-ease` |
| `popover` | `-duration` (padrão: `--enchase-motion-spring-snappy-duration`), `-exit-duration`, `-scale`, `-ease`, `-max-width`, `-max-height` |
| `button`, `theme-toggle` | `-duration`, `-scale`, `-distance`, `-ease` |
| `card` (e `CardButton`, `CardLink`) | `-duration`, `-distance`, `-ease` |
| `loading` | `-duration`, `-ease` |
| `skeleton` | `-duration`, `-ease` |
| `checkbox`, `radio-group` | `-duration`, `-scale`, `-ease` |
| `accordion` | `-duration`, `-distance`, `-ease` |
| `icon-swap` | `-duration`, `-ease`, `-rotate` |
| `input`, `textarea`, `number-input`, `select`, `switch`, `tabs`, `pagination`, `link`, `breadcrumbs`, `footer`, `app-bar`, `alert` | `-duration`, `-ease` |

`-dx` e `-dy` são a direção da entrada (-1, 0 ou 1) e `-distance` o quanto ela anda; em RTL o `-dx` inverte. Com `prefers-reduced-motion: reduce`, o deslocamento e a escala somem e o fade continua; os loops viram pulso de opacidade.

O recolher da `Sidebar` permanente anima a largura (`inline-size`) e é a única animação de layout do pacote, escolhida por custo baixo medido (cerca de 1,5 ms de layout por quadro com 300 parágrafos). A raiz leva `data-state` com `expanded`, `collapsing`, `collapsed` ou `expanding`.

## Customização por CSS

Toda raiz aceita `className` e `style`, e a classe de quem usa vence a da biblioteca. As partes têm `data-slot="<componente>-<parte>"` (`modal-panel`, `sidebar-item`) e os estados aparecem em `data-state`, `data-variant`, `data-size` e afins; estilize por esses atributos, não pelos nomes de classe internos.

```css
[data-slot='modal-panel'][data-state='entering'] {
  transform: translateY(24px);
}
```

O anel de foco, a largura das bordas, as camadas de estado, o halo dos controles de seleção, a área de toque, a entrelinha e o espaçamento entre letras saem de variáveis do tema (experimentais até a versão 1.0), que você muda no `:root` ou em qualquer trecho da página. Os componentes só leem essas variáveis:

| Variável | Padrão | O que controla |
| --- | --- | --- |
| `--enchase-focus-width` | `2px` | espessura do anel de foco |
| `--enchase-focus-offset` | `2px` | distância do anel ao elemento |
| `--enchase-focus-offset-inset` | `-2px` | distância do anel dentro de um contêiner (abas, acordeão, tabela) |
| `--enchase-focus-offset-selector` | `3px` | distância do anel no checkbox, no radio e na chave |
| `--enchase-focus-color` | a cor `primary` | cor do anel; sem valor, o anel segue o `primary` do trecho da página |
| `--enchase-border-width` | `1px` | bordas e divisores |
| `--enchase-border-width-strong` | `2px` | bordas do checkbox, do radio e da chave, e do campo em foco |
| `--enchase-state-hover` | `0.08` | força da camada de hover de botões, abas, acordeão, paginação, itens de menu, opções e links |
| `--enchase-state-pressed` | `0.1` | força da camada ao pressionar |
| `--enchase-state-row-hover` | `0.06` | força do hover de uma linha da tabela |
| `--enchase-state-disabled-container` | `0.12` | contorno de um campo e fundo de um botão desabilitados |
| `--enchase-state-disabled-content` | `0.38` | borda e marca do checkbox, do radio e da chave desabilitados |
| `--enchase-halo-size` | `10px` | halo do checkbox e do radio ao passar o mouse e ao pressionar |
| `--enchase-halo-size-switch` | `0.5rem` | halo da bolinha da chave |
| `--enchase-hit-size` | `40px` | área de toque dos controles de formulário (linha do checkbox, do radio e da chave, botões do campo numérico e do campo de senha, links do menu da navbar, fechar do modal e do toast) |
| `--enchase-hit-size-lg` | `44px` | área de toque dos botões que abrem, fecham ou recolhem uma navegação (menu, tema, recolher a barra lateral, sair) |
| `--enchase-line-height-none`, `-tight`, `-snug`, `-normal`, `-relaxed` | `1`, `1.2`, `1.4`, `1.5`, `1.6` | entrelinha dos componentes: `none` nos selos e na paginação, `tight` nos botões e nas abas, `snug` no acordeão, `normal` nos avisos e nas áreas de texto, `relaxed` no corpo do diálogo |
| `--enchase-letter-spacing-tight`, `-control` | `-0.01em`, `0.01em` | espaçamento entre letras: `tight` na marca e no logo da navbar, `control` nos botões |

As camadas de estado são a fração (de 0 a 1) da cor do elemento que se mistura com o fundo: `--enchase-state-hover: 0.16` dobra o hover. Um halo de `0` desliga o halo. A área de toque nunca fica abaixo de 24px (WCAG 2.5.8), mesmo que a variável peça menos, e o espaço que o campo de senha e o campo numérico reservam para os botões de dentro acompanha a variável. O foco precisa continuar visível (contraste de pelo menos 3:1 com o fundo). O `validateTheme` confere o `primary`, mas não uma `--enchase-focus-color` sua.

Cada componente também lê ganchos próprios, `--enchase-<data-slot>-<propriedade>`, opcionais e experimentais até a versão 1.0. O nome é o `data-slot` da parte mais a propriedade (e o tamanho ou a variante, quando há mais de um): `data-slot="switch-thumb"` e `size` dão `--enchase-switch-thumb-size`. O tema não os declara, a não ser os que o `style` escolhido muda. Sem valor, o componente usa o padrão, e um padrão que aponta para um token do tema (como `--enchase-radius-md`) continua seguindo uma sobrescrita desse token. A lista completa, com o padrão e a propriedade de cada um, está em [API.md](API.md#css-hooks) e é gerada do CSS dos componentes, então não sai de sincronia.

```css
:root {
  --enchase-button-padding-inline-md: 1rem;
  --enchase-button-font-weight: 500;
  --enchase-checkbox-box-size: 16px;
  --enchase-switch-track-width: 2rem;
  --enchase-switch-thumb-size: 1rem;
  --enchase-switch-thumb-scale-off: 1;
  --enchase-input-padding-inline: 0.75rem;
}
```

O que depende de uma medida acompanha sozinho: o traço do checkbox, o ponto do radio e o curso da bolinha da chave seguem o tamanho de cada um; o recuo da mensagem do checkbox e da chave segue o tamanho da caixa ou da trilha mais o vão; o rótulo flutuante dos campos sobe metade de `--enchase-input-height` e segue o padding do texto; e o espaço que os campos de senha e numérico reservam para os botões de dentro segue `--enchase-hit-size`. Os seis campos (texto, área de texto, número, seleção, combobox e data) dividem os ganchos `--enchase-input-*`, e o canto do campo e o do contorno dele saem do mesmo gancho. A tipografia dos rótulos flutuantes fica fixa, porque o entalhe do contorno depende dela.

Os ganchos de cor (`--enchase-alert-background-info`, `--enchase-badge-color-success`, `--enchase-table-header-background`) caem no papel de cor do tema, então seguem o modo claro e o escuro sozinhos. Para um valor que muda por modo, declare o gancho dentro do seletor do modo, junto das cores (`:root, [data-theme='light'] { ... }` e `[data-theme='dark'] { ... }`): um gancho declarado só no `:root` e escrito como `var(--enchase-color-surface)` acompanha o modo do documento, mas numa ilha `data-theme` de outro modo (um `div` aninhado) continua com as cores do documento, porque o alias é resolvido onde é declarado.

O espaço, o tamanho, a cor e a sombra das barras e da navegação (`Navbar`, a barra do topo do `Layout`, `Sidebar`, `Breadcrumbs`, `Pagination`, `Footer`, a marca e o usuário da sidebar) saem de ganchos do mesmo jeito, como `--enchase-navbar-bar-height`, `--enchase-sidebar-item-control-height` ou `--enchase-pagination-control-color-current`. O indicador deslizante da `Sidebar` pinta com `--enchase-sidebar-indicator-background`, que segue a cor do item atual (`--enchase-sidebar-item-control-background-current`), e a largura dele acompanha `--enchase-sidebar-nav-padding-inline`. A altura do link do menu horizontal da `Navbar` é `--enchase-navbar-menu-link-height` (dentro do piso de 24px; sem o gancho, a área de toque do tema), o padding do fim do item da `Sidebar` é `--enchase-sidebar-item-control-padding-inline-end` (cai no gancho dos dois lados), o peso da página atual da `Pagination` é `--enchase-pagination-control-font-weight-current` (cai no peso de todas as páginas), o espaço entre as abas da `Tabs` é `--enchase-tabs-list-gap` (`normal`: as abas se tocam) e o padding inline do `Footer` é `--enchase-footer-padding-inline` (`0` por padrão).

Os controles seguem o mesmo padrão: `Button` tem ganchos de cor por variante e por estado (`--enchase-button-background-primary`, `--enchase-button-color-outline-hover`, `--enchase-button-shadow-primary-hover`), os seis campos dividem os ganchos `--enchase-input-*` (`--enchase-input-outline-border-color`, `--enchase-input-label-color-focus`, `--enchase-input-error-color`) e quatro ganchos de fundo (`--enchase-input-field-background` e o mesmo com `-hover`, `-focus` e `-disabled`, todos `transparent` por padrão: o fundo de hoje; o de hover só vale com ponteiro de mouse, e o fundo é pintado no elemento nativo, ou no contêiner do campo no `Combobox`), mais os quatro da variante `filled` (`--enchase-input-field-background-filled` e o mesmo com `-hover`, `-focus` e `-disabled`) e os três da marca de campo obrigatório (`--enchase-input-required-color`, `--enchase-input-required-gap` e `--enchase-input-required-display`), e `Checkbox`, `RadioGroup` e `Switch` expõem as cores da caixa, do ponto e do rótulo. As mensagens do `Checkbox` e do `Switch` leem as cores dos campos (`--enchase-input-error-color` e `--enchase-input-helper-color`), e o tamanho, o peso e o vão até o rótulo vêm de ganchos de cada um (`--enchase-checkbox-error-font-size`, `--enchase-switch-helper-font-size`, `--enchase-checkbox-field-gap`). As camadas de hover, pressionado e desabilitado são misturas das cores do tema com os tokens `--enchase-state-*`, então mudam pelos tokens, não por ganchos. A exceção é a sombra da bola da `Switch`: ela tem um gancho em repouso (`--enchase-switch-thumb-shadow`) e um por estado sob o ponteiro (`--enchase-switch-thumb-shadow-hover` e `-active` desligada, `-checked-hover` e `-checked-active` ligada), cujo padrão é o halo de hoje, para um estilo sem halo (`--enchase-halo-size-switch: 0`) manter a sombra da bola. A cor da borda da caixa desmarcada do `Checkbox` sob o ponteiro é `--enchase-checkbox-box-border-color-hover` (a de repouso, sem o gancho), o fundo do círculo marcado do `RadioGroup` é `--enchase-radio-group-control-background-checked` (transparente) e o `SegmentedControl` lê o padding do trilho (`--enchase-segmented-control-padding`), o canto do item (`--enchase-segmented-control-item-radius`) e a sombra do item selecionado (`--enchase-segmented-control-item-shadow-selected`), todos sem efeito por padrão. Sob o ponteiro, o fundo do trilho da `Switch` (`--enchase-switch-track-background-hover` desligada e `--enchase-switch-track-background-checked-hover` ligada), o fundo da caixa marcada do `Checkbox` (`--enchase-checkbox-box-background-checked-hover`), a borda do círculo desmarcado e o fundo do círculo marcado do `RadioGroup` (`--enchase-radio-group-control-border-color-hover` e `--enchase-radio-group-control-background-checked-hover`) e, no `Slider`, a largura da borda do botão em hover e em arrasto (`--enchase-slider-thumb-border-width-hover` e `-active`) e o fundo da parte preenchida em hover (`--enchase-slider-range-background-hover`) têm gancho próprio, que cai no valor de repouso do componente: um estilo sem halo dá o feedback do hover pela cor ou pela borda, e o estado desabilitado continua sem hover. O raio do trilho e o dos itens do `SegmentedControl` têm gancho nos tamanhos pequeno e grande (`--enchase-segmented-control-radius-sm` e `-lg`, `--enchase-segmented-control-item-radius-sm` e `-lg`), que caem nos ganchos sem tamanho (o médio os segue), e o padding inline do `Button` ghost tem um gancho por tamanho (`--enchase-button-padding-inline-ghost-sm`, `-md` e `-lg`), que cai no `--enchase-button-padding-inline-ghost`. No calendário do `DatePicker`, o miolo do dia tem tamanho próprio (`--enchase-date-picker-calendar-day-inner-size`, que sem o gancho segue o tamanho da célula, com o piso de 24px) e o cabeçalho tem altura própria (`--enchase-date-picker-calendar-header-height`, `auto` por padrão: o botão de navegação mais a linha). O fundo da opção escolhida do `Combobox` é `--enchase-combobox-option-background-selected` (transparente por padrão), e a camada de hover, de pressionado e da opção ativa pelo teclado continua por cima dele, como na opção marcada do `Select`. O `Link` herda a entrelinha do texto ao redor, e `--enchase-link-line-height` a troca (o padrão é `inherit`, então nada muda sem o gancho): um link avulso de 14px com `1.7143` fica com 24px de altura, o piso do alvo.

O `Badge` não tem borda, e o separador do cabeçalho da `Table`, a linha do cabeçalho do calendário do `DatePicker` e o fim do cabeçalho e o começo do rodapé do `Drawer` também não. Cada um tem três ganchos, de estilo, de largura e de cor, e só desenha com o estilo definido: o padrão é estilo `none`, largura `0` e a cor do texto, para o visual de sempre não mudar (`--enchase-badge-border-style`, `--enchase-badge-border-width` e uma cor por variante, como `--enchase-badge-border-color-primary`; `--enchase-table-header-border-style-end`, `-width-end` e `-color-end`; `--enchase-date-picker-calendar-header-border-style`, `-width` e `-color`; `--enchase-drawer-header-border-style-end`, `-width-end` e `-color-end`; `--enchase-drawer-footer-border-style-start`, `-width-start` e `-color-start`). A cor da borda do `Alert` ganha um gancho por tipo (`--enchase-alert-border-color-info`, `-success`, `-warning` e `-error`), que cai no `--enchase-alert-border-color`. O fundo do gatilho do `Accordion` é `--enchase-accordion-trigger-background`, o da linha selecionada da `Table` sob o ponteiro é `--enchase-table-row-background-selected-hover` (a camada de hover continua por cima) e o tamanho do dia do calendário é `--enchase-date-picker-calendar-day-size`, que sem o gancho segue `--enchase-hit-size`, e o piso de 24px vale também para ele. O painel do `Accordion` não tem padding em cima, e `--enchase-accordion-panel-padding-block-start` (`0` por padrão) o dá. O `Divider` não tem margem, e `--enchase-divider-margin-block` (na horizontal) e `--enchase-divider-margin-inline` (na vertical), `0` por padrão, a dão.

O CSS vem em duas variantes. Importe uma delas, nunca as duas:

- `enchase/styles.css`: o layout (tamanho, padding, raio) usa `:where()` e sempre perde para a sua classe. Cores, borda e hover só são vencidos se o seu CSS carregar depois.
- `enchase/styles.layer.css`: o mesmo conteúdo em `@layer enchase`, com a ordem `@layer enchase-theme, enchase-base, enchase;`. Qualquer CSS seu sem camada vence em qualquer ordem. Combine com `<ColorModeProvider cssLayer="enchase-theme">`.
- `enchase/theme.css`: as variáveis do tema padrão como arquivo, para tê-las na primeira resposta do servidor sem esperar JavaScript. Um tema personalizado continua indo em `ColorModeProvider theme`.

### Só o CSS dos componentes que você usa

`enchase/css/<nome>.css` é o CSS de um componente só (`button.css`, `button-link.css`, `date-picker.css`): as regras de `enchase/styles.css`, cortadas por componente, para o app que usa poucos componentes carregar menos CSS. Um componente pode precisar do CSS de outros, e o `enchase/css/index.json` diz quais. Para cada componente, a chave é o nome do arquivo sem `.css` e o valor tem:

| Campo | O que é |
| --- | --- |
| `file` | O nome do arquivo em `enchase/css/`. |
| `needs` | Os componentes cujo CSS vem antes, na ordem de importar (`button-link` precisa de `icon`, `button` e `visually-hidden`). |
| `files` | Os módulos CSS de `src/` que formam o arquivo, na ordem que têm em `styles.css`. |
| `bytes`, `gzip` | O tamanho do arquivo, cru e em gzip. |

Para vários componentes, importe a união dos `needs` e dos próprios componentes, na ordem do mapa (a ordem das chaves de `components` é a de `styles.css`):

```ts
import 'enchase/css/icon.css'
import 'enchase/css/button.css'
import 'enchase/css/visually-hidden.css'
import 'enchase/css/button-link.css'
import 'enchase/theme.css'
```

Para pôr os arquivos numa camada, declare a ordem e importe cada um com `layer(enchase)`:

```css
@layer enchase-theme, enchase-base, enchase;
@import 'enchase/css/button.css' layer(enchase);
```

Use esses arquivos ou `enchase/styles.css`, nunca os dois, e deixe o `enchase/theme.css` para o tema. O `enchase/styles.css` continua o mesmo arquivo de antes, e os arquivos de `enchase/css/`, todos juntos, têm as regras dele, cada arquivo com as regras na ordem que elas têm lá (uma declaração pode ficar em outro lugar dentro de uma regra); o `npm run build:lib` confere isso.

Cada arquivo de `enchase/css/`, o `enchase/styles.css` e o `enchase/styles.layer.css` declaram `--enchase-stylesheet: 1` em `:root`, e o `enchase/theme.css` não. Em desenvolvimento, uma vez por página, o `ColorModeProvider` e o `UIProvider` leem essa variável com `getComputedStyle`, depois que a página carregou (um CSS que chega por `<link>` não fica de fora), e, se ela vier vazia, mostram um único aviso `[enchase]` dizendo o que importar: o `enchase/styles.css`, ou os arquivos de `enchase/css/` que o `enchase/css/index.json` lista para os seus componentes. A checagem sai do build de produção e fica quieta no jsdom e no happy-dom, porque os testes de um app costumam não carregar CSS. Um app que usa o tema com CSS próprio e nenhum componente estilizado pode ignorar o aviso, ou importar um arquivo qualquer de `enchase/css/`. Um app que importa os arquivos de `enchase/css/` só em rotas carregadas depois (com `lazy`) também recebe o aviso na primeira página, porque a checagem roda uma vez: importe um deles na entrada do app, como o `enchase/css/visually-hidden.css`, e o aviso some.

### Overlays dentro de um trecho da página

`Modal`, `ConfirmModal`, `Drawer`, `Popover`, `Menu`, a lista do `Combobox`, o calendário do `DatePicker`, `Tooltip`, o `Loading` com `overlay` e a região de notificações do `ToastProvider` renderizam num portal no `<body>`. As variáveis do tema chegam até eles, porque são declaradas em `:root` e em `[data-theme]`, mas uma variável que você muda num elemento do app (uma ilha com `data-theme="dark"`, um `div` com ganchos `--enchase-*` próprios) não chega, porque a herança segue a árvore do DOM e o portal está no `body`. A prop `container`, um elemento ou uma função que o devolve, monta o overlay dentro desse elemento, que passa a herdar as variáveis dele (a região de notificações dentro da página continua alcançável quando um modal deixa o resto da página inerte):

```tsx
const [island, setIsland] = useState<HTMLElement | null>(null)

return (
  <section data-theme="dark" ref={setIsland}>
    <Modal open={open} onClose={close} title="Settings" container={island}>
      ...
    </Modal>
  </section>
)
```

Com `container` nulo, ou com a função devolvendo `null`, o overlay cai no `body`; a função roda só no cliente, nunca no servidor. Os overlays são `position: fixed`. Um ancestral do contêiner com `transform`, `filter` ou `contain` vira o bloco de contenção, e a biblioteca posiciona o overlay em relação a ele, então o overlay continua ao lado do gatilho e o acompanha quando a página ou o contêiner rola; mas esse ancestral também corta o overlay quando tem `overflow` diferente de `visible`, e então o overlay vira para o outro lado ou encolhe para o espaço que tem dentro dele, e um que cria contexto de empilhamento (`z-index`, `opacity`, `isolation`) prende o `z-index` do overlay dentro dele. O painel de um `Modal` e o de um `Drawer` não têm nenhuma dessas propriedades, então um overlay com `container` dentro de qualquer um dos dois é posicionado em relação à janela e não é cortado pelo painel, e isso vale seja um elemento ou uma função que devolve um elemento montado depois da primeira renderização (a `ref` do corpo do diálogo ou do drawer, por exemplo), e o overlay pode sair do painel. Quando o overlay precisa sair de uma caixa que corta, escolha um contêiner fora dela: o padrão, `<body>`, é o mais seguro. O mesmo vale para o que o `data-theme` não resolve: um gancho declarado no `:root` como `var(--enchase-color-surface)` continua com as cores do documento, porque o alias é resolvido onde é declarado (veja acima).

## Ejetar um componente

Quando os ganchos de CSS, os estilos e as props não bastam, `enchase eject` copia o código de um componente para o seu projeto, e dali em diante o código é seu:

```bash
npx enchase eject Button Tabs     # copia para src/enchase
npx enchase eject --list          # os componentes que podem ser ejetados, e os arquivos de cada um
npx enchase eject --diff Button   # o que mudou, em cada lado, desde que você ejetou
```

A cópia leva o componente e o que só ele usa (hooks, utilitários, o CSS Module, tokens, movimento e posicionamento). O que o pacote já exporta continua nele, e a cópia importa de `enchase`: os outros componentes, `useUIConfig`, os tipos e os ícones (`enchase/icons`), então mantenha o `enchase` instalado. Os arquivos mantêm o layout da biblioteca (`Button` vai para `src/enchase/components/common/Button/index.tsx`), e o comando imprime o caminho para importar. A entrada de cada cópia começa com `'use client'`, o CSS lê os mesmos `--enchase-*` do tema, e o bundler precisa tratar `*.module.css`.

`UIProvider`, `ColorModeProvider`, `ToastProvider`, os estilos e o tema não são ejetáveis: guardam o estado que tudo compartilha, ou são dados. A cópia e o pacote dividem uma instância só dos contextos e da pilha de overlays, da trava de rolagem e do último elemento usado (em `globalThis`, com chaves `enchase.<nome>.v1`), então um `Menu` ejetado dentro de um `Popover` do pacote ainda fecha com Esc de cima para baixo.

Nada atualiza uma cópia. Depois de subir o `enchase`, `--diff` compara cada arquivo com a biblioteca instalada agora e com a versão que você ejetou (registrada em `enchase.eject.json`) e diz quem mudou: `library` (só a biblioteca: `eject --force` traz a nova), `yours`, `both` (junte à mão, com o diff impresso), `new` e `missing`. O comando sai com 1 quando a biblioteca mudou um arquivo. `--force` troca o seu arquivo pelo da biblioteca: faça commit antes.

O código é MIT e o aviso viaja com as cópias: o comando grava `LICENSE` ao lado delas, junto de `enchase.eject.json`; guarde os dois. Uma cópia é código seu: o contrato de acessibilidade vale para o que o pacote publica e não para ela, e um problema nela vale quando reproduz com o componente da biblioteca. O recurso é estável desde a 0.20: os comandos, as opções e o formato do `enchase.eject.json` são API pública, e o layout dos arquivos de um componente não é; o [EJECT.md](EJECT.md) tem o resto (o que o eject promete e o que não promete, entre outras coisas), em inglês.

## Hooks sem markup

Quando o markup precisa ser seu, cinco componentes têm um hook que entrega o comportamento deles (o estado, o teclado, os papéis e os atributos ARIA) e nada do markup nem do CSS: `useTabs`, `usePagination`, `useSegmentedControl`, `useAccordion` e `useSlider`, cada um na sua entrada (`enchase/headless/tabs`, `enchase/headless/pagination`, `enchase/headless/segmented-control`, `enchase/headless/accordion` e `enchase/headless/slider`). Os componentes do pacote usam esses mesmos hooks, e eles são API estável desde a 0.20.

```tsx
'use client'

import { useTabs } from 'enchase/headless/tabs'

const items = [{ value: 'um' }, { value: 'dois' }]

export const MinhasAbas = () => {
  const tabs = useTabs({ items })

  return (
    <div>
      <div {...tabs.getListProps({ 'aria-label': 'Seções' })}>
        {items.map((item) => (
          <button key={item.value} {...tabs.getTabProps(item.value)}>
            {item.value}
          </button>
        ))}
      </div>

      {items.map((item) => (
        <div key={item.value} {...tabs.getPanelProps(item.value)}>
          Painel {item.value}
        </div>
      ))}
    </div>
  )
}
```

Cada hook devolve o estado e um getter por parte (`getTabProps(value, props?)`, `getPageProps(page, props?)`): você espalha o resultado no seu elemento e passa as suas props no segundo argumento, onde os seus handlers rodam primeiro (e o do hook roda depois, mesmo que o seu chame `preventDefault()`), o seu `ref` é mantido e o seu `id` vence. O estado que o seu CSS precisa (`data-state`, `data-open`) é seu: o hook devolve o estado e você escolhe o atributo. A entrada começa com `'use client'`, não traz CSS nem componente e não lê o `UIProvider`, então todo texto de rótulo é seu, e a direção (RTL) vem do `dir` de um elemento acima. Os caminhos antigos, `enchase/experimental/<nome>`, continuam funcionando como aliases deprecados (o editor e o `tsc` avisam) e saem na 1.0; o [HEADLESS.md](HEADLESS.md), em inglês, tem as regras e um exemplo de cada hook.

## Experimental

`enchase/experimental/<nome>` também guarda componentes novos, ainda fora da API estável, e não só os aliases deprecados dos hooks acima: a forma deles ainda pode mudar fora do semver. O [VERSIONING.md](VERSIONING.md), em inglês, tem as regras. Hoje tem oito componentes, o `Board`, um quadro kanban, o `CodeBlock`, um bloco de código com botão de copiar, o `DateRangePicker`, um campo de período, o `EmptyState`, o bloco para quando não há nada a mostrar, o `FileUpload`, um campo para escolher arquivos, o `Stepper`, o indicador de um processo em etapas, a `Timeline`, uma lista de acontecimentos em ordem, e a `Tree`, uma árvore de itens que abrem e fecham, e dois hooks, o `useTableColumnResize`, que deixa redimensionar as colunas de uma `Table`, e o `useTableVirtualRows`, que desenha só as linhas de uma `Table` longa que estão à vista. O `Board`:

```tsx
'use client'

import { Board } from 'enchase/experimental/board'

const colunas = [
  { id: 'fazer', title: 'A fazer' },
  { id: 'feito', title: 'Feito' }
]

const cartoes = [
  { id: '1', columnId: 'fazer' },
  { id: '2', columnId: 'feito' }
]

const salvarPosicaoDoCartao = (id: string, to: { columnId: string; index: number }) => fetch(`/api/cartoes/${id}`, { method: 'PATCH', body: JSON.stringify(to) })

export const MeuQuadro = () => (
  <Board
    columns={colunas}
    items={cartoes}
    getItemLabel={(cartao) => `Cartão ${cartao.id}`}
    renderCard={(cartao) => <span>Cartão {cartao.id}</span>}
    onMove={({ item, to }) => salvarPosicaoDoCartao(item.id, to)}
  />
)
```

O `Board` é controlado: nunca reordena `items` por conta própria, e chama `onMove` exatamente uma vez por movimento, quando o cartão é solto na posição nova, nunca enquanto está só sendo arrastado por cima de outro lugar. Trate essa chamada como o momento de persistir o movimento, mesmo que em um servidor, e atualize `items` de acordo; se `items` não mudar, o cartão volta para onde estava. `sortable` (`true` por padrão) permite reordenar dentro de uma coluna; com `false`, um movimento só troca de coluna, e o cartão sempre cai no fim da coluna de destino. `readOnly` desliga a alça, o arrasto e o menu de mover, e deixa o quadro como uma lista só de leitura. Uma coluna aceita `description`, desenhada sob o título, e `renderEmpty` troca o texto da coluna sem cartões. O menu de mover nomeia cada coluna pelo `label`, ou pelo `title` quando ele é texto, então dê um `label` à coluna cujo título não é texto simples; com `sortable={false}`, o menu não lista a coluna em que o cartão já está.

A alça de cada cartão é um botão: espaço ou Enter pega o cartão, as setas movem (para cima e para baixo dentro da coluna, para a esquerda e para a direita para a coluna anterior ou a próxima, espelhadas com `dir="rtl"`), Home e End vão para o topo ou o fim da coluna, espaço ou Enter solta de novo, e Esc cancela. Um menu por cartão, "Mover {cartão} para", move do mesmo jeito sem nenhum arrasto, que é também o que o critério 2.5.7 (Movimentos de Arrastar) da WCAG 2.2 exige de toda interface com arrastar-e-soltar.

O `DateRangePicker`, de `enchase/experimental/date-range-picker`, é um campo de período com um calendário só, o filtro que a maioria das telas administrativas pede. O valor é `{ start, end }`, cada um um texto `YYYY-MM-DD`, o mesmo do `DatePicker`, ou `null`, e o intervalo está sempre em ordem. O clique no calendário segue uma regra só: sem nenhuma data, ou com as duas já escolhidas, a data começa um intervalo; com só o início escolhido, uma data igual ou posterior fecha o intervalo e uma anterior vira o novo início. A digitação vai por campo: o primeiro troca o início (o intervalo recomeça se o início novo for depois do fim) e o segundo troca o fim (o intervalo recomeça se o fim novo for antes do início). Um intervalo pode atravessar dias desabilitados, que nunca são início nem fim. O campo é um grupo com dois campos de texto ("Data inicial" e "Data final" com o `ptBR`, "Start date" e "End date" sem locale, ou os textos da seção `experimental.dateRangePicker` do `locale` do provider ou da prop `labels`) e um botão que abre o calendário, que fecha quando o intervalo se completa; o foco volta ao botão e uma região viva anuncia o período. `startName` e `endName` enviam as duas datas em um formulário, e o campo volta ao `defaultValue` quando o formulário é limpo. Como o `Board`, as props, os ganchos de CSS e o teclado dele ainda podem mudar em uma minor.

O `EmptyState`, de `enchase/experimental/empty-state`, é o bloco para quando não há nada a mostrar: uma lista vazia, uma busca sem resultado, uma coluna sem cartões. Recebe um `title` e, se quiser, `description`, `icon` e `actions`, em três tamanhos, centralizado ou alinhado ao início. O título é um `p`, a não ser que `titleAs` peça um título de seção, e o bloco não tem papel próprio: passe `role="status"` quando ele aparecer em resposta a uma ação de quem usa, como um filtro.

```tsx
import { EmptyState } from 'enchase/experimental/empty-state'
import { Button } from 'enchase'

<EmptyState title="Nenhum pedido com esses filtros" description="Mude a busca ou a situação para ver outros pedidos." actions={<Button variant="outline">Limpar filtros</Button>} />
```

O `FileUpload`, de `enchase/experimental/file-upload`, é um campo para escolher arquivos: uma área de soltar sobre um campo de arquivo nativo, e a lista do que foi escolhido. Ele não envia nada pela rede, então o envio é do app: leia os arquivos em `onValueChange`, ou no formulário quando o campo tem `name`. O valor é uma lista de `File`, controlada com `value` ou não com `defaultValue`. `accept` (o formato do atributo nativo), `maxSize` (em bytes, por arquivo) e `maxFiles` valem tanto para o diálogo quanto para os arquivos soltos, e `onReject` recebe cada arquivo recusado com o motivo `type`, `size` ou `count`. Sem `multiple`, escolher de novo troca o arquivo. O input é o controle de verdade, então fica na ordem do Tab e leva o nome do `label`, e uma região viva diz o que entrou e o que foi recusado, na língua da seção `experimental.fileUpload` do `locale` do provider (inglês sem um) e `labels` troca qualquer texto. Como os outros, as props, os ganchos de CSS e os nomes de `data-slot` ainda podem mudar numa versão menor.

```tsx
import { FileUpload } from 'enchase/experimental/file-upload'

<FileUpload label="Anexos" name="anexos" accept="image/*,.pdf" maxSize={2_000_000} multiple />
```

O `Stepper`, de `enchase/experimental/stepper`, é o indicador de um processo em etapas, como um cadastro, um checkout ou uma importação: mostra as etapas, qual é a atual, quais já passaram e quais ainda faltam. Ele não desenha o conteúdo de cada etapa nem os botões Voltar e Avançar, que são do app: o app guarda a etapa atual e a passa em `value`. As etapas antes dela são concluídas, e uma etapa com `error` fica marcada em qualquer posição. É um `<nav>` com uma lista ordenada, a etapa atual leva `aria-current="step"`, e o estado de cada etapa também é escrito em texto para leitores de tela, não só em cor e ícone. Ele é só leitura até receber `onValueChange`: aí as etapas concluídas viram botões que levam de volta a elas, na ordem natural do Tab, e `linear={false}` deixa escolher também as etapas a fazer. Em um contêiner estreito os rótulos das etapas que não são a atual somem, sem script, e o texto "Etapa 2 de 4" entra no lugar. Os textos vêm da seção `experimental.stepper` do `locale` do provider (inglês sem um), e `labels` os troca. Como os outros, as props, os ganchos de CSS e os nomes de `data-slot` dele ainda podem mudar em uma minor.

```tsx
'use client'

import { useState } from 'react'
import { Stepper } from 'enchase/experimental/stepper'

const steps = [
  { value: 'cart', label: 'Carrinho' },
  { value: 'shipping', label: 'Entrega', description: 'Para onde vai' },
  { value: 'payment', label: 'Pagamento', optional: true }
]

export const CheckoutProgress = () => {
  const [step, setStep] = useState('shipping')

  return <Stepper ariaLabel="Compra" steps={steps} value={step} onValueChange={setStep} />
}
```

A `Timeline`, de `enchase/experimental/timeline`, é uma lista vertical de acontecimentos em ordem: o histórico de um pedido, uma trajetória profissional, a atividade de uma conta. Cada item leva um `title` e, se quiser, `time`, `description`, `icon`, `tone`, `current` e um `content` livre. Não tem interação, estado nem animação: é um `<ol>` com um `<li>` por item, nada nela recebe o foco, e o item `current` leva `aria-current="true"`. O marcador e o conector são decorativos, e o `tone` só colore o marcador, então o texto sempre diz tudo. Com `layout="split"` o tempo fica numa coluna antes do trilho e, num contêiner mais estreito que 30rem, ela vira o layout empilhado sozinha, por consulta de contêiner, sem script. Como as outras, as props, os ganchos de CSS e os nomes de `data-slot` ainda podem mudar numa minor.

```tsx
import { Timeline } from 'enchase/experimental/timeline'

import type { TimelineItem } from 'enchase/experimental/timeline'

const items: TimelineItem[] = [
  { value: 'placed', title: 'Pedido feito', time: '9h41', description: 'Recebemos o seu pedido.' },
  { value: 'shipped', title: 'Enviado', time: '14h20', tone: 'success', current: true }
]

export const HistoricoDoPedido = () => <Timeline ariaLabel="Histórico do pedido" layout="split" items={items} />
```

O `CodeBlock`, de `enchase/experimental/code-block`, é um bloco de código com barra, botão de copiar e rolagem. Ele não traz realçador de sintaxe: `code` é o texto que o botão copia e, sem `children`, o texto que aparece, e `children` é a mesma listagem já realçada por você, no lugar do texto puro. Spans com `data-token` igual a `keyword`, `string`, `comment`, `number`, `function`, `variable` ou `punctuation` pegam a cor dos ganchos `--enchase-code-block-token-<tipo>-color`, cujos padrões passam 4,5:1 sobre o bloco nos cinco estilos, claro e escuro. A barra tem o `label` (como o nome do arquivo), a `language` e o botão, e `showLineNumbers` acrescenta números que não entram na seleção, na cópia nem na leitura (os `children` são divididos nas quebras de linha, spans incluídos, mas um elemento de um componente seu fica inteiro numa linha só). É um `<figure>`; o `<pre>` é a região que rola e só recebe o foco do teclado enquanto rola, e `wrap` quebra as linhas longas em vez disso. O código corre sempre da esquerda para a direita, mesmo numa página com `dir="rtl"`, e a barra espelha. O botão copia com `navigator.clipboard`, diz "Código copiado" numa região viva e, se o navegador recusa, diz isso e não lança nada. Os textos saem da seção `experimental.codeBlock` do `locale` do provider (inglês sem um), e `labels` troca qualquer um. Como as outras, as props, os ganchos de CSS e os nomes de `data-slot` ainda podem mudar numa minor.

```tsx
import { CodeBlock } from 'enchase/experimental/code-block'

const code = "const total = items.reduce((soma, item) => soma + item.preco, 0)"

export const Total = () => (
  <CodeBlock code={code} label="total.ts" language="TypeScript" showLineNumbers>
    <span data-token="keyword">const</span> total <span data-token="punctuation">=</span> items.<span data-token="function">reduce</span>
    <span data-token="punctuation">((</span>soma, item<span data-token="punctuation">)</span> <span data-token="keyword">=&gt;</span> soma <span data-token="punctuation">+</span> item.preco<span data-token="punctuation">,</span> <span data-token="number">0</span>
    <span data-token="punctuation">)</span>
  </CodeBlock>
)
```

A `Tree`, de `enchase/experimental/tree`, é uma árvore de itens que abrem e fecham: pastas e arquivos, categorias, permissões. Cada item de `items` leva um `value` (único na árvore inteira), um `label` e, se quiser, `icon`, `disabled` (vale para a subárvore inteira: o item ainda abre e recebe foco, para o conteúdo poder ser lido, mas nada dentro dele seleciona nem roda), `children` (um item com `children`, mesmo vazio, é um item que abre) e um `textValue` para a digitação quando o rótulo não é um texto. Os itens abertos são `expandedValues`, ou `defaultExpandedValues`, e `selectionMode` é `none` (o padrão: `onAction` roda num clique ou no Enter), `single` ou `multiple`, que desenha uma caixa em cada item e, com `cascade`, marca todos os descendentes habilitados de um pai e mostra o pai como misto enquanto só parte deles está marcada. Ela segue o padrão tree view do WAI-ARIA Authoring Practices: uma `tree` com um `treeitem` para cada item, um único ponto de Tab que se move com as setas, Home, End, `*` e a digitação, e uma seleção que nunca acompanha o foco. Um clique no chevron só abre ou fecha. Ela ainda não carrega filhos sob demanda, não arrasta, não virtualiza, não edita rótulos, não seleciona faixa nem tem itens que são links. Como as outras, as props, os ganchos de CSS e os nomes de `data-slot` ainda podem mudar numa minor.

```tsx
import { useState } from 'react'
import { Tree } from 'enchase/experimental/tree'

import type { TreeItem } from 'enchase/experimental/tree'

const items: TreeItem[] = [
  { value: 'projects', label: 'Projetos', children: [{ value: 'read', label: 'Ver projetos' }, { value: 'write', label: 'Editar projetos' }] },
  { value: 'billing', label: 'Cobrança', children: [{ value: 'invoices', label: 'Ver faturas' }, { value: 'plan', label: 'Trocar de plano', disabled: true }] },
  { value: 'audit', label: 'Registro de auditoria' }
]

export const Permissions = () => {
  const [selected, setSelected] = useState<string[]>(['read'])

  return <Tree ariaLabel="Permissões" items={items} selectionMode="multiple" cascade selectedValues={selected} onSelectedValuesChange={setSelected} defaultExpandedValues={['projects']} />
}
```

O `useTableColumnResize`, de `enchase/experimental/table-column-resize`, deixa quem lê uma `Table` mudar a largura das colunas. É um hook e não um componente, e só pesa para quem o importa: a `Table` só ganhou o `headerExtra` na coluna, um lugar na célula do cabeçalho, depois do cabeçalho, que o hook preenche com uma alça e que serve também para um botão de filtro ou de menu da coluna. O hook recebe as `columns` da `Table`, cada uma com `resizable` (`true` por padrão), `minWidth` e `maxWidth` em px, as larguras (`widths` em px por `key`, ou `defaultWidths`, com `onWidthsChange`), e devolve `columns` prontas para a `Table`, `tableProps` (espalhe-as na `Table`), `widths` e `reset(key?)`, que volta uma coluna, ou todas, à largura automática. Até o primeiro redimensionamento as colunas sem largura ficam automáticas. O primeiro (um arrasto, um passo do teclado ou o segundo clique) dá uma largura a todas as colunas, a que cada uma tinha, e só a coluna redimensionada muda, no que o ponteiro andou: as outras não se mexem, a tabela cresce ou encolhe, rola dentro da caixa quando passa dela e deixa espaço no fim quando fica menor. Daí em diante a largura da tabela é a soma das colunas, e `--enchase-table-element-min-width` não vale para ela. A largura guardada é a que o navegador realmente deu, então a coluna não fica mais estreita que o conteúdo. `reset(key)` volta uma coluna ao automático e `reset()` volta todas, e a tabela volta a encher a caixa. A alça é um `separator` que recebe o foco: as setas mudam a largura de 16 em 16 px (64 px com Shift), Home e End vão aos limites, Enter volta ao automático e Escape cancela um arrasto. Com o ponteiro, arrastar muda a largura, o duplo clique volta ao automático, e um clique sem mover espera um segundo clique em qualquer ponto da tabela que diz onde a coluna termina, para haver um jeito que não arrasta (o 2.5.7 do WCAG 2.2). A tabela não é renderizada de novo enquanto arrasta: o estado é escrito quando o ponteiro é solto.

```tsx
'use client'

import { Table } from 'enchase'
import { useTableColumnResize } from 'enchase/experimental/table-column-resize'

import type { TableResizeColumn } from 'enchase/experimental/table-column-resize'

type Cliente = { id: string; nome: string; cidade: string }

const colunas: TableResizeColumn<Cliente>[] = [
  { key: 'nome', header: 'Cliente', rowHeader: true, minWidth: 96 },
  { key: 'cidade', header: 'Cidade', maxWidth: 320 }
]

const clientes: Cliente[] = [
  { id: '1', nome: 'Ana', cidade: 'Recife' },
  { id: '2', nome: 'Bruno', cidade: 'Curitiba' }
]

export const Clientes = () => {
  const resize = useTableColumnResize({ columns: colunas, defaultWidths: { nome: 240 } })

  return <Table caption="Clientes" {...resize.tableProps} columns={resize.columns} rows={clientes} getRowKey={(cliente) => cliente.id} />
}
```

O `useTableVirtualRows`, de `enchase/experimental/table-virtual-rows`, desenha só as linhas de uma `Table` longa que estão à vista, e a rolagem se comporta como se todas estivessem lá. Como o redimensionamento das colunas, é um hook e não um componente, e só pesa para quem o importa: a `Table` só ganhou três props pequenas que também servem a uma página que vem do servidor, `rowCount` (quantas linhas o conjunto inteiro tem, que escreve o `aria-rowcount` e o `aria-rowindex` de cada linha), `rowOffset` (a posição, no conjunto, da primeira linha de `rows`, que também mantém as listras pela posição) e `allRowKeys` (as chaves do conjunto inteiro, que fazem a caixa do cabeçalho ler e alternar todas). O hook recebe `rows`, todas, e `getRowKey`, obrigatória, que recebe o índice no conjunto inteiro, e devolve `tableProps` (espalhe na `Table`: a janela em `rows`, `getRowKey`, `rowCount`, `rowOffset`, `allRowKeys`, a `ref` da raiz e um `style` com o espaço das linhas que não estão desenhadas), `range` (`{ start, end }` da janela, sem incluir o `end`) e `scrollToIndex(index, { align })`, com `align` `start` (o padrão), `center`, `end` ou `nearest`. As opções são `estimatedRowHeight` (em px, para as linhas que nunca foram desenhadas; sem ela, a média das linhas fechadas que foram medidas, a partir de 44), `overscan` (as linhas a desenhar de cada lado, 10 por padrão), `enabled` (`true` por padrão; com `false` devolve todas as linhas e não mede nem escuta nada) e `ref`, `style` e `className`. Passe essas três ao hook e não à `Table`: uma `ref` depois do espalhamento toma o lugar da do hook, que então não acha raiz e não faz nada, enquanto um `style` ou um `className` depois dele só faz o hook escrever as variáveis na raiz à medida que mede as linhas, e perdê-las na renderização do servidor. Funciona sem configuração onde a raiz da `Table` rola, porque o app limitou a altura dela (`style={{ maxBlockSize: 480 }}` com `stickyHeader`), e onde a página rola e a tabela é só um trecho longo dela, ou um ancestral qualquer rola: a janela é a parte do corpo que está à vista dentro de todas as caixas que o recortam. As linhas desenhadas são medidas pela chave, as que nunca foram desenhadas usam a estimativa, a linha de detalhe aberta conta junto com a linha dela, e quando uma linha acima da que está à vista é medida a rolagem anda o mesmo tanto, então a linha à vista não pula. O espaço das linhas que não estão desenhadas é um pseudoelemento antes e outro depois do `<tbody>`, que não são linhas para um leitor de tela, e por isso as listras seguem o `rowOffset`. Ligado, a tabela usa `table-layout: fixed`, para a largura de uma coluna não pular quando a janela troca de linhas: as colunas sem `width` dividem o espaço por igual, dê `width` às que precisam de mais, e as colunas fixas e o `useTableColumnResize` (espalhe o `tableProps` dos dois hooks) funcionam como antes. Se um controle que tem o foco sai da janela, o foco vai para a raiz da `Table`, que pode recebê-lo por código, e não volta sozinho para a linha. Sem layout (o servidor, a primeira renderização, o jsdom) desenha as 24 primeiras linhas, iguais no servidor e no cliente, e ajusta depois de medir. O que ele tira: a busca do navegador (Ctrl+F) só acha as linhas desenhadas, um leitor de tela em modo de leitura só as percorre (o `aria-rowcount` diz quantas são), o Tab só passa pelos controles das linhas desenhadas (e depois que o foco foi para a raiz, o próximo Tab vai para a primeira linha desenhada, que está na margem acima das linhas à vista, então a página rola de volta até ela), a impressão só leva a janela, e um navegador para de crescer um elemento em cerca de 17 milhões de pixels no Firefox e 33 milhões no Chromium e no Safari, o que dá umas 400.000 e 800.000 linhas de 40 px. Quando esses limites pesarem, use a paginação, com `rowCount`, `rowOffset` e `allRowKeys`.

```tsx
'use client'

import { Table } from 'enchase'
import { useTableVirtualRows } from 'enchase/experimental/table-virtual-rows'

import type { TableColumn } from 'enchase'

type Lancamento = { id: string; nome: string; valor: number }

const colunas: TableColumn<Lancamento>[] = [
  { key: 'id', header: 'Código', rowHeader: true, width: '6rem' },
  { key: 'nome', header: 'Nome' },
  { key: 'valor', header: 'Valor', align: 'end', width: '8rem' }
]

export const Lancamentos = ({ lancamentos }: { lancamentos: Lancamento[] }) => {
  const virtual = useTableVirtualRows({ rows: lancamentos, getRowKey: (lancamento) => lancamento.id, style: { maxBlockSize: 480 } })

  return <Table caption="Lançamentos" columns={colunas} stickyHeader {...virtual.tableProps} />
}
```

## Densidade

`data-density="compact"` no `<html>` deixa o kit inteiro mais compacto: controles e barras mais baixos, alvos de toque de 32px e a escala de espaço mais apertada. É só CSS, um bloco de variáveis `--enchase-*` que vale enquanto o `<html>` tem o atributo: não há prop, hook do React nem opção nova no `createTheme`. Os valores são os do bloco padrão da biblioteca, e um estilo próprio pode trazer o compacto dele (veja "O compacto de um estilo").

```html
<html lang="pt-BR" data-density="compact">
```

- **Como ligar.** No HTML que o servidor manda (no Next com App Router, é o `<html lang="pt-BR" data-density="compact" suppressHydrationWarning>` do layout raiz) ou no cliente, com `document.documentElement.dataset.density = 'compact'`; `document.documentElement.removeAttribute('data-density')` volta ao padrão. A troca em tempo de execução funciona: o indicador ativo da `Sidebar` acompanha a altura nova do item. `compact` é o único valor: sem o atributo, com `default` ou com qualquer outro valor vale o visual padrão, e não existe `spacious`.
- **Só no `<html>`.** Ao contrário do `data-theme`, que vale em qualquer ancestral, `data-density="compact"` num `div` ou no `<body>` não faz nada (medido: nenhum retângulo muda), porque todo seletor do bloco começa com `:root`. Não há ilhas de densidade: os overlays saem no `<body>`, que só a raiz alcança.
- **Sem volta ao padrão e sem outros eixos.** Dentro de uma árvore compact, `data-density="default"` num elemento não muda nada. A densidade não mexe na tipografia (o rótulo flutuante dos campos e o entalhe do contorno dependem dela), nos raios, nem no desenho do checkbox, do radio, da chave, dos ícones e do avatar, e deixa de fora as larguras (`Sidebar`, `Modal`, `Drawer` e `Menu`), o anel de foco, as bordas, as camadas de estado e o movimento.
- **Não é para interface pensada para o dedo.** O alvo de toque vai a 32px em qualquer ponteiro, inclusive em tela de toque: a densidade não olha `pointer: coarse`. O piso de 24px (WCAG 2.5.8) continua valendo, porque todo alvo lê `max(24px, var(--enchase-hit-size, ...))`, e `--enchase-hit-size-lg` (os botões que abrem, fecham ou recolhem uma navegação) continua em 44px. O único alvo abaixo de 24px é o polegar do `Slider` (20px no `enchase`, 16px no `shadcn`), como já era no padrão: o controle de 32px ao redor dele é a área de arrastar. Os campos mantêm a fonte de 16px em ponteiro de toque.
- **Valores absolutos, para os estilos embutidos.** O bloco padrão do compact é um conjunto de valores absolutos (uma propriedade personalizada não consegue escalar o valor que ela mesma sobrescreve), escolhidos para o `enchase` e o `shadcn` (o `workbench` traz o dele). Um estilo próprio, feito com `defineStyle`, recebe esse bloco e pode declarar o compact dele (veja "O compacto de um estilo"); sem declará-lo, num estilo cujo padrão já é mais denso que o do `enchase` algumas peças podem não compactar ou até crescer (o piso de 24px continua valendo).

### O que muda

O bloco é de variáveis, em duas camadas de força (1rem são 16px). Os **tokens** ficam em `:root[data-density='compact']`, com especificidade 0,2,0: vencem o `:root` do tema em qualquer ordem de carga. Encolhem toda peça que lê o tamanho do alvo, as alturas de controle ou a escala de espaço (paddings, vãos e margens), e também o CSS seu que leia `var(--enchase-space-*)`. `--enchase-space-xs` (4px) e `--enchase-hit-size-lg` (44px) ficam fora do bloco.

| Token | Padrão (`enchase`) | Padrão (`shadcn`) | `compact` |
| --- | --- | --- | --- |
| `--enchase-hit-size` | `2rem` | `2rem` | `32px` |
| `--enchase-control-height-sm` | `2rem` | `2rem` | `1.75rem` |
| `--enchase-control-height-md` | `2.25rem` | `2.25rem` | `2rem` |
| `--enchase-control-height-lg` | `2.5rem` | `2.5rem` | `2.5rem` |
| `--enchase-space-sm` | `0.5rem` | `0.5rem` | `0.375rem` |
| `--enchase-space-md` | `1rem` | `1rem` | `0.75rem` |
| `--enchase-space-lg` | `1.5rem` | `1.5rem` | `1.125rem` |
| `--enchase-space-xl` | `2rem` | `2rem` | `1.5rem` |
| `--enchase-space-2xl` | `3rem` | `3rem` | `2.25rem` |
| `--enchase-space-3xl` | `4rem` | `4rem` | `3rem` |

Os **ganchos** ficam em `:where(:root[data-density='compact'])`, com especificidade 0,0,0: cobrem as alturas que um estilo pode escrever e que nenhum token alcança (campos, abas, acordeão, sidebar e barras, mais o padding das opções do `Select` e o do `Badge`), e perdem para um gancho que o estilo declare, para o seu CSS ou para o próprio componente — sem nenhum desses, vale o padrão do componente, como `var(--enchase-input-height, 3.5rem)`. O `enchase` e o `shadcn` declaram os mesmos ganchos desse bloco, com os mesmos valores, e por isso se comportam do mesmo jeito no compact.

| Gancho | Padrão (`enchase`) | `compact` | Declarado pelo `shadcn` | `shadcn` no compact | O `shadcn` segue |
| --- | --- | --- | --- | --- | --- |
| `--enchase-input-height` | `var(--enchase-control-height-md)` | `2.75rem` | `var(--enchase-control-height-md)` | `2rem` | sim |
| `--enchase-textarea-min-height` | `4rem` | `2.75rem` | `4rem` | `4rem` | não |
| `--enchase-tabs-tab-min-height` | `var(--enchase-control-height-md)` | `2.25rem` | `var(--enchase-control-height-md)` | `2rem` | sim |
| `--enchase-accordion-trigger-min-height` | `0px` | `2.5rem` | `0px` | `0px` | não |
| `--enchase-select-option-padding-block` | `0.375rem` | `0.5rem` | `0.375rem` | `0.375rem` | não |
| `--enchase-badge-padding-inline-md` | `0.5rem` | `0.5rem` | `0.5rem` | `0.5rem` | não |
| `--enchase-sidebar-item-control-height` | `2rem` | `2.5rem` | `2rem` | `2rem` | não |
| `--enchase-sidebar-header-min-height` | `3.5rem` | `4rem` | `3.5rem` | `3.5rem` | não |
| `--enchase-navbar-bar-height` | `3.5rem` | `3.5rem` | `3.5rem` | `3.5rem` | não |
| `--enchase-layout-header-height` | `3.5rem` | `3.5rem` | `3.5rem` | `3.5rem` | não |

São duas camadas porque várias dessas alturas não têm token próprio, só gancho: só com tokens, os botões ficariam com 32px dentro de campos que, sem o gancho, fossem no padrão do componente (56px); e com tudo na força dos tokens, o `enchase` e o `shadcn`, que fixam as próprias medidas no gancho, cresceriam (o campo de 36 para 44px e o item da sidebar de 32 para 40px). Todo valor fica no nível do de cada estilo embutido ou abaixo dele, então nada cresce. A `Table` já tem uma densidade própria, `size="sm"`, que o compact não duplica: a linha pequena tem 30px nos dois estilos.

### O que o `shadcn` segue

O estilo `shadcn` fica meio compact de propósito: ele declara por conta própria todos os ganchos do bloco, e um gancho que o estilo declara vence os da densidade. Por isso segue os tokens e, dos ganchos, só os que declara como alias de um token que a densidade muda: `--enchase-input-height` e `--enchase-tabs-tab-min-height`, alias de `--enchase-control-height-md`, então o campo e a aba vão de 36 para 32px.

- **Segue:** os botões (médio 36 → 32px e pequeno 32 → 28px), os campos, as abas, a `Pagination` e o `SegmentedControl` (36 → 32px), o `Card` (74 → 62px), o `Popover` (58 → 50px), o padding do `Modal`, do `Drawer` e das notificações e o espaço do calendário do `DatePicker` (o popup vai de 266 × 306 para 258 × 296px). `--enchase-hit-size` e `--enchase-control-height-lg` já estavam no valor do compact no estilo, então não mudam nada nele: a linha clicável do `Checkbox`, do `RadioGroup` e da `Switch`, o controle do `Slider`, os botões dentro dos campos, os dias do calendário e os botões de fechar têm 32px no `shadcn` de qualquer jeito.
- **Não segue**, porque o estilo fixa a medida: os outros ganchos da tabela (`--enchase-textarea-min-height`, `--enchase-accordion-trigger-min-height`, `--enchase-select-option-padding-block`, `--enchase-badge-padding-inline-md`, `--enchase-sidebar-item-control-height`, `--enchase-sidebar-header-min-height`, `--enchase-navbar-bar-height` e `--enchase-layout-header-height`). Ficam como estavam o gatilho do `Accordion` (52px), a linha média da `Table` (38px), o item do `Menu` (33px), a opção do `Combobox` (33px), o item (32px) e o cabeçalho (56px) da `Sidebar`, a barra da `Navbar` e a do `Layout` (56px) e o `Alert` (83px).

O `enchase` declara os mesmos ganchos com os mesmos valores, então os dois itens acima valem também para ele.

- **Um rótulo flutuante do `shadcn` fica 4px mais perto do entalhe no compact.** O rótulo flutuante não é o padrão do estilo (o rótulo dele fica acima do campo, sem entalhe) e só aparece com `labelPlacement="floating"`: o início do rótulo menos o início do texto do entalhe vai de -5px para -1px, o rótulo continua dentro do entalhe e a folga do entalhe é a mesma.

A página System/Density do Storybook traz o tamanho de cada peça, no padrão e no compact, nos três estilos, e o item Density da barra de ferramentas liga o atributo em todas as histórias.

### O compacto de um estilo

Um estilo próprio declara o compacto dele na seção `density` do `defineStyle`, que só tem `compact` (não existe outra densidade): `tokens`, pelo nome da variável, e `hooks`, ganchos de CSS com a mesma regra dos `hooks` do estilo. Os tokens aceitos são `--enchase-hit-size` e `--enchase-hit-size-lg`, `--enchase-control-height-sm|md|lg`, `--enchase-space-xs` a `--enchase-space-3xl`, `--enchase-font-size-*` e `--enchase-line-height-*`; qualquer outro nome lança erro dizendo qual.

```tsx
import { defineStyle } from 'enchase/theme'

export const tight = defineStyle({
  base: { hit: { size: '28px' }, control: { height: { sm: '1.75rem', md: '2rem', lg: '2.5rem' } } },
  hooks: { '--enchase-input-height': '2.25rem' },
  density: {
    compact: {
      tokens: { '--enchase-hit-size': '24px', '--enchase-control-height-md': '1.75rem' },
      hooks: { '--enchase-input-height': '2rem' }
    }
  }
})
```

- **Substitui o bloco padrão chave por chave.** O token que o estilo declara vence o do bloco padrão, e o que ele não declara herda o valor do bloco padrão. Num estilo que já é mais denso que o do `enchase`, declare os tokens que o bloco padrão faria crescer: no exemplo, o `--enchase-hit-size` do estilo é 28px e o do bloco padrão é 32px, então o estilo declara 24px.
- **Os ganchos do compacto do estilo têm a força dos tokens.** Saem na mesma regra dos tokens, `:root[data-density='compact']` (0,2,0), e por isso vencem o gancho que o próprio estilo declara em `hooks` no `:root` (0,1,0), coisa que o bloco padrão (0,0,0) não faz: no exemplo, o campo tem 36px e vai a 32px no compact. Os ganchos do bloco padrão que o estilo não redeclara continuam em `:where(:root[data-density='compact'])` (0,0,0) e perdem para um gancho do estilo, como no `shadcn`; se o estilo redeclara todos, essa regra não é escrita.
- **`material3` e `shadcn` não têm `density`.** O CSS que eles geram é o de antes, com o bloco padrão. O `enchase` e o `material2` redeclaram um gancho ou outro no compacto, sem tokens próprios; o `workbench` declara o compacto dele por completo, com tokens e ganchos próprios (veja "O compacto do `workbench`").

### O compacto do `workbench`

O `workbench` declara o compacto dele, a seção `density` do estilo, e por isso não usa o bloco padrão dos tokens: são 10 tokens e 30 ganchos, com valores medidos para ele. O compacto não encolhe a tipografia, mantém os alvos em 24px ou mais e deixa o padding de 50px da barra do `Layout` como está.

| Token | Padrão (`workbench`) | `compact` do `workbench` |
| --- | --- | --- |
| `--enchase-hit-size` | `2rem` | `1.5rem` |
| `--enchase-control-height-sm` | `1.5rem` | `1.5rem` |
| `--enchase-control-height-md` | `2rem` | `1.75rem` |
| `--enchase-control-height-lg` | `2.5rem` | `2.1875rem` |
| `--enchase-space-sm` | `0.5rem` | `0.25rem` |
| `--enchase-space-md` | `1rem` | `0.5rem` |
| `--enchase-space-lg` | `1.5rem` | `1rem` |
| `--enchase-space-xl` | `2rem` | `2rem` |
| `--enchase-space-2xl` | `3rem` | `3rem` |
| `--enchase-space-3xl` | `4rem` | `3rem` |

O `--enchase-space-3xl` o estilo não declara: herda o do bloco padrão. Os ganchos do compacto do `workbench` saem na força dos tokens (0,2,0): abas e gatilho do `Accordion` de 36px, item da `Sidebar` de 35px, o padding do botão, do campo, da opção da lista, da célula da `Table`, do `Modal` e do `Drawer`, a altura de `Badge` e `Tag`, o padding do `Tooltip` e do painel do `Accordion`, a margem do `Divider`, o link da `Navbar` de 40px e o cabeçalho do calendário de 36px.

### Seus valores sobre a densidade

Um **gancho** seu vence o bloco padrão (0,0,0): declare-o no `:root`, ou no próprio componente, e ele vence a densidade com ou sem camada. A exceção são os ganchos que o compacto de um estilo com `density` declara, que ficam na força dos tokens (0,2,0): sem camada, um gancho seu no `:root` (0,1,0) **perde** para eles, esteja o seu CSS antes ou depois do tema; com `cssLayer`, o seu CSS sem camada vence qualquer camada, então o gancho seu vence; e um gancho declarado no próprio componente (o `wrapperStyle` do `Input`, por exemplo) vence nos dois builds, porque a declaração mais próxima ganha. Um gancho seu que o compacto do estilo não declara continua vencendo como antes. Um **token** seu é outro caso: em `enchase/styles.css`, que não tem camada, um token no `:root` perde para o bloco compact, esteja o seu CSS antes ou depois do tema, porque `:root[data-density='compact']` tem especificidade 0,2,0 contra os 0,1,0 do `:root`.

```css
:root {
  --enchase-hit-size: 36px;
}
```

Dois caminhos, que valem também para um gancho do compacto de um estilo:

1. **A variante em camada, que é a recomendação.** Importe `enchase/styles.layer.css` e passe `cssLayer="enchase-theme"` ao `ColorModeProvider`: o CSS seu sem camada vence qualquer camada em qualquer ordem, então a regra acima vale, e o bloco da densidade fica na mesma camada do tema.
2. **O seletor do atributo.** `html:root[data-density='compact'] { --enchase-hit-size: 36px }` (0,2,1) vence em qualquer ordem. O `:root[data-density='compact']`, mais curto, tem a mesma força do bloco e só vence se vier depois do `<style>` do tema (o empate vai para a regra mais tardia), e o `ColorModeProvider` renderiza esse `<style>` dentro da página, normalmente depois das folhas do `<head>`. As duas regras não fazem nada sem o atributo, então o visual padrão mantém o valor dele.

## Renderização no servidor

Os componentes renderizam no servidor sem erro de hidratação.

- `ColorModeScript` aplica o `data-theme` antes da primeira pintura (por isso o `suppressHydrationWarning` no `<html>`). Sem JavaScript, o tema escuro do sistema vale por `@media (prefers-color-scheme: dark)`.
- `Layout` e `Navbar` renderizam o modo desktop no servidor e trocam pelo breakpoint com CSS gerado, sem quadro compacto antes da hidratação.
- Portais (`Modal`, `Drawer`, `Loading` com overlay, `Tooltip`, `Popover`, `Menu`, a lista do `Combobox`, o calendário do `DatePicker` e a região de notificações do `ToastProvider`) abrem só depois da montagem. A região de notificações vive em um `div` próprio no `<body>` (`data-slot="toast-host"`, com `display: contents`), fora da árvore do app: um modal deixa o resto da página `inert`, mas não essa região, então uma notificação disparada com o modal aberto continua anunciada e clicável. O `data-slot="toast-host"` é um detalhe interno: não é uma API para isentar uma região sua do `inert`.
- O pacote marca todo o `enchase` como `'use client'`: páginas e layouts de servidor importam os componentes direto, e a fronteira de cliente é o pacote inteiro.

## Testes

```bash
npm test                  # jsdom: comportamento, axe, hidratação e SSR
npm run test:browser          # Chromium real (Playwright)
npm run test:browser:firefox  # Firefox
npm run test:browser:webkit   # WebKit
npm run test:next         # app Next mínimo com o pacote empacotado
npm run test:eject        # ejeta todos os componentes num projeto com o pacote empacotado
npm run lint
npm run build:lib && npm run pack:check && npm run test:consumer
```

`npm run test:browser:repeat [N]` repete a suíte de navegador para caçar testes instáveis.

## Estado do projeto

Versão `0.x`, em desenvolvimento ativo. Há cinco estilos visuais, `enchase` (o Lapidado, o padrão), `material2` (perto do padrão do Material UI v5), `material3` (o Material 3 que era o padrão antes), `shadcn` e `workbench`, e a densidade `compact`. Ainda não existem: gestos com velocidade (arrastar para dispensar, inércia, rubber-band).

Os documentos de política, em inglês: [VERSIONING.md](VERSIONING.md) (o que é API pública, o que quebra e como funciona uma depreciação), [ACCESSIBILITY.md](ACCESSIBILITY.md) (o que é testado e o que não é), [SECURITY.md](SECURITY.md) (como reportar uma vulnerabilidade) e [MIGRATION.md](MIGRATION.md) (o que conferir ao atualizar, uma página por minor desde a 0.10).

## Contribuindo

Veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

MIT. Veja o arquivo [LICENSE](LICENSE).

## Autor

**Thiago Silva** — [GitHub](https://github.com/thiagopedro99)
