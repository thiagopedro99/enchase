import { UIProvider } from 'enchase'
import { en, ptBR } from 'enchase/locales'
import { CodeBlock } from 'enchase/experimental/code-block'
import { defaultCopy, defaultShowLineNumbers, defaultWrap, longCode, manyLines, sampleCode, sampleTokens, shellCode, spanishLabels, tokenKinds } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

const noteStyle = { fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }

const cellStyle = { padding: '0.5rem 0.75rem', textAlign: 'start' as const, borderBlockEnd: '1px solid var(--enchase-color-border)', verticalAlign: 'top' }

const highlightedSample = sampleTokens.map(([kind, text], index) =>
  kind ? (
    <span key={index} data-token={kind}>
      {text}
    </span>
  ) : (
    text
  )
)

const TokenTable = () => (
  <table style={{ borderCollapse: 'collapse', fontSize: '0.875rem', inlineSize: '100%' }}>
    <thead>
      <tr>
        <th style={cellStyle}>data-token</th>
        <th style={cellStyle}>Hook</th>
        <th style={cellStyle}>Default</th>
        <th style={cellStyle}>Example</th>
      </tr>
    </thead>
    <tbody>
      {tokenKinds.map(({ kind, hook, fallback, example }) => (
        <tr key={kind}>
          <td style={cellStyle}>
            <code>{kind}</code>
          </td>
          <td style={cellStyle}>
            <code>{hook}</code>
          </td>
          <td style={cellStyle}>
            <code>{fallback}</code>
          </td>
          <td style={cellStyle}>
            <span data-token={kind}>{example}</span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
)

const meta = {
  title: 'Components/CodeBlock',
  component: CodeBlock,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A block of code with a bar, a copy button and scroll. It is experimental: import it from `enchase/experimental/code-block`, and its props, hooks and `data-slot` names may change in a minor version. It has no syntax highlighter: `code` is the text that is copied and, without `children`, the text that is shown, and `children` is the same listing already highlighted by whoever uses the block, with spans that carry `data-token` (see the SyntaxConvention story). It is a `<figure>` with a `<figcaption>` (the label, the language and the button) and a `<pre><code>`, and the code is always drawn from the left to the right, even in a page with `dir="rtl"`, while the bar mirrors. The `<pre>` is the region that scrolls, and it takes the keyboard focus only while it scrolls (sideways, or down when `--enchase-code-block-max-height` limits it), with the label as its name, or a default name. The button copies `code` with `navigator.clipboard.writeText`, shows a check for a moment and says it in a polite live region; if the browser refuses, or has no clipboard, it shows an alert and says so, and nothing is thrown. Line numbers are not read, not selected and not copied. It accepts `ref`, which goes to the `<figure>`, and the attributes of the `<figure>`.'
      }
    }
  },
  args: {
    code: sampleCode,
    label: 'total.ts',
    language: 'TypeScript',
    copy: defaultCopy,
    showLineNumbers: defaultShowLineNumbers,
    wrap: defaultWrap
  },
  argTypes: {
    code: {
      description: 'The code, as plain text. It is what the button copies, always, and what is shown when there are no `children`. Line breaks and spaces are kept. It is text, never markup: nothing in it is parsed as HTML.',
      control: 'text'
    },
    children: {
      description: 'The same code already highlighted, in place of the plain text: text and elements, usually spans with `data-token`. It is only for show, so the copy and the line numbers do not depend on it, but with `showLineNumbers` it is split at the line breaks, inside the spans as well, and it should have the same lines as `code`. Only text and HTML elements are split: an element of one of your own components is kept whole, in one line, so pass the spans themselves and not a component that draws them. The component has no highlighter and brings none.',
      control: false
    },
    label: {
      description: 'The title in the bar, such as the name of the file. It accepts text and other elements. It names the `<figure>` and, while the `<pre>` scrolls, names it too. Without it, and without `language` and `copy`, there is no bar.',
      control: 'text'
    },
    language: {
      description: 'A discreet text at the end of the bar, such as `TypeScript` or `bash`. It is only informational: it does not choose any highlighting.',
      control: 'text'
    },
    copy: {
      description: 'Whether the bar has the copy button, and the live region that announces the result. With `false`, the bar stays only if there is a label or a language.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultCopy) } }
    },
    showLineNumbers: {
      description: 'Numbers the lines, in a column at the start of the code. The numbers are not copied, not selected and hidden from assistive technology, and a line that wraps keeps its number on the first row, with the rest hanging under the code.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultShowLineNumbers) } }
    },
    wrap: {
      description: 'What a line that is longer than the block does: with `false` the code scrolls sideways, with `true` the line breaks, even in the middle of a long word.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultWrap) } }
    },
    labels: {
      description:
        'Texts of the block, to replace the ones of the language: `code` (the default name of a `<pre>` that scrolls and has no label), `copy` (the name of the button), `copied` and `failed` (what the live region says). English is built into the component, and another language comes from the `experimental.codeBlock` section of the `locale` of the provider (`ptBR` fills it, and a `locale` of your own can write it in part); without it, English applies unless you give them. See the CustomLabels story.',
      control: false,
      table: { type: { summary: 'Partial<CodeBlockLabels>' } }
    },
    className: {
      description: 'Class of the root (`data-slot="code-block"`). The parts are `code-block-header`, `code-block-label`, `code-block-language`, `code-block-copy` (with `data-state`, `idle`, `copied` or `failed`), `code-block-pre`, `code-block-code` and `code-block-line-number`.',
      control: 'text'
    },
    style: { control: false },
    ref: {
      description: 'Ref of the root `<figure>` (`data-slot="code-block"`).',
      control: false
    }
  }
} satisfies Meta<typeof CodeBlock>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Highlighted: Story = {
  render: (args) => (
    <CodeBlock {...args}>
      {highlightedSample}
    </CodeBlock>
  ),
  parameters: {
    docs: { description: { story: 'The spans in `children` are the ones the caller made, with a highlighter of its own or by hand. The block only colors them, and the button still copies `code`.' } }
  }
}

export const SyntaxConvention: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'There is no highlighter, only a convention: a span with `data-token` set to `keyword`, `string`, `comment`, `number`, `function`, `variable` or `punctuation`, anywhere inside the code, takes the color of its hook. The defaults are roles of the theme that pass 4.5:1 on the block in the five styles, light and dark, and any other value of `data-token` is left alone, so a highlighter can mark more kinds and style them itself. The table is the whole convention.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <CodeBlock code={sampleCode} label="total.ts" language="TypeScript">
        {highlightedSample}
      </CodeBlock>
      <TokenTable />
    </div>
  )
}

export const WithLineNumbers: Story = {
  args: { showLineNumbers: true },
  render: (args) => (
    <CodeBlock {...args}>
      {highlightedSample}
    </CodeBlock>
  ),
  parameters: {
    docs: { description: { story: 'The numbers are real elements that nobody reads, selects or copies: select the whole listing and paste it, and there is no number in it. The gutter grows with the number of digits.' } }
  }
}

export const LongLines: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Without `wrap`, a line that does not fit makes the `<pre>` scroll sideways, and then it takes the focus, so the keyboard can scroll it with the arrows. With `wrap`, the line breaks and nothing scrolls. Here the same code in a box of 20 rem, the first block without `wrap` and the second with it.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem', maxInlineSize: '20rem' }}>
      <CodeBlock code={longCode} label="scroll.ts" showLineNumbers />
      <CodeBlock code={longCode} label="wrap.ts" showLineNumbers wrap />
    </div>
  )
}

export const WithMaximumHeight: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`--enchase-code-block-max-height` has no value by default. With one, the `<pre>` stops growing, scrolls down, and takes the focus, so a long listing does not take over the page.'
      }
    }
  },
  render: () => (
    <div style={{ '--enchase-code-block-max-height': '12rem' } as CSSProperties}>
      <CodeBlock code={manyLines} label="lines.ts" showLineNumbers />
    </div>
  )
}

export const WithoutTheCopyButton: Story = {
  args: { copy: false },
  parameters: {
    docs: { description: { story: 'With `copy={false}` there is no button and no live region, and the bar is only the label and the language. Without a label and a language either, there is no bar at all.' } }
  }
}

export const WithoutTheBar: Story = {
  args: { code: shellCode, label: undefined, language: undefined, copy: false },
  parameters: {
    docs: { description: { story: 'No label, no language and `copy={false}`: only the code, in its frame.' } }
  }
}

export const ForACommand: Story = {
  args: { code: shellCode, label: undefined, language: 'bash' },
  parameters: {
    docs: { description: { story: 'A short command with the button and the language, and no label.' } }
  }
}

export const CustomLabels: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'English is built into the component, and another language comes from the `experimental.codeBlock` section of the `locale` of the provider (`ptBR` fills it). `labels` gives the texts of one block: the name of the button, what the live region says when it copied and when it could not, and the default name of a `<pre>` that scrolls. A text that is left out keeps the one of the language.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <UIProvider locale={ptBR}>
        <CodeBlock code={shellCode} language="bash" />
      </UIProvider>
      <UIProvider locale={en}>
        <CodeBlock code={shellCode} language="bash" labels={spanishLabels} />
      </UIProvider>
    </div>
  )
}

export const RightToLeft: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'In a page with `dir="rtl"` the bar mirrors, with the label at the right and the button at the left, and the code does not: it stays from the left to the right, aligned to the left, because code is read that way.' } }
  },
  render: () => (
    <div dir="rtl">
      <CodeBlock code={sampleCode} label="total.ts" language="TypeScript" showLineNumbers>
        {highlightedSample}
      </CodeBlock>
    </div>
  )
}

export const NarrowContainer: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'At 320 px the block keeps inside its box: the label is cut with an ellipsis, the code scrolls inside the `<pre>` and the page does not scroll sideways.' } }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '0.5rem', inlineSize: 320, maxInlineSize: '100%' }}>
      <div style={noteStyle}>320 px</div>
      <CodeBlock code={longCode} label="src/components/common/CodeBlock/index.tsx" language="TypeScript" />
    </div>
  )
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The measures, the colors and the font come from hooks named after the part and the property: `--enchase-code-block-background`, `--enchase-code-block-radius`, `--enchase-code-block-header-background`, `--enchase-code-block-pre-font-size`, `--enchase-code-block-pre-font-family` (the monospace font of the theme by default), `--enchase-code-block-pre-padding-block` and the color of each token. Here the block is dark in any theme, with its own colors for the tokens.'
      }
    }
  },
  render: () => (
    <div
      style={
        {
          '--enchase-code-block-background': '#111827',
          '--enchase-code-block-border-color': '#111827',
          '--enchase-code-block-header-background': '#1f2937',
          '--enchase-code-block-header-border-color': '#374151',
          '--enchase-code-block-label-color': '#f9fafb',
          '--enchase-code-block-language-color': '#d1d5db',
          '--enchase-code-block-copy-color': '#d1d5db',
          '--enchase-code-block-copy-color-hover': '#ffffff',
          '--enchase-code-block-pre-color': '#f3f4f6',
          '--enchase-code-block-line-number-color': '#9ca3af',
          '--enchase-code-block-pre-font-size': '0.9375rem',
          '--enchase-code-block-pre-padding-block': '1.25rem',
          '--enchase-code-block-radius': 'var(--enchase-radius-xl)',
          '--enchase-code-block-token-keyword-color': '#c4b5fd',
          '--enchase-code-block-token-string-color': '#86efac',
          '--enchase-code-block-token-comment-color': '#9ca3af',
          '--enchase-code-block-token-number-color': '#fcd34d',
          '--enchase-code-block-token-function-color': '#7dd3fc',
          '--enchase-code-block-token-variable-color': '#fda4af',
          '--enchase-code-block-token-punctuation-color': '#d1d5db'
        } as CSSProperties
      }
    >
      <CodeBlock code={sampleCode} label="total.ts" language="TypeScript" showLineNumbers>
        {highlightedSample}
      </CodeBlock>
    </div>
  )
}
