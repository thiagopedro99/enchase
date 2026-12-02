import showcase from '../../landing/texts/showcase.pt-BR.ts'
import look from '../../landing/texts/look.pt-BR.ts'

const modeWords = { light: 'claro', dark: 'escuro' }

const ptBR = {
  title: 'Construtor de tema',
  header: {
    eyebrow: 'Tema',
    title: 'Monte o tema do seu app',
    lead: 'Escolha o estilo, a cor da marca, os cantos, a fonte e a densidade. A página inteira muda na hora, o contraste é conferido a cada troca e o código sai pronto para colar.'
  },
  preview: 'Prévia',
  controls: {
    title: 'Ajustes',
    picker: 'Seletor de cores',
    other: 'Outra cor',
    invalid: 'Use um hex, como #0F766E, ou rgb(15, 118, 110).',
    note: (custom: boolean, light: string, dark: string) => (
      <>
        {custom ? 'O destaque fica ' : 'Sem uma cor da marca, o destaque é o do estilo: '}
        <code>{light}</code> no modo claro e <code>{dark}</code> no escuro{custom ? ': a biblioteca ajusta a cor pedida para o texto continuar legível.' : '.'}
      </>
    ),
    font: 'Fonte',
    fonts: { auto: 'A do estilo', system: 'A do sistema', serif: 'Serifada' },
    mode: 'Modo de cor',
    modes: { light: 'Claro', dark: 'Escuro', system: 'Do sistema' },
    reset: 'Voltar ao padrão'
  },
  contrast: {
    title: 'Contraste',
    badge: { light: 'Modo claro', dark: 'Modo escuro' },
    validTitle: 'Tema validado',
    valid: (checked: number, mode: 'light' | 'dark') => `Os ${checked} pares de cores que a biblioteca confere passam do mínimo, somando o modo claro e o escuro. A tabela mostra os principais, no modo ${modeWords[mode]}.`,
    warningTitle: 'Contraste a revisar',
    warning: (issues: number, checked: number) => `${issues === 1 ? '1 par de cores fica' : `${issues} pares de cores ficam`} abaixo do mínimo, de ${checked} conferidos nos dois modos.`,
    caption: 'Principais pares de cores',
    columns: { pair: 'Par de cores', ratio: 'Razão', minimum: 'Mínimo', result: 'Resultado' },
    passed: 'Aprovado',
    failed: 'Reprovado',
    pairs: {
      text: 'Texto principal sobre o fundo',
      secondary: 'Texto secundário sobre o fundo',
      link: 'Link sobre o fundo',
      primary: 'Texto sobre o botão primário',
      secondaryColor: 'Texto sobre a cor secundária',
      error: 'Texto sobre o erro',
      border: 'Borda de campo sobre o fundo'
    }
  },
  output: {
    title: 'Código',
    code: 'O tema no seu app',
    fileTitle: 'O mesmo tema como arquivo CSS',
    fileLead: (size: string) => (
      <>
        As variáveis do tema, nos modos claro e escuro, em cerca de {size} kB. Sirva no lugar de <code>enchase/theme.css</code> para o tema já vir na primeira resposta do servidor. O tema continua indo no <code>ColorModeProvider</code>.
      </>
    ),
    download: (file: string) => `Baixar ${file}`,
    copyCss: 'Copiar o CSS',
    cssCopied: 'CSS do tema copiado',
    linkTitle: 'Link deste tema',
    linkLead: 'O endereço da página guarda as suas escolhas. Quem abrir o link vê o mesmo tema.',
    address: 'Endereço',
    copyLink: 'Copiar o link',
    linkCopied: 'Link copiado'
  },
  look,
  showcase
}

export type TemaTexts = typeof ptBR

export default ptBR
