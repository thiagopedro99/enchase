import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { FileUploadItem } from '@components/common/FileUpload/subcomponentes/FileUploadItem/index.tsx'
import { fileUploadEn } from '@components/common/FileUpload/locales.ts'

import type { FileUploadItemProps } from '@components/common/FileUpload/subcomponentes/FileUploadItem/types.ts'

const photo = new File([new Uint8Array(1536)], 'photo.png', { type: 'image/png' })

const item = (props: Partial<FileUploadItemProps> = {}) => (
  <ul>
    <FileUploadItem file={photo} state={undefined} labels={fileUploadEn} locale="en" disabled={false} onRemove={vi.fn()} {...props} />
  </ul>
)

const element = () => document.querySelector('[data-slot="file-upload-item"]') as HTMLElement

const state = () => document.querySelector('[data-slot="file-upload-item-state"]')

describe('FileUploadItem', () => {
  it('has the name, the size and the remove button, and nothing else without a state', () => {
    renderWithProviders(item())

    expect(element().tagName).toBe('LI')
    expect(element()).not.toHaveAttribute('data-state')
    expect(state()).toBeNull()
    expect([...element().children].map((child) => child.getAttribute('data-slot'))).toEqual(['file-upload-item-name', 'file-upload-item-size', 'file-upload-item-remove'])
  })

  it('puts the state after the remove button, so the tab order follows what is drawn', () => {
    renderWithProviders(item({ state: { status: 'queued' } }))

    expect([...element().children].map((child) => child.getAttribute('data-slot'))).toEqual(['file-upload-item-name', 'file-upload-item-size', 'file-upload-item-remove', 'file-upload-item-state'])
    expect(element()).toHaveAttribute('data-state', 'queued')
    expect(state()).toHaveTextContent('Queued')
  })

  it('draws the message of an error in its own part, with the button only when it is given onRetry', () => {
    const { unmount } = renderWithProviders(item({ state: { status: 'error', message: 'Too big' } }))

    expect(document.querySelector('[data-slot="file-upload-item-message"]')).toHaveTextContent('Too big')
    expect(screen.queryByRole('button', { name: 'Try again: photo.png' })).not.toBeInTheDocument()

    unmount()
    renderWithProviders(item({ state: { status: 'error' }, onRetry: vi.fn() }))

    expect(document.querySelector('[data-slot="file-upload-item-message"]')).toHaveTextContent('Upload failed')
    expect(screen.getByRole('button', { name: 'Try again: photo.png' })).toHaveTextContent('Try again')
  })

  it('calls onRetry with its file and then puts the focus on its own remove button', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    renderWithProviders(item({ state: { status: 'error' }, onRetry }))
    await user.click(screen.getByRole('button', { name: 'Try again: photo.png' }))

    expect(onRetry).toHaveBeenCalledWith(photo)
    expect(screen.getByRole('button', { name: 'Remove photo.png' })).toHaveFocus()
  })

  it('tells the list when it leaves with the focus inside it, and only then', () => {
    const onFocusLost = vi.fn()
    const first = renderWithProviders(item({ onFocusLost }))

    first.unmount()

    expect(onFocusLost).not.toHaveBeenCalled()

    const second = renderWithProviders(item({ onFocusLost }))

    screen.getByRole('button', { name: 'Remove photo.png' }).focus()
    second.unmount()

    expect(onFocusLost).toHaveBeenCalledTimes(1)
  })

  it('has no axe violations in any state', async () => {
    const { container } = renderWithProviders(
      <ul>
        {(['queued', 'uploading', 'done', 'error'] as const).map((status) => (
          <FileUploadItem key={status} file={photo} state={{ status, progress: 20 }} labels={fileUploadEn} locale="en" disabled={false} onRemove={vi.fn()} onRetry={vi.fn()} />
        ))}
      </ul>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
