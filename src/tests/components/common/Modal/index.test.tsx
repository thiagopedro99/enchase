import { describePortalContainerContract } from '@tests/shared/contracts/portalContainerContract.tsx'
import { describeDialogContract } from '@tests/shared/contracts/dialogContract.tsx'
import { ControlledDialog } from '@tests/shared/contracts/dialogHarness.tsx'
import { act, render, screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { createRef, useRef, useState } from 'react'

import { ConfirmModal, Modal } from '@components/common/Modal/index.tsx'

import type { DialogContractAdapter } from '@tests/shared/contracts/types.ts'

const modalAdapter: DialogContractAdapter = {
  name: 'Modal',
  triggerName: 'Open',
  dialogName: 'Edit profile',
  render: () => (
    <ControlledDialog>
      {({ open, close }) => (
        <Modal open={open} onClose={close} title="Edit profile" footer={<button>Save</button>}>
          <input aria-label="Name" />
        </Modal>
      )}
    </ControlledDialog>
  )
}

const confirmAdapter: DialogContractAdapter = {
  name: 'ConfirmModal',
  role: 'alertdialog',
  triggerName: 'Open',
  dialogName: 'Confirmar ação',
  render: () => (
    <ControlledDialog>{({ open, close }) => <ConfirmModal open={open} onClose={close} onConfirm={vi.fn()} message="Delete this item?" />}</ControlledDialog>
  )
}

describeDialogContract(modalAdapter)
describeDialogContract(confirmAdapter)

describePortalContainerContract({
  name: 'Modal',
  slot: 'modal',
  render: (container) => (
    <Modal open onClose={vi.fn()} title="Inside" container={container}>
      <p>content</p>
    </Modal>
  )
})

describePortalContainerContract({
  name: 'ConfirmModal',
  slot: 'modal',
  render: (container) => <ConfirmModal open onClose={vi.fn()} onConfirm={vi.fn()} message="Delete this item?" container={container} />
})

describe('Modal', () => {
  it('gives each modal a unique title id', async () => {
    renderWithProviders(
      <>
        <Modal open onClose={vi.fn()} title="First">
          <p>a</p>
        </Modal>
        <Modal open onClose={vi.fn()} title="Second">
          <p>b</p>
        </Modal>
      </>
    )

    const first = await screen.findByRole('heading', { name: 'First' })
    const second = await screen.findByRole('heading', { name: 'Second' })
    expect(first.id).not.toBe(second.id)
  })

  it('follows the focus order close button, content and footer, wrapping around', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Edit profile" footer={<button>Save</button>}>
        <input aria-label="Name" />
      </Modal>
    )
    const closeButton = await screen.findByRole('button', { name: 'Fechar modal' })
    expect(closeButton).toHaveFocus()

    await user.tab()
    expect(screen.getByLabelText('Name')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
    await user.tab()
    expect(closeButton).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
  })

  it('closes on Escape only when enabled', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderWithProviders(
      <Modal open onClose={onClose} title="Locked" closeOnEsc={false}>
        <p>content</p>
      </Modal>
    )

    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')

    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes when the backdrop is clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderWithProviders(
      <Modal open onClose={onClose} title="Backdrop">
        <p>content</p>
      </Modal>
    )
    const dialog = await screen.findByRole('dialog')
    const backdrop = dialog.previousElementSibling as HTMLElement

    await user.click(backdrop)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('uses the aria-label fallback when there is no title', async () => {
    renderWithProviders(
      <Modal open onClose={vi.fn()} ariaLabel="Image preview">
        <p>content</p>
      </Modal>
    )

    expect(await screen.findByRole('dialog', { name: 'Image preview' })).toBeInTheDocument()
  })

  it('uses configurable labels from the UI provider', async () => {
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Custom">
        <p>content</p>
      </Modal>,
      { labels: { closeModal: 'Close dialog' } }
    )

    expect(await screen.findByRole('button', { name: 'Close dialog' })).toBeInTheDocument()
  })
})

describe('Modal contract', () => {
  it('merges className and style on the panel and exposes the slots and state', async () => {
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Slots" className="mine" style={{ color: 'red' }} footer={<button>Ok</button>}>
        <p>content</p>
      </Modal>
    )
    const dialog = await screen.findByRole('dialog')

    expect(dialog).toHaveClass('mine')
    expect(dialog.style.color).toBe('red')
    expect(dialog).toHaveAttribute('data-slot', 'modal-panel')
    expect(dialog).toHaveAttribute('data-size', 'md')
    expect(dialog.previousElementSibling).toHaveAttribute('data-slot', 'modal-overlay')
    expect(screen.getByRole('heading', { name: 'Slots' })).toHaveAttribute('data-slot', 'modal-title')
    expect(screen.getByRole('button', { name: 'Fechar modal' })).toHaveAttribute('data-slot', 'modal-close')
    await waitFor(() => expect(dialog).toHaveAttribute('data-state', 'open'))
  })

  it('turns the presence variables to zero when the animation is off', async () => {
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Still" animation={false}>
        <p>content</p>
      </Modal>
    )
    const dialog = await screen.findByRole('dialog')

    expect(dialog.style.getPropertyValue('--enchase-modal-duration')).toBe('0ms')
    expect(dialog.style.getPropertyValue('--enchase-modal-distance')).toBe('0px')
    expect(dialog.style.getPropertyValue('--enchase-modal-scale')).toBe('1')
  })

  it('scales in from the centre with the spring duration, without travelling, by default', async () => {
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Pop">
        <p>content</p>
      </Modal>
    )
    const dialog = await screen.findByRole('dialog')

    expect(dialog.style.getPropertyValue('--enchase-modal-duration')).toBe('var(--enchase-motion-spring-gentle-duration)')
    expect(dialog.style.getPropertyValue('--enchase-modal-exit-duration')).toBe('calc(var(--enchase-motion-spring-gentle-duration) * 0.5)')
    expect(dialog.style.getPropertyValue('--enchase-modal-distance')).toBe('0px')
    expect(dialog.style.getPropertyValue('--enchase-modal-scale')).toBe('0.96')
  })

  it('stays mounted while exiting and unmounts after the exit time', async () => {
    const Harness = () => {
      const [open, setOpen] = useState(true)

      return (
        <>
          <button onClick={() => setOpen(false)}>Close</button>
          <Modal open={open} onClose={() => setOpen(false)} title="Exit">
            <p>content</p>
          </Modal>
        </>
      )
    }
    renderWithProviders(<Harness />)
    await screen.findByRole('dialog')

    await act(async () => {
      document.querySelector<HTMLButtonElement>('button')?.click()
    })

    expect(screen.getByRole('dialog', { hidden: true })).toHaveAttribute('data-state', 'exiting')
    await waitFor(() => expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument(), { timeout: 2000 })
  })

  it('reopens in the middle of the exit without losing the dialog', async () => {
    let setOpenOutside: (open: boolean) => void = () => undefined
    const Harness = () => {
      const [open, setOpen] = useState(true)
      setOpenOutside = setOpen

      return (
        <Modal open={open} onClose={() => setOpen(false)} title="Again">
          <p>content</p>
        </Modal>
      )
    }
    renderWithProviders(<Harness />)
    await screen.findByRole('dialog')

    act(() => setOpenOutside(false))
    expect(screen.getByRole('dialog', { hidden: true })).toHaveAttribute('data-state', 'exiting')
    act(() => setOpenOutside(true))

    await waitFor(() => expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'open'))
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
  })

  it('closes only the top modal on Escape when modals are stacked', async () => {
    const user = userEvent.setup()
    const closeBottom = vi.fn()
    const closeTop = vi.fn()
    render(
      <>
        <Modal open onClose={closeBottom} title="Bottom">
          <p>bottom</p>
        </Modal>
        <Modal open onClose={closeTop} title="Top">
          <p>top</p>
        </Modal>
      </>
    )
    await screen.findAllByRole('dialog', { hidden: true })

    await user.keyboard('{Escape}')

    expect(closeTop).toHaveBeenCalledTimes(1)
    expect(closeBottom).not.toHaveBeenCalled()
  })
})

describe('ConfirmModal', () => {
  it('is an alertdialog described by its message, focusing the cancel action first', async () => {
    const onConfirm = vi.fn()
    const onClose = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<ConfirmModal open onClose={onClose} onConfirm={onConfirm} message="Delete this item?" />)

    const dialog = await screen.findByRole('alertdialog', { name: 'Confirmar ação' })
    expect(dialog).toHaveAccessibleDescription('Delete this item?')
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('gives the confirm button the variant it receives, the danger one included, and keeps the cancel button as an outline', async () => {
    renderWithProviders(<ConfirmModal open onClose={vi.fn()} onConfirm={vi.fn()} message="Delete this item?" confirmVariant="danger" />)

    expect(await screen.findByRole('button', { name: 'Confirmar' })).toHaveAttribute('data-variant', 'danger')
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveAttribute('data-variant', 'outline')
  })

  it('confirms with the primary variant when none is given', async () => {
    renderWithProviders(<ConfirmModal open onClose={vi.fn()} onConfirm={vi.fn()} message="Delete this item?" />)

    expect(await screen.findByRole('button', { name: 'Confirmar' })).toHaveAttribute('data-variant', 'primary')
  })
})

const size = { scroll: 300, client: 300 }

const observers: Array<() => void> = []

class FakeResizeObserver {
  constructor(callback: () => void) {
    observers.push(callback)
  }

  observe() {
    return undefined
  }

  disconnect() {
    return undefined
  }
}

const mockOverflow = (scroll: number, client: number) => {
  size.scroll = scroll
  size.client = client
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => size.scroll)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => size.client)
}

const bodyOf = () => document.querySelector('[data-slot="modal-body"]') as HTMLElement

const semanticsOf = (element: HTMLElement) => element.getAttributeNames().filter((name) => name === 'tabindex' || name === 'role' || name.startsWith('aria-'))

describe('Modal body scrolling', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    observers.length = 0
  })

  it('has no tab stop, role or label while the content fits', async () => {
    mockOverflow(300, 300)
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Terms">
        <p>content</p>
      </Modal>
    )
    await screen.findByRole('dialog')

    expect(semanticsOf(bodyOf())).toEqual([])
  })

  it('becomes a focusable region named by the title when the content is taller than the panel', async () => {
    mockOverflow(900, 300)
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Terms">
        <p>content</p>
      </Modal>
    )

    const region = await screen.findByRole('region', { name: 'Terms' })

    expect(region).toBe(bodyOf())
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveAttribute('aria-labelledby', screen.getByRole('heading', { name: 'Terms' }).id)
    expect(region).not.toHaveAttribute('aria-label')
  })

  it('names the region with the aria label of the modal when there is no title', async () => {
    mockOverflow(900, 300)
    renderWithProviders(
      <Modal open onClose={vi.fn()} ariaLabel="Image preview">
        <p>content</p>
      </Modal>
    )

    const region = await screen.findByRole('region', { name: 'Image preview' })

    expect(region).toBe(bodyOf())
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveAttribute('aria-label', 'Image preview')
    expect(region).not.toHaveAttribute('aria-labelledby')
  })

  it('is only focusable, without a role or a name, when the modal has neither a title nor an aria label', async () => {
    mockOverflow(900, 300)
    renderWithProviders(
      <Modal open onClose={vi.fn()}>
        <p>content</p>
      </Modal>
    )
    await screen.findByRole('dialog')

    expect(semanticsOf(bodyOf())).toEqual(['tabindex'])
    expect(bodyOf()).toHaveAttribute('tabindex', '0')
  })

  it('follows the content as it grows and shrinks', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    mockOverflow(300, 300)
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Terms">
        <p>content</p>
      </Modal>
    )
    await screen.findByRole('dialog')

    expect(semanticsOf(bodyOf())).toEqual([])

    size.scroll = 900
    act(() => observers.forEach((measure) => measure()))

    expect(screen.getByRole('region', { name: 'Terms' })).toBe(bodyOf())
    expect(bodyOf()).toHaveAttribute('tabindex', '0')

    size.scroll = 300
    act(() => observers.forEach((measure) => measure()))

    expect(semanticsOf(bodyOf())).toEqual([])
  })

  it('puts the body between the close button and the footer in the focus order only while it scrolls', async () => {
    const user = userEvent.setup()
    mockOverflow(900, 300)
    const { unmount } = renderWithProviders(
      <Modal open onClose={vi.fn()} title="Terms" footer={<button>Accept</button>}>
        <p>content</p>
      </Modal>
    )
    const closeButton = await screen.findByRole('button', { name: 'Fechar modal' })

    expect(closeButton).toHaveFocus()

    await user.tab()
    expect(bodyOf()).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Accept' })).toHaveFocus()
    await user.tab()
    expect(closeButton).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Accept' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(bodyOf()).toHaveFocus()
    await user.tab({ shift: true })
    expect(closeButton).toHaveFocus()
    unmount()

    mockOverflow(300, 300)
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Terms" footer={<button>Accept</button>}>
        <p>content</p>
      </Modal>
    )
    await screen.findByRole('dialog')
    await user.tab()
    expect(screen.getByRole('button', { name: 'Accept' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Fechar modal' })).toHaveFocus()
    expect(bodyOf()).not.toHaveFocus()
  })

  it('still closes on Escape while the body has the focus', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    mockOverflow(900, 300)
    renderWithProviders(
      <Modal open onClose={onClose} title="Terms">
        <p>content</p>
      </Modal>
    )
    await screen.findByRole('dialog')
    await user.tab()

    expect(bodyOf()).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps the message as the description of an alertdialog whose body scrolls', async () => {
    mockOverflow(900, 300)
    renderWithProviders(<ConfirmModal open onClose={vi.fn()} onConfirm={vi.fn()} message="Delete this item?" />)

    const dialog = await screen.findByRole('alertdialog', { name: 'Confirmar ação' })

    expect(screen.getByRole('region', { name: 'Confirmar ação' })).toBe(bodyOf())
    expect(dialog).toHaveAccessibleDescription('Delete this item?')
  })

  it.each([
    ['fits', 300],
    ['scrolls', 900]
  ] as const)('has no axe violations when the content %s', async (_, scroll) => {
    mockOverflow(scroll, 300)
    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Terms" footer={<button>Accept</button>}>
        <p>content</p>
      </Modal>
    )

    expect(await axe(await screen.findByRole('dialog'))).toHaveNoViolations()
  })
})

describe('Modal ref', () => {
  it('stays null while closed, holds the dialog panel while open and goes back to null once closed', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLDivElement>()
    renderWithProviders(
      <ControlledDialog>
        {({ open, close }) => (
          <Modal open={open} onClose={close} title="Edit profile" ref={ref}>
            <input aria-label="Name" />
          </Modal>
        )}
      </ControlledDialog>
    )

    expect(ref.current).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Open' }))

    expect(ref.current).toBe(screen.getByRole('dialog', { name: 'Edit profile' }))
    expect(ref.current).toBe(document.querySelector('[data-slot="modal-panel"]'))
    expect(ref.current).toBeInstanceOf(HTMLDivElement)

    await user.keyboard('{Escape}')

    await waitFor(() => expect(ref.current).toBeNull())
  })

  it('calls a ref callback with the panel and then with null, and keeps the focus inside the dialog', async () => {
    const user = userEvent.setup()
    const calls: (HTMLDivElement | null)[] = []
    renderWithProviders(
      <ControlledDialog>
        {({ open, close }) => (
          <Modal
            open={open}
            onClose={close}
            title="Edit profile"
            ref={(node) => {
              calls.push(node)
            }}
          >
            <input aria-label="Name" />
          </Modal>
        )}
      </ControlledDialog>
    )

    await user.click(screen.getByRole('button', { name: 'Open' }))

    expect(calls.at(-1)).toBe(screen.getByRole('dialog', { name: 'Edit profile' }))
    expect(screen.getByRole('dialog', { name: 'Edit profile' }).contains(document.activeElement)).toBe(true)

    await user.keyboard('{Escape}')

    await waitFor(() => expect(calls.at(-1)).toBeNull())
  })

  it('gives the ref of the confirmation dialog the same panel', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLDivElement>()
    renderWithProviders(<ControlledDialog>{({ open, close }) => <ConfirmModal open={open} onClose={close} onConfirm={vi.fn()} message="Delete this item?" ref={ref} />}</ControlledDialog>)

    expect(ref.current).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Open' }))

    expect(ref.current).toBe(screen.getByRole('alertdialog'))
    expect(ref.current).toBe(document.querySelector('[data-slot="modal-panel"]'))
  })
})

describe('Modal initial focus', () => {
  const Form = ({ target, marked = false }: { target: 'email' | 'outside' | 'none'; marked?: boolean }) => {
    const email = useRef<HTMLInputElement>(null)
    const outside = useRef<HTMLButtonElement>(null)
    const refs = { email, outside, none: undefined }

    return (
      <>
        <button ref={outside}>Outside</button>
        <Modal open onClose={vi.fn()} title="Sign in" initialFocus={refs[target]} footer={<button data-autofocus={marked ? '' : undefined}>Save</button>}>
          <input aria-label="Name" />
          <input ref={email} aria-label="Email" />
        </Modal>
      </>
    )
  }

  it('focuses the element of initialFocus when the dialog opens', () => {
    renderWithProviders(<Form target="email" />)

    expect(screen.getByLabelText('Email')).toHaveFocus()
  })

  it('prefers initialFocus to an element marked with data-autofocus', () => {
    renderWithProviders(<Form target="email" marked />)

    expect(screen.getByLabelText('Email')).toHaveFocus()
  })

  it('focuses the element marked with data-autofocus when there is no initialFocus', () => {
    renderWithProviders(<Form target="none" marked />)

    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
  })

  it('keeps the first tabbable element without the prop and without the mark', () => {
    renderWithProviders(<Form target="none" />)

    expect(screen.getByRole('button', { name: 'Fechar modal' })).toHaveFocus()
  })

  it('ignores an initialFocus that is outside the dialog', () => {
    renderWithProviders(<Form target="outside" />)

    expect(screen.getByRole('button', { name: 'Fechar modal' })).toHaveFocus()
  })

  it('still gives the focus back to the trigger when it closes', async () => {
    const user = userEvent.setup()
    const Controlled = () => {
      const [open, setOpen] = useState(false)
      const email = useRef<HTMLInputElement>(null)

      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Modal open={open} onClose={() => setOpen(false)} title="Sign in" initialFocus={email} animation={false}>
            <input ref={email} aria-label="Email" />
          </Modal>
        </>
      )
    }

    renderWithProviders(<Controlled />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByLabelText('Email')).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus())
  })
})

describe('Modal initial focus while it is open', () => {
  it('keeps the focus where it is when the ref of initialFocus changes, and does not send it back to the trigger', async () => {
    const user = userEvent.setup()
    const Swapping = () => {
      const [open, setOpen] = useState(false)
      const [second, setSecond] = useState(false)
      const name = useRef<HTMLInputElement>(null)
      const email = useRef<HTMLInputElement>(null)

      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Modal open={open} onClose={() => setOpen(false)} title="Sign in" initialFocus={second ? email : name} animation={false} footer={<button onClick={() => setSecond(true)}>Swap</button>}>
            <input ref={name} aria-label="Name" />
            <input ref={email} aria-label="Email" />
          </Modal>
        </>
      )
    }

    renderWithProviders(<Swapping />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByLabelText('Name')).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Swap' }))

    expect(screen.getByRole('button', { name: 'Swap' })).toHaveFocus()
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.tab()
    await user.tab()
    expect(screen.getByLabelText('Name')).toHaveFocus()
  })

  it('uses the latest ref the next time the dialog opens', async () => {
    const user = userEvent.setup()
    const Reopening = () => {
      const [open, setOpen] = useState(false)
      const [second, setSecond] = useState(false)
      const name = useRef<HTMLInputElement>(null)
      const email = useRef<HTMLInputElement>(null)

      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Modal open={open} onClose={() => setOpen(false)} title="Sign in" initialFocus={second ? email : name} animation={false} footer={<button onClick={() => setSecond(true)}>Swap</button>}>
            <input ref={name} aria-label="Name" />
            <input ref={email} aria-label="Email" />
          </Modal>
        </>
      )
    }

    renderWithProviders(<Reopening />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.click(screen.getByRole('button', { name: 'Swap' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Open' }))

    expect(screen.getByLabelText('Email')).toHaveFocus()
  })
})

describe('ConfirmModal initial focus', () => {
  it('starts on the cancel button, and on the element of initialFocus when one is given', () => {
    const first = renderWithProviders(<ConfirmModal open onClose={vi.fn()} onConfirm={vi.fn()} message="Delete it?" />)

    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
    first.unmount()

    const WithRef = () => {
      const panel = useRef<HTMLDivElement>(null)

      return <ConfirmModal ref={panel} open onClose={vi.fn()} onConfirm={vi.fn()} message="Delete it?" initialFocus={panel} />
    }

    renderWithProviders(<WithRef />)

    expect(screen.getByRole('alertdialog')).toHaveFocus()
  })
})
