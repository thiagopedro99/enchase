import { useEffect, useLayoutEffect, useState } from 'react'

import { readPortalContainer, resolvePortalContainer } from '@utils/portalContainer.ts'

import type { PortalContainer } from '@utils/portalContainer.ts'

export const usePortalContainer = (container: PortalContainer | undefined) => {
  const [target, setTarget] = useState<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const element = readPortalContainer(container)

    if (!element && typeof container === 'function') return

    setTarget(element ?? document.body)
  }, [container])

  useEffect(() => {
    setTarget(resolvePortalContainer(container))
  }, [container])

  return target
}
