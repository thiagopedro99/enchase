import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(__dirname, '../../..')

const read = (file: string) => readFileSync(path.join(root, file), 'utf8')

const data = read('demo/defaultData.ts')

const nginx = read('nginx.conf')

const [site = '', docs = ''] = nginx.split(/^server \{$/m).slice(1)

const address = /export const docsUrl = import\.meta\.env\.DEV \? '[^']+' : 'https:\/\/([^/']+)\/'/.exec(data)?.[1] ?? ''

const indexPath = /export const docsIndexUrl = import\.meta\.env\.DEV \? [^:]+ : '([^']+)'/.exec(data)?.[1] ?? ''

describe('Address of the Storybook', () => {
  it('is an address of its own, and not a path of the site', () => {
    expect(address).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/)
    expect(address).not.toBe('enchase.othiagosilva.com.br')
  })

  it('is the one that the second server of nginx answers for, from a folder out of the site', () => {
    expect(docs).toMatch(new RegExp(`^ {2}server_name ${address.replace(/\./g, '\\.')}( |;)`, 'm'))
    expect(docs).toContain('root /usr/share/nginx/docs;')
    expect(site).toContain('root /usr/share/nginx/html;')
    expect(site).toContain('default_server')
    expect(read('Dockerfile')).toContain('COPY --from=build /app/storybook-static /usr/share/nginx/docs\n')
  })

  it('is where the old addresses under /docs go, with the rest of the address', () => {
    expect(site).toContain(`return 301 https://${address}/;`)
    expect(site).toContain(`rewrite ^/docs/(.*)$ https://${address}/$1 permanent;`)
  })

  it('is in the documents that point to the Storybook', () => {
    for (const file of ['README.md', 'README.pt-BR.md', 'API.md', 'ACCESSIBILITY.md', 'public/llms.txt', 'package.json']) {
      expect(read(file), file).toContain(`https://${address}/`)
      expect(read(file), file).not.toContain('othiagosilva.com.br/docs')
    }
  })

  it('leaves in the site the index that the search reads, at the path that the search asks for', () => {
    expect(indexPath).toMatch(/^\/[a-z-]+\.json$/)
    expect(read('Dockerfile')).toContain(`COPY --from=build /app/storybook-static/index.json /usr/share/nginx/html${indexPath}\n`)
  })

  it('sends the same protections on both servers, and lets no page of another origin read an answer', () => {
    for (const header of ['X-Content-Type-Options', 'X-Frame-Options', 'Strict-Transport-Security', 'Cross-Origin-Opener-Policy', 'Permissions-Policy', 'Content-Security-Policy']) {
      expect(site, header).toContain(`add_header ${header} `)
      expect(docs, header).toContain(`add_header ${header} `)
    }

    expect(nginx).not.toContain('Access-Control-Allow-Origin')
    expect(/add_header Content-Security-Policy "([^"]+)"/.exec(site)?.[1]).not.toContain("'unsafe-inline' https://static")
  })
})
