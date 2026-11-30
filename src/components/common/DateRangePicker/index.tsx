import { useEffect, useId, useMemo, useRef } from 'react'

import { defaultFullWidth, defaultOpen, defaultValue, defaultVariant, popupOffset, popupPlacement, rangeSeparator } from './defaultData.ts'
import { DateRangePickerCalendar } from './subcomponentes/DateRangePickerCalendar/index.tsx'
import { DateRangePickerToggle } from './subcomponentes/DateRangePickerToggle/index.tsx'
import { useLabelPlacement } from '@components/colorMode/themeDefaults.ts'
import { useDateRangePicker } from './useDateRangePicker.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.tsx'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import { mergeRefs } from '@utils/mergeRefs.ts'
import { Popover } from '../Popover/index.tsx'
import styles from './styles.module.css'

import type { DateRangePickerProps } from './types.ts'

export const DateRangePicker = ({
  value,
  defaultValue: initialValue = defaultValue,
  onValueChange,
  min,
  max,
  isDateDisabled,
  firstDayOfWeek,
  locale,
  label,
  ariaLabel,
  labelPlacement,
  variant = defaultVariant,
  error,
  helperText,
  required,
  fullWidth = defaultFullWidth,
  disabled,
  readOnly,
  open,
  defaultOpen: initiallyOpen = defaultOpen,
  onOpenChange,
  container,
  animation,
  id,
  startName,
  endName,
  form,
  labels: labelOverrides,
  wrapperClassName,
  wrapperStyle,
  popupClassName,
  popupStyle,
  ref,
  endRef
}: DateRangePickerProps) => {
  const generatedId = useId()
  const field = useDateRangePicker({ value, defaultValue: initialValue, onValueChange, min, max, isDateDisabled, locale, disabled, readOnly, open, defaultOpen: initiallyOpen, onOpenChange, labels: labelOverrides })
  const rootId = id ?? generatedId
  const labelId = `${rootId}-label`
  const errorId = `${rootId}-error`
  const helperId = `${rootId}-helper`
  const hasLabel = !!label
  const placement = useLabelPlacement(labelPlacement, variant)
  const floating = hasLabel && placement === 'floating'
  const hasError = !!error
  const describedBy = error ? errorId : helperText ? helperId : undefined
  const startRef = useRef<HTMLInputElement>(null)
  const startMerged = useMemo(() => mergeRefs(startRef, ref), [ref])
  const rootRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef(field.restore)

  restoreRef.current = field.restore

  useEffect(() => {
    const owner = form ? document.getElementById(form) : rootRef.current?.closest('form')

    if (!(owner instanceof HTMLFormElement)) return undefined

    const restore = () => restoreRef.current()

    owner.addEventListener('reset', restore)

    return () => owner.removeEventListener('reset', restore)
  }, [form])

  const wrapper = mergeProps(
    {
      ...slot('date-range-picker'),
      className: styles.wrapper,
      role: 'group',
      'aria-disabled': disabled ? true : undefined,
      'aria-labelledby': hasLabel ? labelId : undefined,
      'aria-label': hasLabel ? undefined : ariaLabel,
      'data-full-width': fullWidth ? '' : undefined,
      'data-label-placement': placement === 'floating' ? undefined : placement,
      'data-variant': variant === defaultVariant ? undefined : variant,
      'data-invalid': hasError ? '' : undefined,
      'data-disabled': disabled ? '' : undefined
    },
    { className: wrapperClassName, style: wrapperStyle }
  )

  const input = (edge: 'start' | 'end') => ({
    ...slot('date-range-picker', 'input'),
    className: styles.input,
    'data-edge': edge,
    'aria-label': edge === 'start' ? field.labels.startDate : field.labels.endDate,
    'aria-invalid': hasError || undefined,
    'aria-describedby': describedBy,
    type: 'text' as const,
    autoComplete: 'off',
    autoCorrect: 'off',
    spellCheck: false,
    required,
    disabled,
    readOnly,
    ...field.fieldProps(edge)
  })

  const labelElement = hasLabel && (
    <span id={labelId} className={styles.label} data-has-error={hasError ? '' : undefined} onClick={() => startRef.current?.focus()} {...slot('date-range-picker', 'label')}>
      {label}
      {required && <span aria-hidden="true" className={styles.required} {...slot('date-range-picker', 'required')} />}
    </span>
  )

  return (
    <div {...wrapper} id={rootId} ref={rootRef}>
      {placement !== 'floating' && labelElement}

      <div className={styles.field} data-has-label={floating ? '' : undefined} data-filled={field.filled ? '' : undefined} {...slot('date-range-picker', 'control')}>
        <input {...input('start')} ref={startMerged} id={`${rootId}-start`} />

        <span aria-hidden="true" className={styles.separator} {...slot('date-range-picker', 'separator')}>
          {rangeSeparator}
        </span>

        <input {...input('end')} ref={endRef} id={`${rootId}-end`} />

        <span aria-hidden="true" className={styles.fill} {...slot('date-range-picker', 'fill')} />

        {placement === 'floating' && labelElement}

        <fieldset aria-hidden="true" className={styles.outline} data-has-label={floating ? '' : undefined} data-has-error={hasError ? '' : undefined} {...slot('date-range-picker', 'outline')}>
          <legend>
            <span>
              {(floating ? label : undefined) ?? '​'}
              {floating && required && <span className={styles.required} />}
            </span>
          </legend>
        </fieldset>

        <Popover
          open={field.shown}
          onOpenChange={field.setOpen}
          role="dialog"
          ariaLabel={field.labels.chooseRange}
          placement={popupPlacement}
          offset={popupOffset}
          container={container}
          animation={animation}
          className={styles.anchor}
          contentClassName={popupClassName}
          contentStyle={popupStyle}
          content={<DateRangePickerCalendar range={field.range} min={min} max={max} isDateDisabled={isDateDisabled} firstDayOfWeek={firstDayOfWeek} locale={locale} autoFocus={field.autoFocus} onSelect={field.choose} />}
        >
          <DateRangePickerToggle disabled={field.inert} />
        </Popover>
      </div>

      {startName && <input type="hidden" name={startName} form={form} value={field.hiddenValues.start} disabled={disabled} />}

      {endName && <input type="hidden" name={endName} form={form} value={field.hiddenValues.end} disabled={disabled} />}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {field.announcement}
      </VisuallyHidden>

      {error && (
        <span id={errorId} role="alert" className={styles.error} {...slot('date-range-picker', 'error')}>
          {error}
        </span>
      )}

      {helperText && !error && (
        <span id={helperId} className={styles.helper} {...slot('date-range-picker', 'helper')}>
          {helperText}
        </span>
      )}
    </div>
  )
}

export default DateRangePicker
