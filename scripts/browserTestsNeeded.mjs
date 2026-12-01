import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const workflow = 'browser-tests.yml'
const branch = 'dev'
const manifests = ['package.json', 'package-lock.json']
const releaseFiles = ['CHANGELOG.md', 'MIGRATION.md', ...manifests]
const releaseFolders = ['docs/migration/', 'demo/', 'src/tests/demo/']

const without = (object, key) => Object.fromEntries(Object.entries(object).filter(([name]) => name !== key))

export const isReleaseFile = (file) => releaseFiles.includes(file) || releaseFolders.some((folder) => file.startsWith(folder))

export const withoutVersion = (manifest) => {
  const rest = without(manifest, 'version')
  const own = rest.packages?.['']

  return own ? { ...rest, packages: { ...rest.packages, '': without(own, 'version') } } : rest
}

export const sameButVersion = (before, after) => {
  if (before === undefined || after === undefined) return false

  try {
    return JSON.stringify(withoutVersion(JSON.parse(before))) === JSON.stringify(withoutVersion(JSON.parse(after)))
  } catch {
    return false
  }
}

export const decideBrowserTests = ({ event, ref, parents, files, manifestsSame, parentPassed }) => {
  if (event !== 'push' || ref !== `refs/heads/${branch}`) return { run: true, reason: `only a push to ${branch} may reuse the result of another commit` }
  if (parents.length !== 1) return { run: true, reason: 'the commit does not have exactly one parent' }
  if (files.length === 0) return { run: true, reason: 'the commit changes no file' }

  const others = files.filter((file) => !isReleaseFile(file))

  if (others.length > 0) return { run: true, reason: `the commit changes ${others[0]}${others.length > 1 ? ` and ${others.length - 1} more` : ''}, which the suites may depend on` }
  if (!manifestsSame) return { run: true, reason: 'package.json or package-lock.json changes more than the version' }
  if (!parentPassed) return { run: true, reason: `the parent ${parents[0].slice(0, 7)} has no run of ${workflow} that passed on ${branch}` }

  return { run: false, reason: `only release files changed since ${parents[0].slice(0, 7)}, whose run of ${workflow} passed on ${branch}` }
}

const git = (...parameters) => execFileSync('git', parameters, { cwd: root, encoding: 'utf8' }).trim()

const attempt = (read) => {
  try {
    return read()
  } catch {
    return undefined
  }
}

const passedOn = (sha) => {
  const count = attempt(() => execFileSync('gh', ['api', `repos/${process.env.GITHUB_REPOSITORY}/actions/workflows/${workflow}/runs?head_sha=${sha}&branch=${branch}&event=push&status=success&per_page=1`, '--jq', '.total_count'], { cwd: root, encoding: 'utf8' }).trim())

  return Number(count) > 0
}

const main = () => {
  const event = process.env.GITHUB_EVENT_NAME ?? ''
  const ref = process.env.GITHUB_REF ?? ''
  const reusable = event === 'push' && ref === `refs/heads/${branch}`
  const parents = reusable ? (attempt(() => git('rev-list', '--parents', '-n', '1', 'HEAD').split(' ').slice(1)) ?? []) : []
  const single = parents.length === 1
  const files = single ? (attempt(() => git('diff', '--name-only', '--no-renames', parents[0], 'HEAD').split('\n').filter(Boolean)) ?? []) : []
  const manifestsSame = manifests.filter((file) => files.includes(file)).every((file) => sameButVersion(attempt(() => git('show', `${parents[0]}:${file}`)), attempt(() => git('show', `HEAD:${file}`))))
  const releaseOnly = single && files.length > 0 && files.every(isReleaseFile) && manifestsSame
  const decision = decideBrowserTests({ event, ref, parents, files, manifestsSame, parentPassed: releaseOnly && passedOn(parents[0]) })

  console.log(`browser tests: ${decision.run ? 'run' : 'skip'} (${decision.reason})`)

  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `run=${decision.run}\n`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    main()
  } catch (error) {
    console.error(`browserTestsNeeded: ${error.message}`)

    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'run=true\n')
  }
}
