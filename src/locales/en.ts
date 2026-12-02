import { tableColumnResizeEn } from '../components/common/TableColumnResize/locales.ts'
import { dateRangePickerEn } from '../components/common/DateRangePicker/locales.ts'
import { fileUploadEn } from '../components/common/FileUpload/locales.ts'
import { codeBlockEn } from '../components/common/CodeBlock/locales.ts'
import { stepperEn } from '../components/common/Stepper/locales.ts'
import { boardEn } from '../components/common/Board/locales.ts'
import { enBase } from './enBase.ts'

import type { Locale } from './types.ts'

export const en: Locale = {
  ...enBase,
  experimental: {
    board: boardEn,
    codeBlock: codeBlockEn,
    dateRangePicker: dateRangePickerEn,
    fileUpload: fileUploadEn,
    stepper: stepperEn,
    tableColumnResize: tableColumnResizeEn
  }
}

export default en
