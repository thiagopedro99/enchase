import serverSource from '../subcomponentes/ServerForm/index.tsx?raw'
import plainSource from '../subcomponentes/PlainForm/index.tsx?raw'
import hookSource from '../subcomponentes/HookForm/index.tsx?raw'
import ServerForm from '../subcomponentes/ServerForm/index.tsx'
import PlainForm from '../subcomponentes/PlainForm/index.tsx'
import HookForm from '../subcomponentes/HookForm/index.tsx'

import type { LessonFile, WiringRow } from '../types.ts'
import type { ReactNode } from 'react'

const anatomyFiles: LessonFile[] = [
  {
    name: 'O campo',
    language: 'tsx',
    code: ['<Input', '  label="E-mail"', '  helperText="Só para avisos da conta."', '  required', '  error={problemas.email}', '/>'].join('\n')
  }
]

const plainFiles: LessonFile[] = [{ name: 'PlainForm.tsx', language: 'tsx', code: plainSource }]

const serverFiles: LessonFile[] = [{ name: 'ServerForm.tsx', language: 'tsx', code: serverSource }]

const hookFiles: LessonFile[] = [
  { name: 'Instalação', language: 'bash', code: 'npm install react-hook-form @hookform/resolvers zod' },
  { name: 'HookForm.tsx', language: 'tsx', code: hookSource }
]

const wiringRows: WiringRow[] = [
  { field: 'Input', empty: "''", wiring: 'register' },
  { field: 'Select', empty: "''", wiring: 'register' },
  { field: 'Checkbox', empty: 'false', wiring: 'register' },
  { field: 'Combobox', empty: 'null', wiring: 'Controller, com value e onValueChange' },
  { field: 'DatePicker', empty: 'null', wiring: 'Controller, com value e onValueChange' },
  { field: 'RadioGroup', empty: "''", wiring: 'Controller, com value e onValueChange' }
]

const ptBR = {
  title: 'Formulários',
  header: {
    eyebrow: 'Guia',
    title: 'Formulários com validação',
    lead: 'Como ligar os campos da Enchase à validação, com ou sem uma biblioteca de formulário. Cada formulário desta página roda de verdade, e o código ao lado é o arquivo que está rodando.'
  },
  anatomy: {
    email: 'E-mail',
    helper: 'Só para avisos da conta.',
    error: 'Informe um e-mail válido, como voce@empresa.com.',
    switchLabel: 'Mostrar uma mensagem de erro',
    switchHelper: 'A mensagem toma o lugar do texto de ajuda, e o campo se marca como inválido.'
  },
  wiring: {
    caption: 'Como cada campo se liga ao react-hook-form',
    columns: { field: 'Campo', empty: 'Sem nada escolhido', wiring: 'Como ligar' },
    rows: wiringRows
  },
  field: {
    title: 'O que cada campo já faz',
    demoLabel: 'Um campo com ajuda e com erro',
    files: anatomyFiles,
    body: (fields: string[]) => (
      <>
        <p>Quatro props cuidam do que um campo de formulário precisa dizer, para quem vê e para quem ouve:</p>
        <ul>
          <li>
            <code>label</code> é o rótulo do campo: clicar no texto leva ao campo, e o leitor de tela lê o nome.
          </li>
          <li>
            <code>helperText</code> é a descrição, lida junto com o campo.
          </li>
          <li>
            <code>required</code> vai ao elemento nativo e marca o rótulo.
          </li>
          <li>
            <code>error</code> recebe a mensagem. O campo se marca como inválido, mostra a mensagem como um alerta, que o leitor de tela anuncia na hora, e ela toma o lugar do <code>helperText</code> enquanto existe.
          </li>
        </ul>
        <p>
          A prop <code>error</code> é a mesma em {fields.length} componentes: {fields.join(', ')}. Validar é decidir a mensagem de cada campo, e o resto do guia mostra três jeitos de fazer isso.
        </p>
      </>
    )
  },
  plain: {
    title: 'Validar ao enviar, sem biblioteca',
    demoLabel: 'Formulário validado ao enviar',
    Form: PlainForm,
    files: plainFiles,
    body: (
      <>
        <p>Para um formulário pequeno, o estado do React basta. Envie este vazio e depois corrija um campo de cada vez.</p>
        <ul>
          <li>
            <code>noValidate</code> no <code>form</code> desliga os balões do navegador, e as mensagens passam a ser as suas.
          </li>
          <li>
            Uma função confere os valores e devolve a mensagem de cada campo. O resultado vai direto para a prop <code>error</code>.
          </li>
          <li>
            No envio com erro, o foco vai para o primeiro campo com problema, achado pelo <code>name</code>.
          </li>
          <li>Antes da primeira tentativa ninguém é cobrado por um campo que ainda não terminou de preencher. Depois dela, cada mudança confere de novo e a mensagem some assim que o campo fica certo.</li>
          <li>Não é preciso um resumo no topo: cada campo anuncia a própria mensagem.</li>
        </ul>
      </>
    )
  },
  server: {
    title: 'O erro que vem do servidor',
    demoLabel: 'Formulário com resposta do servidor',
    Form: ServerForm,
    files: serverFiles,
    body: (
      <>
        <p>Algumas regras só o servidor conhece, como um e-mail que já está em uso. A resposta entra no mesmo lugar das outras mensagens.</p>
        <ul>
          <li>
            <code>loading</code> no <code>Button</code> mostra que o envio está em curso e ignora cliques e novos envios enquanto isso.
          </li>
          <li>
            Quando a resposta aponta um campo, a mensagem entra no <code>error</code> dele e o foco volta para lá.
          </li>
          <li>
            Quando o erro não é de nenhum campo, ele vai num <code>Alert</code> acima do formulário.
          </li>
          <li>Ao digitar de novo, a mensagem do servidor some, porque ela já não fala do que está no campo.</li>
        </ul>
      </>
    )
  },
  library: {
    title: 'Com react-hook-form e Zod',
    demoLabel: 'Formulário com react-hook-form e Zod',
    Form: HookForm,
    files: hookFiles,
    body: (
      <>
        <p>
          Num formulário grande, uma biblioteca guarda os valores e um schema descreve as regras. Os campos funcionam com o <code>react-hook-form</code> e o Zod sem adaptador. Essas bibliotecas não fazem parte da Enchase: o seu app as instala.
        </p>
        <ul>
          <li>
            <code>Input</code>, <code>Select</code> e <code>Checkbox</code> aceitam <code>ref</code> e os atributos do elemento nativo, então o <code>register</code> basta.
          </li>
          <li>
            <code>Combobox</code>, <code>DatePicker</code> e <code>RadioGroup</code> avisam a escolha em <code>onValueChange</code>, então vão por <code>Controller</code>, com <code>value</code> e <code>onValueChange</code> escritos à mão. Não espalhe o <code>field</code> neles.
          </li>
          <li>
            A mensagem do schema vai para a mesma prop <code>error</code>, e depois de um envio com erro a biblioteca põe o foco no primeiro campo inválido.
          </li>
        </ul>
      </>
    ),
    closing: (guide: ReactNode) => (
      <p>
        O valor do <code>DatePicker</code> é o texto <code>AAAA-MM-DD</code>, sem hora e sem fuso, então o schema o confere como texto. A mesma receita, em inglês e com o que os testes garantem, está no {guide}.
      </p>
    ),
    guideLink: 'guia de formulários da documentação'
  }
}

export type FormulariosTexts = typeof ptBR

export default ptBR
