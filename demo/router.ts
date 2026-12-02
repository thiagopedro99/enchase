import { useSyncExternalStore } from 'react'

import { knownPlaceOf, paths, trimPath } from './language.ts'

const listeners = new Set<() => void>()

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  window.addEventListener('popstate', notify)

  return () => {
    listeners.delete(notify)
    window.removeEventListener('popstate', notify)
  }
}

const settle = (hash: string) => {
  const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null

  if (target) target.scrollIntoView()
  else window.scrollTo(0, 0)
}

export const navigate = (href: string) => {
  const url = new URL(href, window.location.href)

  if (!knownPlaceOf(url.pathname)) {
    window.location.assign(href)

    return
  }

  window.history.pushState(null, '', `${url.pathname}${url.search}${url.hash}`)
  listeners.forEach((notify) => notify())
  window.requestAnimationFrame(() => settle(url.hash))
}

export const usePath = () =>
  useSyncExternalStore(
    subscribe,
    () => trimPath(window.location.pathname),
    () => paths['pt-BR'].home
  )

export const setSearch = (search: string) => {
  window.history.pushState(null, '', `${window.location.pathname}${search}`)
  listeners.forEach((notify) => notify())
}

export const replaceSearch = (search: string) => {
  window.history.replaceState(null, '', `${window.location.pathname}${search}${window.location.hash}`)
  listeners.forEach((notify) => notify())
}

export const useSearch = () =>
  useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => ''
  )
