import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { cssOrderFile, orderProblems, orderStyles } from './cssFiles.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist-lib')
const split = join(root, 'dist-css')

const filesOf = (directory, extension) =>
  readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => relative(directory, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort()

const styles = readFileSync(join(dist, 'styles.css'), 'utf8')
const order = JSON.parse(readFileSync(join(root, cssOrderFile), 'utf8'))
const modules = filesOf(split, '.css').map((path) => ({ path, css: readFileSync(join(split, path), 'utf8') }))
const js = Object.fromEntries(filesOf(dist, '.js').map((path) => [path, readFileSync(join(dist, path), 'utf8')]))
const problems = orderProblems({ order, modules, js })

if (problems.length > 0) {
  console.error(`${cssOrderFile} does not fit the build:\n${problems.map((problem) => `- ${problem}`).join('\n')}`)
  process.exit(1)
}

const ordered = orderStyles({ styles, modules, order })

writeFileSync(join(dist, 'styles.css'), ordered)

console.log(`css order applied: ${order.length} modules, ${ordered === styles ? 'already in the order of' : 'reordered to'} ${cssOrderFile}`)
