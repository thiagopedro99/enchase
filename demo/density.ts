import { useEffect } from 'react'

export const useDensity = (compact: boolean) => {
  useEffect(() => {
    if (!compact) return undefined

    document.documentElement.dataset.density = 'compact'

    return () => {
      delete document.documentElement.dataset.density
    }
  }, [compact])
}
