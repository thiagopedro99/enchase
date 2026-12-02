export type PortalContainer = HTMLElement | (() => HTMLElement | null) | null

export const readPortalContainer = (container: PortalContainer | undefined) => (typeof container === 'function' ? container() : container)

export const resolvePortalContainer = (container: PortalContainer | undefined) => readPortalContainer(container) ?? document.body
