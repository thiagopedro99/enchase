import { Alert, Container, VisuallyHidden, useToast } from 'enchase'
import { useCallback, useEffect, useMemo, useState } from 'react'

import PageHeader from '../../../../components/PageHeader/index.tsx'
import SitePage from '../../../../components/SitePage/index.tsx'
import SuggestionPanel from '../SuggestionPanel/index.tsx'
import SuggestDialog from '../SuggestDialog/index.tsx'
import LoginDialog from '../LoginDialog/index.tsx'
import MoveDialog from '../MoveDialog/index.tsx'
import HowItWorks from '../HowItWorks/index.tsx'
import Failure from '../Failure/index.tsx'
import Account from '../Account/index.tsx'
import Loading from '../Loading/index.tsx'
import Toolbar from '../Toolbar/index.tsx'
import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { setSearch, useSearch } from '../../../../router.ts'
import { useLoginFailure } from '../../useLoginFailure.ts'
import { useSuggestions } from '../../useSuggestions.ts'
import { defaultFilters, issueParameter } from '../../defaultData.ts'
import { columnsOf, totalOf } from '../../columns.ts'
import { useAccount } from '../../useAccount.ts'
import { VotingContext } from '../../voting.ts'
import Empty from '../Empty/index.tsx'
import Board from '../Board/index.tsx'
import { useMoves } from '../../useMoves.ts'
import { takeIntent } from '../../intent.ts'
import styles from './styles.module.css'

const Suggestions = () => {
  const { name, header, loginFailed: loginFailedTexts, board, suggest: suggestTexts } = useSugestoesTexts()
  const { state, reload, add, refreshed } = useSuggestions()
  const search = useSearch()
  const openId = Number(new URLSearchParams(search).get(issueParameter)) || null
  const open = useCallback((id: number) => setSearch(`?${issueParameter}=${id}`), [])
  const close = useCallback(() => setSearch(''), [])
  const { account, voting, asking, ask, dismiss, expire, leave, settle } = useAccount(open)

  useEffect(() => {
    if (refreshed > 0) settle()
  }, [refreshed, settle])
  const [composing, setComposing] = useState(false)
  const loginFailed = useLoginFailure()
  const toast = useToast()
  const signed = account.status === 'signed'
  const moves = useMoves({ onMoved: add, onSignedOut: expire })
  const [filters, setFilters] = useState(defaultFilters)
  const items = state.status === 'ready' ? state.items : undefined
  const columns = useMemo(() => columnsOf((items ?? []).map((item) => ({ ...item, status: moves.placed[item.id] ?? item.status })), filters), [items, filters, moves.placed])

  useEffect(() => {
    if (signed && takeIntent()) setComposing(true)
  }, [signed])

  const suggest = useCallback(() => (signed ? setComposing(true) : ask('suggest')), [signed, ask])

  const sent = useCallback(
    (suggestion: Parameters<typeof add>[0], listed: boolean) => {
      setComposing(false)
      add(suggestion)
      toast.success(listed ? suggestTexts.sent.listed : suggestTexts.sent.unlisted)
    },
    [add, toast, suggestTexts]
  )

  return (
    <SitePage title={name} actions={account.status === 'unavailable' ? undefined : <Account account={account} onLeave={leave} />}>
      <section aria-labelledby="sugestoes-title">
        <PageHeader id="sugestoes-title" eyebrow={name} title={header.title} lead={header.lead} />

        <HowItWorks />

        <div className={styles.band}>
          <Container maxWidth="full" className={styles.board}>
            <VisuallyHidden>
              <h2>{board.title}</h2>
            </VisuallyHidden>
            {loginFailed && (
              <Alert variant="error" title={loginFailedTexts.title}>
                {loginFailedTexts.text}
              </Alert>
            )}
            {state.status === 'loading' && <Loading />}
            {state.status === 'error' && <Failure limited={state.limited} onRetry={reload} />}
            {items && (
              <VotingContext.Provider value={voting}>
                {items.length > 0 && <Toolbar filters={filters} total={totalOf(columns)} onFiltersChange={setFilters} onSuggest={account.status === 'unavailable' ? undefined : suggest} />}
                {items.length === 0 && <Empty onSuggest={account.status === 'unavailable' ? undefined : suggest} />}
                <Board columns={columns} canMove={account.status === 'signed' && account.canMove} onMove={moves.request} />
              </VotingContext.Provider>
            )}
            <LoginDialog request={asking} onClose={dismiss} />
            <MoveDialog request={moves.asking} onConfirm={moves.confirm} onClose={moves.cancel} />
            <VotingContext.Provider value={voting}>
              <SuggestionPanel id={account.status === 'unavailable' ? null : openId} suggestion={items?.find(({ id }) => id === openId)} account={account} onClose={close} onCommented={add} onSignedOut={expire} />
            </VotingContext.Provider>
            <SuggestDialog isOpen={composing} items={items ?? []} onClose={() => setComposing(false)} onSent={sent} onSignedOut={expire} />
          </Container>
        </div>
      </section>
    </SitePage>
  )
}

export default Suggestions
