export const layerOrder = '@layer enchase-theme, enchase-base, enchase;'

export const sentinelName = '--enchase-stylesheet'

export const sentinelRule = `:where(:root):not(_ _){${sentinelName}:1}`

export const withSentinel = (css) => (css.includes(sentinelRule) ? css : `${sentinelRule}\n${css}`)

export const withoutSentinel = (css) => css.replace(`${sentinelRule}\n`, '')

export const sentinelCount = (css) => css.split(sentinelRule).length - 1

export const layeredStyles = (css) => `${layerOrder}\n@layer enchase {\n${css.trim()}\n}\n`

export const themeStylesheet = (defaultThemeCss) => `${defaultThemeCss.trim()}\n`
