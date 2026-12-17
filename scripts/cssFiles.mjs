import { posix } from 'node:path'
import { gzipSync } from 'node:zlib'

import { sentinelCount, sentinelName, withSentinel, withoutSentinel } from './cssOutputs.mjs'

export const formatVersion = 1

const marker = /\n?\/\*\$vite\$:\d+\*\/\s*$/

export const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

export const componentOf = (modulePath) => {
  const common = /^components\/common\/([^/]+)\//.exec(modulePath)

  if (common) return { key: kebab(common[1]), folder: `components/common/${common[1]}/` }

  const own = /^components\/([^/]+)\//.exec(modulePath)

  if (own) return { key: kebab(own[1]), folder: `components/${own[1]}/` }

  throw new Error(`the css module ${modulePath} is not inside the folder of a component`)
}

export const jsOf = (modulePath) => modulePath.replace(/\.css$/, '.js')

export const firstRule = (css) => css.slice(0, css.indexOf('}') + 1)

export const cssOrderFile = 'scripts/cssOrder.json'

const locateModules = (styles, modules) =>
  modules.map(({ path, css }) => {
    const rule = firstRule(css)
    const offset = rule === '' ? -1 : styles.indexOf(rule)

    if (offset < 0) throw new Error(`the first rule of ${path} is not in styles.css, so its place in the order of the file is unknown`)
    if (styles.indexOf(rule, offset + 1) >= 0) throw new Error(`the first rule of ${path} appears more than once in styles.css, so its place in the order of the file is ambiguous`)

    return { path, css, offset }
  })

export const orderModules = (styles, modules) =>
  locateModules(styles, modules)
    .sort((first, second) => first.offset - second.offset)
    .map(({ path, css }) => ({ path, css }))

export const orderStyles = ({ styles, modules, order }) => {
  const found = locateModules(styles, modules).sort((first, second) => first.offset - second.offset)

  if (found.length === 0) return styles

  const end = marker.exec(styles)?.index ?? styles.length
  const slices = new Map(found.map(({ path, offset }, index) => [path, styles.slice(offset, index + 1 < found.length ? found[index + 1].offset : end)]))

  if (order.length !== slices.size || order.some((path) => !slices.has(path))) throw new Error(`the order has to name each css module of the build once: ${cssOrderFile} and the build do not match`)

  return `${styles.slice(0, found[0].offset)}${order.map((path) => slices.get(path)).join('')}${styles.slice(end)}`
}

export const joinModules = (modules) => `${modules.map(({ css }) => css.replace(/\n$/, '')).join('')}\n`

const parse = (text, start, nested) => {
  const items = []
  let current = ''
  let parentheses = 0
  let quote = ''
  let index = start

  const flush = () => {
    if (current.trim() !== '') items.push({ declaration: current.trim() })

    current = ''
  }

  while (index < text.length) {
    const char = text[index]

    if (quote) {
      current += char

      if (char === '\\') {
        current += text[index + 1] ?? ''
        index += 1
      } else if (char === quote) quote = ''
    } else if (char === '/' && text[index + 1] === '*') {
      const end = text.indexOf('*/', index + 2)

      index = end < 0 ? text.length : end + 1
    } else if (char === '"' || char === "'") {
      quote = char
      current += char
    } else if (char === '(') {
      parentheses += 1
      current += char
    } else if (char === ')') {
      parentheses -= 1
      current += char
    } else if (parentheses === 0 && char === '{') {
      const [children, end] = parse(text, index + 1, true)

      items.push({ rule: current.trim(), children })
      current = ''
      index = end
    } else if (parentheses === 0 && char === ';') flush()
    else if (parentheses === 0 && char === '}') {
      if (!nested) throw new Error('the css has a closing brace with no rule to close')

      flush()

      return [items, index]
    } else current += char

    index += 1
  }

  if (nested) throw new Error('the css ends inside a rule')

  flush()

  return [items, index]
}

const render = (items, sorted) => {
  const output = []
  let run = []

  const flush = () => {
    output.push(...(sorted ? run.sort() : run).map((declaration) => `${declaration};`))
    run = []
  }

  for (const item of items) {
    if (item.declaration !== undefined) run.push(item.declaration)
    else {
      flush()
      output.push(`${item.rule}{${render(item.children, true)}}`)
    }
  }

  flush()

  return output.join('')
}

export const rulesOf = (css) => parse(css.replace(marker, ''), 0, false)[0].map((item) => render([item], false))

export const normalizeCss = (css) => rulesOf(css).join('')

const isSubsequence = (part, whole) => {
  let position = 0

  for (const item of part) {
    position = whole.indexOf(item, position)

    if (position < 0) return false

    position += 1
  }

  return true
}

export const keepsOrder = (fileCss, stylesCss) => isSubsequence(rulesOf(fileCss), rulesOf(stylesCss))

export const keepsMapOrder = (fileCssList, stylesCss) => isSubsequence(fileCssList.map((css) => rulesOf(css)[0]), rulesOf(stylesCss))

export const sameRules = (stylesCss, fileCssList) => {
  const expected = rulesOf(stylesCss).sort()
  const found = fileCssList.flatMap(rulesOf).sort()

  return expected.length === found.length && expected.every((rule, index) => rule === found[index])
}

export const importsOf = (source) => [...source.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g)].map((match) => match[1])

export const reachable = (js, entries) => {
  const seen = new Set()

  const visit = (file) => {
    if (seen.has(file) || !(file in js)) return

    seen.add(file)

    for (const specifier of importsOf(js[file])) if (specifier.startsWith('.') && specifier.endsWith('.js')) visit(posix.join(posix.dirname(file), specifier))
  }

  entries.forEach(visit)

  return seen
}

export const needsOf = ({ groups, js }) => {
  const keys = groups.map(({ key }) => key)
  const owner = new Map(groups.flatMap(({ key, files }) => files.map((path) => [jsOf(path), key])))

  return Object.fromEntries(
    groups.map(({ key, folder }) => {
      const entries = Object.keys(js).filter((file) => file.startsWith(folder))

      if (entries.length === 0) throw new Error(`the component ${key} has no javascript in ${folder}, from which its css is reached`)

      const owners = new Set([...reachable(js, entries)].flatMap((file) => (owner.has(file) ? [owner.get(file)] : [])))

      return [key, keys.filter((other) => other !== key && owners.has(other))]
    })
  )
}

const groupsOf = (paths) => {
  const grouped = new Map()

  for (const path of paths) {
    const { key, folder } = componentOf(path)

    if (!grouped.has(key)) grouped.set(key, { key, folder, files: [] })

    grouped.get(key).files.push(path)
  }

  return [...grouped.values()]
}

export const orderProblems = ({ order, modules, js }) => {
  const built = modules.map(({ path }) => path)
  const problems = []

  for (const path of new Set(order.filter((item, index) => order.indexOf(item) !== index))) problems.push(`${cssOrderFile} lists ${path} more than once: keep one line`)

  for (const path of order) if (!built.includes(path)) problems.push(`${cssOrderFile} lists ${path}, which the build no longer has: remove that line, or correct the path if the module was renamed or moved`)

  const listed = order.filter((path, index) => built.includes(path) && order.indexOf(path) === index)
  const missing = built.filter((path) => !order.includes(path))

  if (missing.length > 0) {
    const groups = groupsOf([...listed, ...missing])
    const needs = needsOf({ groups, js })

    for (const path of missing) {
      const { key } = componentOf(path)
      const related = [key, ...needs[key]]
      const after = listed.filter((other) => related.includes(componentOf(other).key)).pop()

      problems.push(`${path} is not in ${cssOrderFile}: add the line "${path}" ${after ? `right after "${after}", so that it comes after its own component and the components that it needs` : 'at the start of the list, since its component needs no other and every component that needs it is listed later'}`)
    }
  }

  for (const path of built) if (!(jsOf(path) in js)) problems.push(`the build has no ${jsOf(path)} for the css module ${path}, so what its component needs cannot be read: the names of the javascript files and of the css modules do not match`)

  if (problems.length > 0) return problems

  const groups = groupsOf(listed)
  const needs = needsOf({ groups, js })
  const keys = groups.map(({ key }) => key)

  for (const { key, files } of groups) {
    for (const need of needs[key]) {
      const needFirst = groups.find((group) => group.key === need).files[0]

      if (keys.indexOf(need) > keys.indexOf(key)) problems.push(`${key} needs ${need}, which ${cssOrderFile} lists after it: move the line "${needFirst}" up, to right before the line "${files[0]}"`)
    }
  }

  return problems
}

const gzipOf = (css) => gzipSync(css, { level: 9 }).length

export const cssComponents = ({ modules, js }) => {
  const grouped = new Map()

  for (const module of modules) {
    const { key, folder } = componentOf(module.path)

    if (!grouped.has(key)) grouped.set(key, { key, folder, modules: [] })

    grouped.get(key).modules.push(module)
  }

  const groups = [...grouped.values()].map(({ key, folder, modules: own }) => ({ key, folder, files: own.map((module) => module.path), modules: own }))
  const needs = needsOf({ groups, js })

  return groups.map(({ key, files, modules: own }) => {
    const css = withSentinel(joinModules(own))

    return { key, file: `${key}.css`, files, needs: needs[key], css, bytes: Buffer.byteLength(css), gzip: gzipOf(css) }
  })
}

export const cssMap = (components) => ({
  format: formatVersion,
  components: Object.fromEntries(components.map(({ key, file, needs, files, bytes, gzip }) => [key, { file, needs, files, bytes, gzip }]))
})

const rightToLeft = /\[dir=["']?rtl["']?\]/g

const countOf = (css, pattern) => (css.match(pattern) ?? []).length

export const cssFileProblems = ({ map, files: stamped, styles: stampedStyles, sources, js, order }) => {
  const problems = []
  const entries = Object.entries(map.components ?? {})
  const names = Object.keys(stamped)
  const files = Object.fromEntries(Object.entries(stamped).map(([name, css]) => [name, withoutSentinel(css)]))
  const styles = withoutSentinel(stampedStyles)

  if (sentinelCount(stampedStyles) !== 1) problems.push(`styles.css must have the rule that sets ${sentinelName} once, and it has ${sentinelCount(stampedStyles)}`)

  for (const name of names) if (sentinelCount(stamped[name]) !== 1) problems.push(`css/${name} must have the rule that sets ${sentinelName} once, and it has ${sentinelCount(stamped[name])}`)

  if (map.format !== formatVersion) problems.push(`css/index.json has the format ${map.format}, and this build writes the format ${formatVersion}`)

  for (const [key, component] of entries) {
    const css = files[component.file]

    if (component.file !== `${key}.css`) problems.push(`css/index.json gives ${key} the file ${component.file}, and it must be ${key}.css`)

    if (css === undefined) {
      problems.push(`css/${component.file}, the file of ${key}, does not exist`)
      continue
    }

    if (Buffer.byteLength(stamped[component.file]) !== component.bytes) problems.push(`css/index.json says that ${component.file} has ${component.bytes} bytes, and it has ${Buffer.byteLength(stamped[component.file])}`)
    if (gzipOf(stamped[component.file]) !== component.gzip) problems.push(`css/index.json says that ${component.file} has ${component.gzip} bytes in gzip, and it has ${gzipOf(stamped[component.file])}`)
    if (!css.endsWith('\n') || css.endsWith('\n\n')) problems.push(`css/${component.file} must end with one newline`)
    if (css.includes('$vite$')) problems.push(`css/${component.file} has the marker that Vite writes at the end of a stylesheet, which belongs to styles.css alone`)
    if (css.includes('data-density')) problems.push(`css/${component.file} reads data-density, which only theme.css may do`)
    if (css.includes(':dir(') || css.includes(':lang(')) problems.push(`css/${component.file} has a :dir() or a :lang() selector, which the sources do not: a right to left rule was rewritten`)
    if (!keepsOrder(css, styles)) problems.push(`css/${component.file} has rules that styles.css does not have, or in another order than styles.css`)
  }

  for (const name of names) if (!entries.some(([, component]) => component.file === name)) problems.push(`css/${name} is not in css/index.json`)

  const owned = entries.flatMap(([key, component]) => component.files.map((path) => [path, key]))
  const misplaced = owned.filter(([path, key]) => {
    try {
      return componentOf(path).key !== key
    } catch {
      return true
    }
  })
  const repeated = owned.filter(([path], index) => owned.findIndex(([other]) => other === path) !== index)
  const missing = sources.filter((source) => !owned.some(([path]) => path === source))
  const stray = owned.filter(([path]) => !sources.includes(path))

  if (misplaced.length > 0) problems.push(`css/index.json lists css modules under a component that is not the one of their folder: ${misplaced.map(([path, key]) => `${path} under ${key}`).join(', ')}`)
  if (repeated.length > 0) problems.push(`css/index.json lists a css module in more than one file: ${repeated.map(([path]) => path).join(', ')}`)
  if (missing.length > 0) problems.push(`css modules of the sources that no file of css/ has: ${missing.join(', ')}`)
  if (stray.length > 0) problems.push(`css/index.json lists css modules that the sources do not have: ${stray.map(([path]) => path).join(', ')}`)

  if (order !== undefined && groupsOf(order).map(({ key }) => key).join() !== entries.map(([key]) => key).join()) problems.push(`css/index.json lists the components in another order than ${cssOrderFile}`)

  const mapOrder = entries.flatMap(([, component]) => (component.file in files ? [files[component.file]] : []))

  if (mapOrder.length > 0 && !keepsMapOrder(mapOrder, styles)) problems.push('css/index.json lists the components in another order than the one that the first rule of each file has in styles.css')

  if (names.length > 0 && !sameRules(styles, Object.values(files))) problems.push('the rules of the files of css/, all together, are not the rules of styles.css: one is missing, repeated or different')

  const wanted = countOf(styles, rightToLeft)
  const found = Object.values(files).reduce((sum, css) => sum + countOf(css, rightToLeft), 0)

  if (found !== wanted) problems.push(`the files of css/ have ${found} [dir=rtl] selectors and styles.css has ${wanted}`)

  if (problems.length === 0) {
    const groups = entries.map(([key, component]) => ({ key, folder: componentOf(component.files[0]).folder, files: component.files }))
    const expected = needsOf({ groups, js })
    const keys = entries.map(([key]) => key)

    for (const [key, component] of entries) {
      if (component.needs.join() !== expected[key].join()) problems.push(`css/index.json says that ${key} needs ${component.needs.join(', ') || 'nothing'}, and its javascript reaches the css of ${expected[key].join(', ') || 'nothing'}`)

      for (const need of component.needs) if (keys.indexOf(need) < 0 || keys.indexOf(need) > keys.indexOf(key)) problems.push(`css/index.json says that ${key} needs ${need}, which is not before it in the order of styles.css`)
    }
  }

  return problems
}
