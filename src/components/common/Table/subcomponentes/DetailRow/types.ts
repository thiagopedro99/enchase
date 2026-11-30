import type { ReactNode, HTMLAttributes } from 'react'

export interface DetailRowProps extends Omit<HTMLAttributes<HTMLTableRowElement>, 'children'> {
  colSpan: number
  children?: ReactNode | undefined
}
