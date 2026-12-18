import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import path from 'node:path'

import { decideBrowserTests, isReleaseFile, sameButVersion } from '../../../scripts/browserTestsNeeded.mjs'

const root = path.resolve(__dirname, '../../..')

const workflow = (name: string) => readFileSync(path.join(root, '.github/workflows', name), 'utf8')

const job = (source: string, name: string) => new RegExp(`^ {2}${name}:\\n([\\s\\S]*?)(?=^ {2}[a-z-]+:\\n|(?![\\s\\S]))`, 'm').exec(source)?.[1] ?? ''

const releaseCommit = { event: 'push', ref: 'refs/heads/dev', parents: ['cf16847aca87fb19'], files: ['CHANGELOG.md', 'MIGRATION.md', 'docs/migration/0.33.md', 'demo/pages/novidades/defaultData.ts', 'package.json', 'package-lock.json'], manifestsSame: true, parentPassed: true }

describe('isReleaseFile', () => {
  it.each(['CHANGELOG.md', 'MIGRATION.md', 'docs/migration/0.33.md', 'demo/pages/landing/defaultData.ts', 'src/tests/demo/exemplos.test.tsx', 'package.json', 'package-lock.json'])('takes %s as a file of a release', (file) => {
    expect(isReleaseFile(file)).toBe(true)
  })

  it.each(['src/components/common/Table/index.tsx', 'src/tests-browser/setup.ts', 'lib/index.ts', 'vitest.browser.config.ts', 'scripts/runBrowserTests.mjs', '.github/workflows/browser-tests.yml', 'docs/other.md', 'README.md', 'api-breaks.json', 'demonstration/file.ts'])('does not take %s as one', (file) => {
    expect(isReleaseFile(file)).toBe(false)
  })
})

describe('sameButVersion', () => {
  const manifest = (version: string, extra = {}) => JSON.stringify({ name: 'enchase', version, dependencies: { react: '^19.0.0' }, ...extra })
  const lock = (version: string, react = '19.0.0') => JSON.stringify({ name: 'enchase', version, packages: { '': { name: 'enchase', version }, 'node_modules/react': { version: react } } })

  it('accepts a package.json and a lockfile that only change their own version', () => {
    expect(sameButVersion(manifest('0.32.0'), manifest('0.33.0'))).toBe(true)
    expect(sameButVersion(lock('0.32.0'), lock('0.33.0'))).toBe(true)
  })

  it('refuses any other change, a dependency included', () => {
    expect(sameButVersion(manifest('0.32.0'), manifest('0.33.0', { dependencies: { react: '^19.1.0' } }))).toBe(false)
    expect(sameButVersion(manifest('0.32.0'), manifest('0.33.0', { scripts: { test: 'vitest' } }))).toBe(false)
    expect(sameButVersion(lock('0.32.0'), lock('0.33.0', '19.1.0'))).toBe(false)
  })

  it('refuses a file that is missing on one side or that is not JSON', () => {
    expect(sameButVersion(undefined, manifest('0.33.0'))).toBe(false)
    expect(sameButVersion(manifest('0.32.0'), undefined)).toBe(false)
    expect(sameButVersion('{', manifest('0.33.0'))).toBe(false)
  })
})

describe('decideBrowserTests', () => {
  it('skips the suites for a release commit on top of a commit that passed', () => {
    expect(decideBrowserTests(releaseCommit)).toEqual({ run: false, reason: 'only release files changed since cf16847, whose run of browser-tests.yml passed on dev' })
  })

  it.each([
    ['a pull request', { event: 'pull_request' }],
    ['a call from the release workflow, on main', { ref: 'refs/heads/main' }],
    ['a merge commit', { parents: ['aaaaaaaa', 'bbbbbbbb'] }],
    ['a commit without a parent in reach', { parents: [] }],
    ['a commit that changes nothing', { files: [] }],
    ['a commit that also changes a component', { files: [...releaseCommit.files, 'src/components/common/Table/index.tsx'] }],
    ['a commit that also changes a browser spec', { files: ['CHANGELOG.md', 'src/tests-browser/components/common/Tree/index.spec.tsx'] }],
    ['a commit that also changes this workflow', { files: ['CHANGELOG.md', '.github/workflows/browser-tests.yml'] }],
    ['a package.json that changes more than the version', { manifestsSame: false }],
    ['a parent whose suites did not pass', { parentPassed: false }]
  ])('runs the suites for %s', (_name, change) => {
    expect(decideBrowserTests({ ...releaseCommit, ...change }).run).toBe(true)
  })

  it('names the first file that the suites may depend on', () => {
    expect(decideBrowserTests({ ...releaseCommit, files: ['CHANGELOG.md', 'lib/index.ts', 'src/hooks/useOverflow.ts'] }).reason).toBe('the commit changes lib/index.ts and 1 more, which the suites may depend on')
  })
})

describe('the browser tests workflow', () => {
  const browserTests = workflow('browser-tests.yml')

  it('decides first, with the parent commit in reach and the right to read the runs', () => {
    const changes = job(browserTests, 'changes')

    expect(changes).toContain('fetch-depth: 2')
    expect(changes).toContain('actions: read')
    expect(changes).toContain('run: node scripts/browserTestsNeeded.mjs')
    expect(changes).toContain('run: ${{ steps.decide.outputs.run }}')
  })

  it('runs the three browsers only when the decision says so', () => {
    const browser = job(browserTests, 'browser')

    expect(browser).toContain('needs: changes')
    expect(browser).toContain("if: needs.changes.outputs.run == 'true'")
  })

  const jobsOf = (source: string) => {
    const list = (key: string) => /\[([^\]]+)\]/.exec(new RegExp(`^ {8}${key}: (\\[.*\\])$`, 'm').exec(source)?.[1] ?? '')?.[1]?.split(', ') ?? []
    const included = [...source.matchAll(/^ {10}- browser: (\w+)\n {12}shard: (\d+)\n {12}total: (\d+)$/gm)].map((match) => ({ browser: match[1], shard: Number(match[2]), total: Number(match[3]) }))
    const crossed = list('browser').flatMap((browser) => list('shard').flatMap((shard) => list('total').map((total) => ({ browser, shard: Number(shard), total: Number(total) }))))

    return [...crossed, ...included]
  }

  it('splits every browser in shards that cover the whole suite, with the total next to each shard', () => {
    const browser = job(browserTests, 'browser')
    const jobs = jobsOf(browser)
    const browsers = [...new Set(jobs.map((item) => item.browser))]

    expect(browsers).toEqual(['firefox', 'webkit', 'chromium'])

    for (const name of browsers) {
      const own = jobs.filter((item) => item.browser === name)
      const total = own[0]?.total ?? 0

      expect(new Set(own.map((item) => item.total))).toEqual(new Set([total]))
      expect(own.map((item) => item.shard)).toEqual(Array.from({ length: total }, (_, index) => index + 1))
    }

    expect(jobs.filter((item) => item.browser === 'chromium')).toHaveLength(3)
    expect(jobs.filter((item) => item.browser !== 'chromium').every((item) => item.total === 5)).toBe(true)
    expect(browser).toContain('run: node scripts/runBrowserTests.mjs ${{ matrix.browser }} --shard=${{ matrix.shard }}/${{ matrix.total }}')
    expect(browser).toContain('name: ${{ matrix.browser }} ${{ matrix.shard }}/${{ matrix.total }}')
    expect(browser).toContain("name: browser-failures-${{ matrix.browser }}-${{ matrix.shard }}")
  })

  it('has no job without a shard, so that the run only succeeds when every part of the suite passed', () => {
    const browser = job(browserTests, 'browser')

    expect(browser).not.toMatch(/matrix\.shard &&/)
    expect(browser).toContain('fail-fast: false')
    expect(browser).not.toContain('continue-on-error')
  })

  it('gets from the release workflow the permission that its first job asks for', () => {
    const browsers = job(workflow('release.yml'), 'browsers')

    expect(browsers).toContain('uses: ./.github/workflows/browser-tests.yml')
    expect(browsers).toContain('actions: read')
  })
})
