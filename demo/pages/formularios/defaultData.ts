import serverSource from './subcomponentes/ServerForm/index.tsx?raw'
import plainSource from './subcomponentes/PlainForm/index.tsx?raw'
import hookSource from './subcomponentes/HookForm/index.tsx?raw'
import { docsUrl } from '../../defaultData.ts'

import type { LessonFile, WiringRow } from './types.ts'

export const formsGuideUrl = `${docsUrl}?path=/docs/system-forms-guide--docs`

export const fieldsWithError = ['Input', 'Textarea', 'NumberInput', 'Select', 'Combobox', 'DatePicker', 'Checkbox', 'Switch', 'CheckboxGroup', 'RadioGroup']

export const anatomyFiles: LessonFile[] = [
  {
    name: 'O campo',
    language: 'tsx',
    code: ['<Input', '  label="E-mail"', '  helperText="Só para avisos da conta."', '  required', '  error={problemas.email}', '/>'].join('\n')
  }
]

export const plainFiles: LessonFile[] = [{ name: 'PlainForm.tsx', language: 'tsx', code: plainSource }]

export const serverFiles: LessonFile[] = [{ name: 'ServerForm.tsx', language: 'tsx', code: serverSource }]

export const hookFiles: LessonFile[] = [
  { name: 'Instalação', language: 'bash', code: 'npm install react-hook-form @hookform/resolvers zod' },
  { name: 'HookForm.tsx', language: 'tsx', code: hookSource }
]

export const lessonFiles = [plainFiles, serverFiles, hookFiles]

export const wiring: WiringRow[] = [
  { field: 'Input', empty: "''", wiring: 'register' },
  { field: 'Select', empty: "''", wiring: 'register' },
  { field: 'Checkbox', empty: 'false', wiring: 'register' },
  { field: 'Combobox', empty: 'null', wiring: 'Controller, com value e onValueChange' },
  { field: 'DatePicker', empty: 'null', wiring: 'Controller, com value e onValueChange' },
  { field: 'RadioGroup', empty: "''", wiring: 'Controller, com value e onValueChange' }
]
