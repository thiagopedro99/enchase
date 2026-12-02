import { Button, Combobox, Modal, Tooltip } from 'enchase'
import { useEffect, useMemo, useRef, useState } from 'react'

import { pageIds, resultLimit } from './defaultData.ts'
import { docsEntries } from '../../search/docs.ts'
import { siteEntries } from '../../search/site.ts'
import { search } from '../../search/match.ts'
import { navigate } from '../../router.ts'
import { SearchIcon } from '../icons.tsx'
import { useSite } from '../../site.ts'
import styles from './styles.module.css'

import type { SearchEntry } from '../../search/types.ts'

const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

const Search = () => {
  const { language, texts, paths } = useSite()
  const field = useRef<HTMLInputElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState<{ language: string; entries: SearchEntry[] }>()
  const entries = index?.language === language ? index.entries : undefined

  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      const combination = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'
      const slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !typing(event.target)

      if (!combination && !slash) return

      event.preventDefault()
      setOpen(true)
    }

    window.addEventListener('keydown', listen)

    return () => window.removeEventListener('keydown', listen)
  }, [])

  useEffect(() => {
    if (!open || entries) return undefined

    let current = true

    Promise.all([siteEntries(language, paths, texts), docsEntries(texts.search.docs)]).then(([site, docs]) => {
      if (current) setIndex({ language, entries: [...site, ...docs] })
    })

    return () => {
      current = false
    }
  }, [open, entries, language, paths, texts])

  const found = useMemo(() => {
    if (!entries) return []

    return query.trim() ? search(entries, query, resultLimit) : entries.filter(({ id }) => pageIds.includes(id))
  }, [entries, query])

  const options = useMemo(() => found.map(({ id, title, group, description }) => ({ value: id, label: title, group, ...(description ? { description } : {}) })), [found])

  const close = () => {
    setOpen(false)
    setQuery('')
  }

  const go = (id: string | null) => {
    const entry = found.find((item) => item.id === id)

    if (!entry) return

    close()

    if (entry.native) window.location.assign(entry.href)
    else navigate(entry.href)
  }

  return (
    <>
      <Tooltip text={texts.search.shortcut} describe={false}>
        <Button variant="ghost" size="sm" iconOnly aria-label={texts.search.open} onClick={() => setOpen(true)}>
          <SearchIcon size={18} />
        </Button>
      </Tooltip>

      <Modal open={open} onClose={close} title={texts.search.title} size="md" initialFocus={field} className={styles.dialog}>
        <div ref={body} className={styles.body}>
          <p className={styles.hint}>{texts.search.hint}</p>
          <Combobox ref={field} label={texts.search.label} placeholder={texts.search.placeholder} options={options} filter={false} loading={open && !entries} value={null} fullWidth open container={() => body.current} onInputChange={setQuery} onValueChange={go} />
        </div>
      </Modal>
    </>
  )
}

export default Search
