import type { TableColumnResizeLabels } from '@components/common/TableColumnResize/locales.ts'
import type { DateRangePickerLabels } from '@components/common/DateRangePicker/locales.ts'
import type { FileUploadLabels } from '@components/common/FileUpload/locales.ts'
import type { CodeBlockLabels } from '@components/common/CodeBlock/locales.ts'
import type { StepperLabels } from '@components/common/Stepper/locales.ts'
import type { BoardLabels } from '@components/common/Board/locales.ts'
import type { UILabels } from '@components/uiProvider/types.ts'

export type Direction = 'ltr' | 'rtl'

type ExperimentalMessages = {
  board?: Partial<BoardLabels> | undefined
  codeBlock?: Partial<CodeBlockLabels> | undefined
  dateRangePicker?: Partial<DateRangePickerLabels> | undefined
  fileUpload?: Partial<FileUploadLabels> | undefined
  stepper?: Partial<StepperLabels> | undefined
  tableColumnResize?: Partial<TableColumnResizeLabels> | undefined
}

export type Locale = {
  locale: string
  dir: Direction
  messages: UILabels
  experimental?: ExperimentalMessages | undefined
}
