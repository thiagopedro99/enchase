import { Card, Container, Link, Table } from 'enchase'

import { anatomyFiles, fieldsWithError, formsGuideUrl, hookFiles, plainFiles, serverFiles, wiring } from './defaultData.ts'
import ServerForm from './subcomponentes/ServerForm/index.tsx'
import PlainForm from './subcomponentes/PlainForm/index.tsx'
import PageHeader from '../../components/PageHeader/index.tsx'
import HookForm from './subcomponentes/HookForm/index.tsx'
import SitePage from '../../components/SitePage/index.tsx'
import Anatomy from './subcomponentes/Anatomy/index.tsx'
import Lesson from './subcomponentes/Lesson/index.tsx'
import styles from './styles.module.css'

import type { WiringRow } from './types.ts'
import type { TableColumn } from 'enchase'

const columns: TableColumn<WiringRow>[] = [
  { key: 'field', header: 'Campo', rowHeader: true, cell: ({ field }) => <code>{field}</code> },
  { key: 'empty', header: 'Sem nada escolhido', cell: ({ empty }) => <code>{empty}</code> },
  { key: 'wiring', header: 'Como ligar' }
]

const Formularios = () => (
  <SitePage title="Formulários">
    <section aria-labelledby="formularios-title">
      <PageHeader
        id="formularios-title"
        eyebrow="Guia"
        title="Formulários com validação"
        lead="Como ligar os campos da Enchase à validação, com ou sem uma biblioteca de formulário. Cada formulário desta página roda de verdade, e o código ao lado é o arquivo que está rodando."
      />

      <Container maxWidth="xl" className={styles.body}>
        <Lesson id="formularios-campo" title="O que cada campo já faz" demoLabel="Um campo com ajuda e com erro" demo={<Anatomy />} files={anatomyFiles}>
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
            A prop <code>error</code> é a mesma em {fieldsWithError.length} componentes: {fieldsWithError.join(', ')}. Validar é decidir a mensagem de cada campo, e o resto do guia mostra três jeitos de fazer isso.
          </p>
        </Lesson>

        <Lesson id="formularios-envio" title="Validar ao enviar, sem biblioteca" demoLabel="Formulário validado ao enviar" demo={<PlainForm />} files={plainFiles}>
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
        </Lesson>

        <Lesson id="formularios-servidor" title="O erro que vem do servidor" demoLabel="Formulário com resposta do servidor" demo={<ServerForm />} files={serverFiles}>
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
        </Lesson>

        <Lesson id="formularios-biblioteca" title="Com react-hook-form e Zod" demoLabel="Formulário com react-hook-form e Zod" demo={<HookForm />} files={hookFiles}>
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

          <Card variant="outlined" padding="0" className={styles.wiring}>
            <Table caption="Como cada campo se liga ao react-hook-form" columns={columns} rows={wiring} getRowKey={({ field }) => field} size="sm" />
          </Card>

          <p>
            O valor do <code>DatePicker</code> é o texto <code>AAAA-MM-DD</code>, sem hora e sem fuso, então o schema o confere como texto. A mesma receita, em inglês e com o que os testes garantem, está no{' '}
            <Link href={formsGuideUrl} native>
              guia de formulários da documentação
            </Link>
            .
          </p>
        </Lesson>
      </Container>
    </section>
  </SitePage>
)

export default Formularios
