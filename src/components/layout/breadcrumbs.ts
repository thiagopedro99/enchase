import { isCurrentHref, isInternalHref, isSamePageHash } from '@utils/href.ts'

import type { BreadcrumbItem } from '../common/Breadcrumbs/types.ts'
import type { SidebarItem } from '../common/Sidebar/types.ts'
import type { DeriveBreadcrumbsInput } from './types.ts'

type RouteItem = SidebarItem & { href: string }

const isRouteOf =
  (currentHref: string | undefined) =>
  (item: SidebarItem): item is RouteItem =>
    Boolean(item.href) && !item.native && isInternalHref(item.href as string) && !isSamePageHash(item.href as string, currentHref)

export const deriveBreadcrumbs = ({ sections, pageSections, currentHref, pageTitle, activePageSectionId }: DeriveBreadcrumbsInput): BreadcrumbItem[] => {
  const routes = sections.flatMap((section) => section.items).filter(isRouteOf(currentHref))
  const root = routes.filter((item) => item.exact && isCurrentHref(item.href, currentHref)).sort((a, b) => a.href.length - b.href.length)[0]
  const home = routes.find((item) => item.href === '/') ?? root
  const current = routes.filter((item) => isCurrentHref(item.href, currentHref, item.exact)).sort((a, b) => b.href.length - a.href.length)[0]
  const section = pageSections.flatMap((group) => group.items).find((item) => item.id === activePageSectionId)
  const trail: BreadcrumbItem[] = []

  if (home && current?.id !== home.id) trail.push({ value: home.id, label: home.label, href: home.href })
  if (current) trail.push({ value: current.id, label: current.label, href: current.href })
  else if (pageTitle) trail.push({ value: 'current-page', label: pageTitle })
  if (section) trail.push({ value: section.id, label: section.label, href: section.href })

  return trail
}
