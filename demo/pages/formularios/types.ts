import type { ReactNode } from 'react'

export interface LessonFile {
  name: string
  language: 'tsx' | 'bash'
  code: string
}

export interface LessonProps {
  id: string
  title: string
  demoLabel: string
  demo: ReactNode
  files: LessonFile[]
  children: ReactNode
}

export interface WiringRow {
  field: string
  empty: string
  wiring: string
}
