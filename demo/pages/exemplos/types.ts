import type { CodeLanguage } from '../../components/CodeBlock/types.ts'
import type { Look } from '../landing/types.ts'
import type { ComponentType } from 'react'

export interface ExampleFile {
  name: string
  language: CodeLanguage
  code: string
}

export interface Example {
  id: string
  label: string
  title: string
  summary: string
  address: string
  components: string[]
  Screen: ComponentType
  files: ExampleFile[]
}

export interface ExemplosProps {
  look: Look
  onLookChange: (look: Look) => void
}
