import axe from 'axe-core'

import type { ElementContext } from 'axe-core'

const pageRules = {
  region: 'a component is audited alone, so its content has no page landmarks around it',
  'landmark-one-main': 'a page rule: the test page has no main landmark of its own',
  'page-has-heading-one': 'a page rule: the test page has no h1 of its own',
  bypass: 'a page rule: there is no block of repeated content to skip'
} as const

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

const textOf = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim()

const expandedItemNamedByOwnLabel = (element: Element) => {
  const label = element.querySelector(':scope > [data-slot="tree-row"] > [data-slot="tree-label"]')
  const ids = (element.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)

  if (element.getAttribute('role') !== 'treeitem' || element.querySelector(':scope > [role="group"]') === null || label === null || ids.length === 0) return false

  const name = textOf(ids.map((id) => element.ownerDocument.getElementById(id)?.textContent).join(' '))

  return name !== '' && name === textOf(label.textContent)
}

const acceptedFindings = [
  {
    rule: 'label-content-name-mismatch',
    reason: 'axe-core issue 5505 (open, fix proposed in pull request 5509): axe counts the text of the child items of an expanded tree item as part of its visible text, and the name of a tree item is its own label by design, so only an expanded item whose name is the text of its own label is accepted',
    accepts: expandedItemNamedByOwnLabel
  }
]

export const accessibilityViolations = async (context: ElementContext) => {
  const rules = Object.fromEntries([['color-contrast', { enabled: true }], ...Object.keys(pageRules).map((id) => [id, { enabled: false }])])
  const results = await axe.run(context, { runOnly: { type: 'tag', values: tags }, rules, elementRef: true })

  return results.violations.flatMap((rule) =>
    rule.nodes
      .filter((node) => !acceptedFindings.some((finding) => finding.rule === rule.id && node.element !== undefined && finding.accepts(node.element)))
      .map((node) => `${rule.id}: ${node.target.join(' ')}: ${node.failureSummary ?? ''}`)
  )
}

export const regionViolations = async () => {
  const results = await axe.run(document, { runOnly: { type: 'rule', values: ['region'] } })

  return results.violations.flatMap((rule) => rule.nodes.map((node) => `${rule.id}: ${node.target.join(' ')}: ${node.html}`))
}
