import { Fragment, cloneElement, isValidElement } from 'react'

import type { ReactNode } from 'react'

type Line = ReactNode[]

const lastOf = (lines: Line[]): Line => lines[lines.length - 1] ?? []

const append = (lines: Line[], next: Line[]): Line[] => [...lines.slice(0, -1), [...lastOf(lines), ...(next[0] ?? [])], ...next.slice(1)]

const fromText = (text: string): Line[] =>
  text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((part) => (part === '' ? [] : [part]))

const fromNode = (node: ReactNode, key: string): Line[] => {
  if (typeof node === 'string') return fromText(node)
  if (typeof node === 'number') return fromText(String(node))
  if (Array.isArray(node)) return node.reduce<Line[]>((lines, child, index) => append(lines, fromNode(child, `${key}-${index}`)), [[]])
  if (!isValidElement<{ children?: ReactNode | undefined }>(node)) return [[]]
  if (node.type === Fragment) return fromNode(node.props.children, key)
  if (typeof node.type !== 'string') return [[cloneElement(node, { key })]]

  const inner = fromNode(node.props.children, key)

  if (inner.length === 1) return [[cloneElement(node, { key })]]

  return inner.map((line, index) => (line.length === 0 ? [] : [cloneElement(node, { key: `${key}-${index}` }, ...line)]))
}

export const splitLines = (node: ReactNode): Line[] => {
  const lines = fromNode(node, 'line')

  return lines.length > 1 && lastOf(lines).length === 0 ? lines.slice(0, -1) : lines
}
