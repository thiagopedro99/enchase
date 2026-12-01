import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { buildTreeModel, initialActive, resolveActive, siblingsOf, textOf, visibleValues } from './treeModel.ts'
import { computeMarks, selectSingle, toggleMark } from './treeSelection.ts'
import { useControllableState } from '@hooks/useControllableState.ts'
import { useListNavigation } from '@hooks/useListNavigation.ts'
import { createTreeStore } from './treeStore.ts'

import type { TreeContext, UseTreeOptions, UseTreeReturn } from './types.ts'
import type { FocusEvent, KeyboardEvent } from 'react'

const typeable = /^[\p{L}\p{N}]$/u

export const useTree = ({
  items,
  expandedValues,
  defaultExpandedValues,
  onExpandedValuesChange,
  selectionMode,
  selectedValues,
  defaultSelectedValues,
  onSelectedValuesChange,
  cascade,
  onAction
}: UseTreeOptions): UseTreeReturn => {
  const [expanded, setExpanded] = useControllableState<string[]>(expandedValues, defaultExpandedValues ?? [], onExpandedValuesChange)
  const [selected, setSelected] = useControllableState<string[]>(selectedValues, defaultSelectedValues ?? [], onSelectedValuesChange)
  const model = useMemo(() => buildTreeModel(items), [items])
  const expandedSet = useMemo(() => new Set(expanded), [expanded])
  const marks = useMemo(() => computeMarks(model, selectionMode, selected, cascade), [model, selectionMode, selected, cascade])
  const visible = useMemo(() => visibleValues(model, expandedSet), [model, expandedSet])
  const visibleIndex = useMemo(() => new Map(visible.map((value, index) => [value, index])), [visible])
  const entries = useMemo(() => visible.map((value) => ({ text: textOf(model.nodes.get(value)) })), [visible, model])
  const [store] = useState(() => createTreeStore({ expanded: expandedSet, marks, active: initialActive(visible, marks, selectionMode) }))
  const [elements] = useState(() => new Map<string, HTMLLIElement>())
  const [owners] = useState(() => new WeakMap<Element, string>())
  const navigate = useListNavigation({ items: entries, loop: false, typeahead: true })
  const latest = useRef({ model, expanded, setExpanded, selected, setSelected, selectionMode, cascade, onAction })

  latest.current = { model, expanded, setExpanded, selected, setSelected, selectionMode, cascade, onAction }

  useLayoutEffect(() => {
    const active = resolveActive(store.get().active, model, visibleIndex, () => initialActive(visible, marks, selectionMode))

    store.replace({ expanded: expandedSet, marks, active })
  }, [store, model, expandedSet, marks, visible, visibleIndex, selectionMode])

  const register = useCallback(
    (value: string, element: HTMLLIElement) => {
      elements.set(value, element)
      owners.set(element, value)

      return () => {
        if (elements.get(value) === element) elements.delete(value)
      }
    },
    [elements, owners]
  )

  const focusItem = useCallback(
    (value: string) => {
      const element = elements.get(value)

      store.activate(value)
      element?.focus({ preventScroll: true })
      element?.firstElementChild?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    },
    [elements, store]
  )

  const toggleOpen = useCallback(
    (value: string) => {
      const state = latest.current

      if (!state.model.nodes.get(value)?.opens) return

      const opening = !state.expanded.includes(value)
      const element = elements.get(value)

      state.setExpanded(opening ? [...state.expanded, value] : state.expanded.filter((entry) => entry !== value))

      if (!opening && element && element !== document.activeElement && element.contains(document.activeElement)) focusItem(value)
    },
    [elements, focusItem]
  )

  const activate = useCallback(
    (value: string) => {
      const state = latest.current
      const node = state.model.nodes.get(value)

      if (!node) return

      if (state.selectionMode === 'single') {
        const next = selectSingle(state.model, state.selected, value)

        if (next) state.setSelected(next)
      } else if (state.selectionMode === 'multiple') {
        const next = toggleMark(state.model, state.selected, value, state.cascade)

        if (next) state.setSelected(next)
      } else {
        if (!node.item.disabled) state.onAction?.(value)

        toggleOpen(value)
      }
    },
    [toggleOpen]
  )

  const expandSiblings = (value: string) => {
    const closed = siblingsOf(model, value).filter((sibling) => model.nodes.get(sibling)?.opens && !expandedSet.has(sibling))

    if (closed.length > 0) setExpanded([...expanded, ...closed])
  }

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const value = owners.get(event.target as Element)
    const node = value === undefined ? undefined : model.nodes.get(value)

    if (value === undefined || !node || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.shiftKey && event.key.length > 1) return

    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight'
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft'

    if (event.key === forward) {
      event.preventDefault()

      if (!node.opens) return
      if (!expandedSet.has(value)) toggleOpen(value)
      else if (node.childValues[0] !== undefined) focusItem(node.childValues[0])

      return
    }

    if (event.key === backward) {
      event.preventDefault()

      if (node.opens && expandedSet.has(value)) toggleOpen(value)
      else if (node.parent !== undefined) focusItem(node.parent)

      return
    }

    if (event.key === '*') {
      event.preventDefault()
      expandSiblings(value)

      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      activate(value)

      return
    }

    if (event.key === ' ') {
      event.preventDefault()

      if (selectionMode === 'none') toggleOpen(value)
      else activate(value)

      return
    }

    if (event.key.length === 1 && !typeable.test(event.key)) return

    const target = navigate(event, visibleIndex.get(value) ?? -1)

    if (target === undefined || visible[target] === undefined) return

    event.preventDefault()
    focusItem(visible[target])
  }

  const onFocus = (event: FocusEvent<HTMLUListElement>) => {
    const value = owners.get(event.target)

    if (value !== undefined) store.activate(value)
  }

  const context = useMemo<TreeContext>(() => ({ store, mode: selectionMode, register, toggleOpen, activate }), [store, selectionMode, register, toggleOpen, activate])

  return { context, onKeyDown, onFocus }
}
