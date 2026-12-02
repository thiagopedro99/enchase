import type { CodeLanguage } from '../../components/CodeBlock/types.ts'
import type { Look } from '../landing/types.ts'
import type { ComponentType } from 'react'

export type ExampleId = 'login' | 'painel' | 'tabela' | 'registro' | 'configuracoes' | 'cadastro'

export interface ExampleFile {
  name: string
  language: CodeLanguage
  code: string
}

export interface ExampleTexts {
  label: string
  title: string
  summary: string
  address: string
}

export interface ExampleDefinition {
  id: ExampleId
  components: string[]
  Screen: ComponentType
  files: ExampleFile[]
}

export type Example = ExampleDefinition & ExampleTexts

export interface ExemplosProps {
  look: Look
  onLookChange: (look: Look) => void
}
