import serverSource from '../subcomponentes/ServerForm/en.tsx?raw'
import plainSource from '../subcomponentes/PlainForm/en.tsx?raw'
import hookSource from '../subcomponentes/HookForm/en.tsx?raw'
import ServerForm from '../subcomponentes/ServerForm/en.tsx'
import PlainForm from '../subcomponentes/PlainForm/en.tsx'
import HookForm from '../subcomponentes/HookForm/en.tsx'

import type { FormulariosTexts } from './pt-BR.tsx'
import type { LessonFile, WiringRow } from '../types.ts'
import type { ReactNode } from 'react'

const anatomyFiles: LessonFile[] = [
  {
    name: 'The field',
    language: 'tsx',
    code: ['<Input', '  label="Email"', '  helperText="Only for account notices."', '  required', '  error={problems.email}', '/>'].join('\n')
  }
]

const plainFiles: LessonFile[] = [{ name: 'PlainForm.tsx', language: 'tsx', code: plainSource }]

const serverFiles: LessonFile[] = [{ name: 'ServerForm.tsx', language: 'tsx', code: serverSource }]

const hookFiles: LessonFile[] = [
  { name: 'Installation', language: 'bash', code: 'npm install react-hook-form @hookform/resolvers zod' },
  { name: 'HookForm.tsx', language: 'tsx', code: hookSource }
]

const wiringRows: WiringRow[] = [
  { field: 'Input', empty: "''", wiring: 'register' },
  { field: 'Select', empty: "''", wiring: 'register' },
  { field: 'Checkbox', empty: 'false', wiring: 'register' },
  { field: 'Combobox', empty: 'null', wiring: 'Controller, with value and onValueChange' },
  { field: 'DatePicker', empty: 'null', wiring: 'Controller, with value and onValueChange' },
  { field: 'RadioGroup', empty: "''", wiring: 'Controller, with value and onValueChange' }
]

const en: FormulariosTexts = {
  title: 'Forms',
  header: {
    eyebrow: 'Guide',
    title: 'Forms with validation',
    lead: 'How to connect the Enchase fields to validation, with or without a form library. Every form on this page really runs, and the code next to it is the file that is running.'
  },
  anatomy: {
    email: 'Email',
    helper: 'Only for account notices.',
    error: 'Enter a valid email, like you@company.com.',
    switchLabel: 'Show an error message',
    switchHelper: 'The message takes the place of the helper text, and the field marks itself as invalid.'
  },
  wiring: {
    caption: 'How each field connects to react-hook-form',
    columns: { field: 'Field', empty: 'Nothing chosen', wiring: 'How to connect' },
    rows: wiringRows
  },
  field: {
    title: 'What each field already does',
    demoLabel: 'A field with help and with an error',
    files: anatomyFiles,
    body: (fields: string[]) => (
      <>
        <p>Four props cover what a form field needs to say, to people who see it and people who hear it:</p>
        <ul>
          <li>
            <code>label</code> is the label of the field: clicking the text goes to the field, and the screen reader reads the name.
          </li>
          <li>
            <code>helperText</code> is the description, read together with the field.
          </li>
          <li>
            <code>required</code> goes to the native element and marks the label.
          </li>
          <li>
            <code>error</code> receives the message. The field marks itself as invalid and shows the message as an alert, which the screen reader announces right away, and the message takes the place of the <code>helperText</code> while it exists.
          </li>
        </ul>
        <p>
          The <code>error</code> prop is the same in {fields.length} components: {fields.join(', ')}. Validating is deciding the message of each field, and the rest of the guide shows three ways to do it.
        </p>
      </>
    )
  },
  plain: {
    title: 'Validate on submit, without a library',
    demoLabel: 'Form validated on submit',
    Form: PlainForm,
    files: plainFiles,
    body: (
      <>
        <p>For a small form, React state is enough. Submit this one empty, then fix one field at a time.</p>
        <ul>
          <li>
            <code>noValidate</code> on the <code>form</code> turns off the browser bubbles, and the messages become yours.
          </li>
          <li>
            A function checks the values and returns the message of each field. The result goes straight to the <code>error</code> prop.
          </li>
          <li>
            When a submit has errors, focus goes to the first field with a problem, found by its <code>name</code>.
          </li>
          <li>Before the first attempt nobody is blamed for a field they have not finished filling in. After it, every change checks again, and the message goes away as soon as the field is right.</li>
          <li>There is no need for a summary at the top: each field announces its own message.</li>
        </ul>
      </>
    )
  },
  server: {
    title: 'The error that comes from the server',
    demoLabel: 'Form with an answer from the server',
    Form: ServerForm,
    files: serverFiles,
    body: (
      <>
        <p>Some rules only the server knows, like an email that is already in use. The answer goes in the same place as the other messages.</p>
        <ul>
          <li>
            <code>loading</code> on the <code>Button</code> shows that the submit is in progress and ignores clicks and new submits meanwhile.
          </li>
          <li>
            When the answer points to a field, the message goes into its <code>error</code> and focus returns there.
          </li>
          <li>
            When the error belongs to no field, it goes in an <code>Alert</code> above the form.
          </li>
          <li>When the person types again, the server message goes away, because it no longer talks about what is in the field.</li>
        </ul>
      </>
    )
  },
  library: {
    title: 'With react-hook-form and Zod',
    demoLabel: 'Form with react-hook-form and Zod',
    Form: HookForm,
    files: hookFiles,
    body: (
      <>
        <p>
          In a large form, a library keeps the values and a schema describes the rules. The fields work with <code>react-hook-form</code> and Zod without an adapter. These libraries are not part of Enchase: your app installs them.
        </p>
        <ul>
          <li>
            <code>Input</code>, <code>Select</code> and <code>Checkbox</code> accept <code>ref</code> and the attributes of the native element, so <code>register</code> is enough.
          </li>
          <li>
            <code>Combobox</code>, <code>DatePicker</code> and <code>RadioGroup</code> report the choice in <code>onValueChange</code>, so they go through <code>Controller</code>, with <code>value</code> and <code>onValueChange</code> written by hand. Do not spread the <code>field</code> on them.
          </li>
          <li>
            The message of the schema goes to the same <code>error</code> prop, and after a submit with errors the library puts focus on the first invalid field.
          </li>
        </ul>
      </>
    ),
    closing: (guide: ReactNode) => (
      <p>
        The value of the <code>DatePicker</code> is the text <code>YYYY-MM-DD</code>, with no time and no time zone, so the schema checks it as text. The same recipe, with what the tests guarantee, is in the {guide}.
      </p>
    ),
    guideLink: 'forms guide in the documentation'
  }
}

export default en
