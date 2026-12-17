import { buttonStyleOf, buttonUseOf, installCommand } from '../defaultData.ts'
import showcase from './showcase.pt-BR.ts'
import look from './look.pt-BR.ts'

import type { StepText } from '../types.ts'
import type { ReactNode } from 'react'

const sample = { className: 'salvar', component: 'Salvar' }

const steps: StepText[] = [
  {
    id: 'install',
    title: 'Instale',
    text: 'Um pacote, sem dependências além do React 19.',
    blocks: [{ label: 'Terminal', language: 'bash', code: `$ ${installCommand}` }]
  },
  {
    id: 'provide',
    title: 'Envolva o app',
    text: 'O provedor entrega o tema e o modo de cor. Uma cor de marca já gera as paletas clara e escura.',
    blocks: [
      {
        label: 'main.tsx',
        language: 'tsx',
        code: `import { ColorModeProvider, GlobalStyles, UIProvider } from 'enchase'
import 'enchase/styles.css'

<ColorModeProvider theme={{ brand: '#0F766E' }}>
  <GlobalStyles />
  <UIProvider>
    <App />
  </UIProvider>
</ColorModeProvider>`
      }
    ]
  },
  {
    id: 'use',
    title: 'Use. E mude com CSS normal',
    text: 'Cada regra da biblioteca pesa mais que um nome de elemento e menos que uma classe sua. Sem !important e sem decorar a ordem dos imports.',
    blocks: [
      { label: 'styles.module.css', language: 'css', code: buttonStyleOf(sample.className) },
      { label: `${sample.component}.tsx`, language: 'tsx', code: buttonUseOf(sample.component, sample.className) }
    ]
  }
]

const ptBR = {
  title: 'Enchase · Componentes React acessíveis',
  navigation: {
    features: 'Recursos',
    live: 'Ao vivo'
  },
  hero: {
    announcement: (version: string) => `Novo na ${version}`,
    news: 'Caixas e chaves que as ferramentas de teste clicam',
    title: (accent: (word: string) => ReactNode) => (
      <>
        Componentes React {accent('lapidados')} para o seu produto
      </>
    ),
    lead: '48 componentes acessíveis, cinco estilos visuais e um tema inteiro por tokens. Sem CSS-in-JS e sem brigar com a cascata.',
    start: 'Começar agora',
    github: 'Ver no GitHub',
    paint: 'Pinte esta página'
  },
  install: {
    copy: 'Copiar comando',
    copied: 'Comando copiado'
  },
  stage: {
    description: 'Prévia de um painel montado só com componentes Enchase, com a parte esquerda no tema claro e a direita no tema escuro.',
    address: 'atlas.app/visao-geral',
    range: 'Divisão entre o tema claro e o escuro',
    rangeValue: (split: number) => `${split}% no tema claro, ${100 - split}% no escuro`,
    hint: 'Arraste a divisória: os mesmos componentes, no claro e no escuro.',
    app: {
      navigation: {
        overview: 'Visão geral',
        projects: 'Projetos',
        team: 'Equipe',
        reports: 'Relatórios',
        settings: 'Ajustes'
      },
      role: 'Administradora',
      newDeploy: 'Novo deploy',
      metrics: {
        revenue: { label: 'Receita do mês', value: 'R$ 48,2 mil', change: '+12%' },
        users: { label: 'Pessoas ativas', value: '2.431', change: '+184' },
        uptime: { label: 'Disponibilidade', value: '99,98%', change: 'Estável' }
      },
      deploys: {
        title: 'Deploys recentes',
        period: 'Período',
        periods: { day: 'Dia', week: 'Semana', month: 'Mês' },
        columns: { service: 'Serviço', branch: 'Branch', status: 'Situação', author: 'Autoria' },
        statuses: { live: 'No ar', building: 'Construindo', failed: 'Falhou' },
        branches: { d1: 'main', d2: 'feat/faturas', d3: 'main', d4: 'fix/fila' }
      },
      usage: {
        title: 'Uso do plano',
        rows: {
          requests: { label: 'Requisições', value: '1,8 mi de 2,5 mi' },
          storage: { label: 'Armazenamento', value: '41 GB de 100 GB' },
          seats: { label: 'Assentos', value: '9 de 10' }
        },
        tags: ['produção', 'sa-east-1', 'plano Equipe']
      },
      composer: {
        title: 'Novo serviço',
        name: 'Nome',
        nameValue: 'atlas-fila',
        region: 'Região',
        regions: { gru: 'São Paulo', iad: 'Virgínia', fra: 'Frankfurt' },
        instances: 'Instâncias',
        automatic: 'Deploy automático',
        cancel: 'Cancelar',
        create: 'Criar serviço',
        liveTitle: 'atlas-web no ar',
        live: 'Publicado há 2 minutos, sem erros.'
      }
    }
  },
  marquee: {
    title: '48 componentes, um import',
    pause: 'Pausar a animação',
    resume: 'Retomar a animação'
  },
  bento: {
    eyebrow: 'Recursos',
    title: 'O trabalho chato já vem feito',
    lead: 'Foco, teclado, contraste, tema escuro e movimento são da biblioteca. Cada bloco abaixo é o componente de verdade: pode mexer.',
    keyboard: {
      title: 'Feito para o teclado',
      text: 'Combobox, calendário e menu com foco gerenciado, setas, Home, End e Esc empilhado. Cada componente passa pelo axe em Chromium, Firefox e WebKit de verdade.',
      framework: 'Framework',
      delivery: 'Entrega',
      menu: 'Ações do projeto',
      actions: 'Ações',
      items: { duplicate: 'Duplicar', share: 'Compartilhar', archive: 'Arquivar' },
      example: (action: string) => `${action}: é só um exemplo.`,
      keys: 'Teclas que funcionam nestes campos'
    },
    weight: {
      title: 'Leve de verdade',
      text: 'Todo o CSS com gzip, ou só o do componente que você usa. Nenhuma dependência além do React.',
      size: 'de CSS com gzip',
      facts: ['0 dependências', 'CSS por componente', 'Server Components']
    },
    styles: {
      title: 'Cinco estilos, uma API',
      text: 'Troque o estilo e veja esta página inteira mudar. Nos seus componentes, nenhuma linha muda.',
      picker: 'Estilo visual da página',
      save: 'Salvar',
      cancel: 'Cancelar',
      live: 'No ar',
      notices: 'Avisos'
    },
    motion: {
      title: 'Molas em CSS puro',
      text: 'Movimento por tokens, com linear() no lugar de uma biblioteca de animação. Quem pede movimento reduzido é respeitado.',
      release: 'Soltar as molas',
      reset: 'Voltar'
    },
    mode: {
      title: 'Claro e escuro inclusos',
      text: 'Uma cor de marca gera as duas paletas, e validateTheme lista os pares abaixo do contraste AA.',
      label: 'Modo de cor da página',
      light: 'Claro',
      dark: 'Escuro',
      system: 'Sistema'
    },
    cascade: {
      title: 'O seu CSS vence',
      text: 'Uma classe sua vence o estilo da biblioteca em qualquer ordem de carregamento, sem !important.',
      sheet: 'A sua folha de estilo',
      default: 'Padrão',
      yours: 'Com a sua classe',
      className: sample.className
    },
    headless: {
      title: 'Só o comportamento, se preferir',
      text: 'Hooks sem visual entregam estado, teclado e ARIA para o seu HTML. E o eject copia o código de um componente para o seu projeto.',
      markup: 'O seu markup, o nosso comportamento',
      take: 'Ou leve o código',
      tab: { id: 'um', label: 'Um' }
    }
  },
  playground: {
    eyebrow: 'Ao vivo',
    title: 'Um kit, cinco visuais. Troque agora.',
    lead: 'Os controles mudam o tema desta página inteira: estilo, cor da marca, cantos e densidade. É o mesmo tema que você passa ao seu app.',
    snippet: 'O tema que você está vendo',
    builder: 'Abrir o construtor de tema'
  },
  steps: {
    eyebrow: 'Código',
    title: 'Da instalação ao primeiro botão em três passos',
    lead: 'Sem gerador, sem configuração de build e sem plugin. É React, um arquivo de CSS e o seu tema.',
    guide: 'Ler o guia de estilização',
    result: 'O resultado, nesta página',
    button: sample.component,
    items: steps
  },
  faq: {
    eyebrow: 'Perguntas',
    title: 'Antes de instalar',
    items: [
      {
        value: 'stable',
        title: 'Já posso usar em produção?',
        content: (
          <>
            A biblioteca está na série 0.x: uma versão minor pode trazer quebra, sempre declarada na primeira linha das notas e com uma página de migração. A cada build, a API é comparada com a última versão publicada.
          </>
        )
      },
      {
        value: 'next',
        title: 'Funciona com Next.js e Server Components?',
        content: (
          <>
            Sim. Cada entrada do pacote começa com <code>'use client'</code>, e um app Next 15 de teste importa os componentes em um Server Component a cada versão publicada.
          </>
        )
      },
      {
        value: 'css',
        title: 'E com Tailwind, styled-components ou CSS Modules?',
        content: (
          <>
            Sim. Desde a 0.23, uma classe sua vence o estilo da biblioteca em qualquer ordem de carregamento. Com Tailwind 4, importe <code>enchase/styles.layer.css</code> e declare a ordem das camadas.
          </>
        )
      },
      {
        value: 'weight',
        title: 'Preciso carregar o CSS de todos os componentes?',
        content: (
          <>
            Não. <code>enchase/styles.css</code> traz tudo em cerca de 28 kB com gzip, e <code>enchase/css/button.css</code> e os outros arquivos por componente trazem só o que você usa.
          </>
        )
      },
      {
        value: 'eject',
        title: 'Posso copiar o código para o meu projeto?',
        content: (
          <>
            Pode. <code>npx enchase eject Button Tabs</code> copia os componentes com o CSS deles para a sua pasta, e dali em diante o código é seu.
          </>
        )
      },
      {
        value: 'browsers',
        title: 'Quais navegadores são atendidos?',
        content: <>Chrome e Edge 120, Firefox 129 e Safari 17.5 em diante, no computador e no iOS.</>
      }
    ]
  },
  cta: {
    title: 'Instale e monte a primeira tela hoje',
    lead: 'Um comando, dois imports e os componentes já respondem ao seu tema.',
    docs: 'Abrir a documentação',
    github: 'Código no GitHub'
  },
  look,
  showcase
}

export type LandingTexts = typeof ptBR

export default ptBR
