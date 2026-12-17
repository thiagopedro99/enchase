import { useEffect, useMemo, useRef } from 'react'

import { CurrentHrefContext, NavigateContext } from './navigationContext.ts'
import { defaultMotionSettings } from '../../motion/defaultData.ts'
import { defaultBreakpoints, defaultDir, defaultLabels, defaultLocale } from './defaultData.ts'
import { breakpointCss } from './breakpointCss.ts'
import { UIContext } from './context.ts'
import { warnWithoutStylesheet } from '@utils/stylesheetCheck.ts'

import type { UIProviderProps } from './types.ts'

export const UIProvider = ({ children, motion, locale, labels, breakpoints, navigate, currentHref }: UIProviderProps) => {
  const navigateRef = useRef(navigate)
  const hasNavigate = navigate !== undefined

  const value = useMemo(
    () => ({
      motion: { ...defaultMotionSettings, ...motion, recipes: { ...defaultMotionSettings.recipes, ...motion?.recipes } },
      labels: { ...defaultLabels, ...locale?.messages, ...labels },
      dir: locale?.dir ?? defaultDir,
      locale: locale?.locale ?? defaultLocale,
      experimental: locale?.experimental,
      breakpoints: { ...defaultBreakpoints, ...breakpoints }
    }),
    [motion, locale, labels, breakpoints]
  )

  const responsiveCss = useMemo(() => breakpointCss(value.breakpoints), [value.breakpoints])

  const stableNavigate = useMemo(() => (hasNavigate ? (href: string) => navigateRef.current?.(href) : undefined), [hasNavigate])

  useEffect(() => {
    navigateRef.current = navigate
  }, [navigate])

  useEffect(() => {
    try {
      if (process.env.NODE_ENV !== 'production') warnWithoutStylesheet()
    } catch {
      return
    }
  }, [])

  return (
    <UIContext.Provider value={value}>
      <NavigateContext.Provider value={stableNavigate}>
        <CurrentHrefContext.Provider value={currentHref}>
          <style>{responsiveCss}</style>
          {children}
        </CurrentHrefContext.Provider>
      </NavigateContext.Provider>
    </UIContext.Provider>
  )
}

export default UIProvider
