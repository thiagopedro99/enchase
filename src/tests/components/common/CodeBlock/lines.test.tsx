import { Fragment } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { splitLines } from '@components/common/CodeBlock/lines.ts'

import type { ReactNode } from 'react'

const html = (nodes: ReactNode[][]) => nodes.map((line) => renderToStaticMarkup(<>{line}</>))

describe('splitLines', () => {
  it('splits a text at each line break', () => {
    expect(splitLines('a\nb\nc')).toEqual([['a'], ['b'], ['c']])
  })

  it('treats a carriage return and a pair of them as a line break', () => {
    expect(splitLines('a\r\nb\rc')).toEqual([['a'], ['b'], ['c']])
  })

  it('keeps an empty line in the middle and drops only the one at the end', () => {
    expect(splitLines('a\n\nb\n')).toEqual([['a'], [], ['b']])
    expect(splitLines('a\n\n')).toEqual([['a'], []])
  })

  it('gives one empty line to an empty text, and one line to a text without a break', () => {
    expect(splitLines('')).toEqual([[]])
    expect(splitLines('only')).toEqual([['only']])
  })

  it('accepts a number, and ignores null, undefined and booleans', () => {
    expect(splitLines(42)).toEqual([['42']])
    expect(html(splitLines([null, undefined, true, false, 'a']))).toEqual(['a'])
  })

  it('keeps a span in one piece when it has no line break, with its props', () => {
    const lines = splitLines(
      <>
        <span data-token="keyword">const</span> a
      </>
    )

    expect(html(lines)).toEqual(['<span data-token="keyword">const</span> a'])
  })

  it('splits a span that crosses a line break into one span for each line, with the same props', () => {
    const lines = splitLines(<span data-token="comment">{'/* one\ntwo\nthree */'}</span>)

    expect(html(lines)).toEqual(['<span data-token="comment">/* one</span>', '<span data-token="comment">two</span>', '<span data-token="comment">three */</span>'])
  })

  it('splits nested spans and joins the pieces of the same line', () => {
    const lines = splitLines(
      <>
        <span data-token="string">
          {'"a\n'}
          <b>b</b>
          {'\nc"'}
        </span>
        {' + x\ny'}
      </>
    )

    expect(html(lines)).toEqual(['<span data-token="string">&quot;a</span>', '<span data-token="string"><b>b</b></span>', '<span data-token="string">c&quot;</span> + x', 'y'])
  })

  it('does not draw an empty span for an empty line inside a span', () => {
    const lines = splitLines(<span data-token="comment">{'a\n\nb'}</span>)

    expect(html(lines)).toEqual(['<span data-token="comment">a</span>', '', '<span data-token="comment">b</span>'])
  })

  it('goes through fragments and arrays', () => {
    const lines = splitLines([<Fragment key="a">{'a\n'}</Fragment>, 'b', [<i key="i">{'c\nd'}</i>]])

    expect(html(lines)).toEqual(['a', 'b<i>c</i>', '<i>d</i>'])
  })

  it('keeps an element of a component whole, because its output is not known', () => {
    const Token = ({ text }: { text: string }) => <span>{text}</span>
    const lines = splitLines(
      <>
        <Token text={'one\ntwo'} />
        {'\nthree'}
      </>
    )

    expect(html(lines)).toEqual(['<span>one\ntwo</span>', 'three'])
  })

  it('gives every piece a key, so React draws the lines without a warning', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    renderToStaticMarkup(
      <>
        {splitLines(
          <>
            <span>{'a\nb'}</span>
            <b>c</b>
            {'\n'}
            <span>{'d\ne'}</span>
          </>
        ).map((line, index) => (
          <div key={index}>{line}</div>
        ))}
      </>
    )

    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })
})
