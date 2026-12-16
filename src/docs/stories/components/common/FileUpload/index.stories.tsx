import { useEffect, useState } from 'react'
import { Button, Flex, UIProvider } from 'enchase'
import { en, ptBR } from 'enchase/locales'
import { FileUpload } from 'enchase/experimental/file-upload'
import { clearFinished, defaultFullWidth, defaultHideList, defaultMultiple, imageTypes, longNamedFile, reasonText, retryFile, sampleFile, sampleFiles, spanishLabels, startRun, stateOf, tick, twoMegabytes, uploadLimit, uploadTick } from './defaultData.ts'

import type { FileUploadRejection } from 'enchase/experimental/file-upload'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

const noteStyle = { fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }

const describeFiles = (files: File[]) => (files.length === 0 ? 'none' : files.map((file) => file.name).join(', '))

const ControlledDemo = () => {
  const [files, setFiles] = useState<File[]>(sampleFiles)

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', inlineSize: 'min(24rem, 100%)' }}>
      <FileUpload label="Attachments" multiple value={files} onValueChange={setFiles} fullWidth />
      <div style={noteStyle}>Chosen files: {describeFiles(files)}</div>
      <Flex gap="0.5rem" wrap>
        <Button variant="outline" size="sm" onClick={() => setFiles(sampleFiles())}>
          Use the sample files
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setFiles([])}>
          Clear
        </Button>
      </Flex>
    </div>
  )
}

const RulesDemo = () => {
  const [refused, setRefused] = useState<string[]>([])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', inlineSize: 'min(24rem, 100%)' }}>
      <FileUpload
        label="Documents"
        multiple
        accept={imageTypes}
        maxSize={twoMegabytes}
        maxFiles={3}
        helperText="Images or PDF, up to 2 MB each, at most 3 files"
        onReject={(rejections: FileUploadRejection[]) => setRefused(rejections.map(({ file, reason }) => `${file.name} ${reasonText[reason]}`))}
        fullWidth
      />
      <div style={noteStyle}>{refused.length === 0 ? 'Nothing was refused yet' : `onReject received: ${refused.join('; ')}`}</div>
    </div>
  )
}

const FormDemo = () => {
  const [submitted, setSubmitted] = useState<string | null>(null)

  return (
    <form
      style={{ display: 'grid', gap: '1rem', justifyItems: 'start', inlineSize: 'min(24rem, 100%)' }}
      onSubmit={(event) => {
        event.preventDefault()

        const sent = new FormData(event.currentTarget).getAll('attachments') as File[]

        setSubmitted(sent.length === 0 ? 'nothing' : sent.map((file) => `${file.name} (${file.size} bytes)`).join(', '))
      }}
    >
      <FileUpload label="Attachments" name="attachments" multiple required defaultValue={sampleFiles()} fullWidth />
      <Flex gap="0.5rem" wrap>
        <Button type="submit">Submit</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </Flex>
      <div style={noteStyle}>{submitted === null ? 'Submit to see what the form sends' : `The form sent ${submitted}`}</div>
    </form>
  )
}

const HiddenListDemo = () => {
  const [files, setFiles] = useState<File[]>([])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', inlineSize: 'min(24rem, 100%)' }}>
      <FileUpload label="Photos" multiple accept="image/*" hideList value={files} onValueChange={setFiles} helperText="The list below is drawn by the app" fullWidth />
      {files.length === 0 ? (
        <div style={noteStyle}>No photos yet</div>
      ) : (
        <ol style={{ display: 'grid', gap: '0.25rem', margin: 0, paddingInlineStart: '1.25rem' }}>
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>
              {file.name}{' '}
              <Button variant="link" size="sm" aria-label={`Drop ${file.name}`} onClick={() => setFiles(files.filter((kept) => kept !== file))}>
                Drop
              </Button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

const LanguagesDemo = () => {
  const [name, setName] = useState('en')
  const locales = { en, ptBR, ar: { ...en, locale: 'ar', dir: 'rtl' as const } }
  const locale = locales[name as keyof typeof locales]

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', inlineSize: 'min(24rem, 100%)' }}>
      <Flex gap="0.5rem" wrap>
        {Object.keys(locales).map((key) => (
          <Button key={key} variant={key === name ? 'primary' : 'outline'} size="sm" onClick={() => setName(key)}>
            {key}
          </Button>
        ))}
      </Flex>
      <div dir={locale.dir} style={{ inlineSize: '100%' }}>
        <UIProvider key={name} locale={locale}>
          <FileUpload label="Files" multiple accept="image/*" defaultValue={[sampleFile('photo.png', 84_000, 'image/png')]} fullWidth />
        </UIProvider>
      </div>
      <div style={noteStyle}>The language of the provider decides the texts of the field and how the sizes are written. Only English and pt-BR come with texts, in the `experimental.fileUpload` section of the locale: for another language, write that section in your own locale or give the labels prop, as the CustomLabels story does. With the direction set to rtl, as in ar, the field mirrors.</div>
    </div>
  )
}

const UploadsDemo = () => {
  const [run, setRun] = useState(startRun)

  useEffect(() => {
    const timer = setInterval(() => setRun(tick), uploadTick)

    return () => clearInterval(timer)
  }, [])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', inlineSize: 'min(24rem, 100%)' }}>
      <FileUpload
        label="Files for the bucket"
        multiple
        fullWidth
        value={run.files}
        onValueChange={(files) => setRun((current) => ({ ...current, files }))}
        maxFiles={uploadLimit - run.moved}
        helperText={`Up to ${uploadLimit} files in all, ${run.moved} already in the bucket`}
        itemState={(file) => stateOf(run, file)}
        onRetry={(file) => setRun((current) => retryFile(current, file))}
      />
      <Flex gap="0.5rem" wrap>
        <Button variant="outline" size="sm" onClick={() => setRun(clearFinished)}>
          Move the finished files to the bucket
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setRun(startRun())}>
          Start again
        </Button>
      </Flex>
    </div>
  )
}

const HooksDemo = () => (
  <div
    style={
      {
        inlineSize: 'min(24rem, 100%)',
        '--enchase-file-upload-dropzone-radius': '1.5rem',
        '--enchase-file-upload-dropzone-min-height': '9rem',
        '--enchase-file-upload-dropzone-border-color': 'var(--enchase-color-primary)',
        '--enchase-file-upload-dropzone-background-hover': 'var(--enchase-color-primary-container)',
        '--enchase-file-upload-item-radius': '1rem'
      } as CSSProperties
    }
  >
    <FileUpload label="Attachments" multiple defaultValue={sampleFiles()} fullWidth />
  </div>
)

const meta = {
  title: 'Components/FileUpload',
  component: FileUpload,
  args: {
    label: 'Attachments',
    multiple: defaultMultiple,
    fullWidth: defaultFullWidth,
    hideList: defaultHideList,
    disabled: false
  },
  parameters: {
    docs: {
      description: {
        component:
          'EXPERIMENTAL: it lives in `enchase/experimental/file-upload`, and its props, its CSS hooks and its `data-slot` names may change in a minor version. A field to choose files: a drop area over a native `<input type="file">`, and the list of the files that were chosen. It sends nothing over the network: the upload belongs to the app, which reads the files from `value` or `onValueChange`, or from the form when the field has a `name`. The value is an array of `File`, and the field is controlled with `value` and `onValueChange` or not controlled with `defaultValue`. The native input is the real control: it stays in the tab order, takes its name from the `label`, and the whole area triggers it, so a click anywhere in the area, or Enter and Space with the focus on it, opens the dialog of the system. The focus ring is drawn on the area when the input has the focus from the keyboard. Files can also be dropped on the area, and `data-dragging` is on the area while a file is over it. A field that is not `multiple` keeps one file, and choosing or dropping another replaces it. With `multiple`, new files are added to the list, and a file that is already there is skipped. The rules apply to the dialog and to the drop alike: `accept` takes the format of the native attribute (extensions, MIME types and wildcards such as `image/*`), `maxSize` is in bytes for each file and `maxFiles` limits the list. A file that breaks a rule is not added, and `onReject` receives the list of `{ file, reason }`, where the reason is `type`, `size` or `count`; a file is checked for its type first, then its size, then the count. A live region announces what was added, what was removed and what was refused, and why, and the same reasons are written under the area, in the error color, until the next choice or drop (also with `hideList`, and they are part of the description of the input). The list has one item for each file, with its name, its size (B, kB, MB or GB, written as the language of the provider writes numbers) and a button named `Remove` plus the name of the file: when it is pressed, the focus goes to the next button or, if the list is empty, to the input. The field sends nothing, so the app tells how each upload is going: `itemState` is called with each file of the value when the list renders and returns its `status`, `queued` (a text), `uploading` (a progress bar from 0 to 100, with no value while `progress` is missing), `done` (a check and a text) or `error` (the `message` in the error color, or a generic text, and a Try again button when the app gives `onRetry`); a file that gets nothing is drawn as before. The live region only announces a file that became done or that failed, once for each change, in one message when several change together, and never the queue nor the progress. Pressing Try again calls `onRetry` and puts the focus on the button that removes the same file, since the Try again button leaves when the app starts the upload again. When the app takes the file that has the focus out of the value, the focus goes to the input. To upload to a bucket, hold the queue in `value`: it is what is not finished, and a file leaves it when the app moves it elsewhere. Then `maxFiles` is the room that is left (for example the limit minus the files already uploaded) and the check for a file that is already in the list works because the field sees the queue, but it does not see a file that already left it; with `value={[]}` the field sees nothing, so each choice has the whole `maxFiles` for itself and the same file is accepted again. See the UploadingToABucket story. With a `name`, the native input carries the files of the value, also after one is removed or files are dropped, so a form sends exactly what the list shows, and `required` is satisfied only when there is a file. Resetting the form puts the default files back. The texts come in English and in pt-BR, chosen by the `locale` of the provider, and `labels` replaces any of them.'
      }
    }
  },
  argTypes: {
    value: {
      description: 'Files of the field when it is controlled, as an array of `File`. It also requires onValueChange. See the Controlled story.',
      control: false,
      table: { type: { summary: 'File[]' } }
    },
    defaultValue: {
      description: 'Files at the start, for use without external control. Without it, the field starts with no file. It is also the value that a form reset goes back to.',
      control: false,
      table: { type: { summary: 'File[]' }, defaultValue: { summary: '[]' } }
    },
    onValueChange: {
      description: 'Called with the new array of files each time it changes: when files are chosen or dropped and at least one is accepted, when a file is removed and when the form is reset. It is not called when every file was refused, nor for a file that is already in the list.',
      control: false,
      table: { type: { summary: '(files: File[]) => void' } }
    },
    accept: {
      description: 'Which files are accepted, in the format of the native `accept` attribute: a list separated by commas of extensions (`.pdf`), MIME types (`application/pdf`) and wildcards (`image/*`). It is passed to the input, so the dialog filters by it, and it is checked again for every file, because the user can pick another type in the dialog and a drop is not filtered at all. A file that does not match is refused with the reason `type`. Without it, any file is accepted. See the AcceptAndMaxSize story.',
      control: 'text'
    },
    multiple: {
      description: 'Lets the field hold several files. Without it, choosing or dropping a file replaces the one in the list, and when several are dropped at once the first is taken and the others are refused with the reason `count`.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultMultiple) } }
    },
    maxSize: {
      description: 'Largest size of a file, in bytes. A larger file is refused with the reason `size`, and one of exactly that size is accepted.',
      control: { type: 'number', min: 0 }
    },
    maxFiles: {
      description: 'Most files the list can hold, counting the ones that are already there, when the field is `multiple`. The files that come after the limit are refused with the reason `count`. A field that is not multiple holds one file, whatever this says.',
      control: { type: 'number', min: 1 }
    },
    onReject: {
      description: 'Called with the list of the files that broke a rule, as `{ file, reason }`, where the reason is `type`, `size` or `count`, in the order the files came. It runs after onValueChange, and also when the files that came with them were accepted.',
      control: false,
      table: { type: { summary: "(rejections: { file: File; reason: 'type' | 'size' | 'count' }[]) => void" } }
    },
    label: {
      description: 'Label of the field, drawn above the area and read as the name of the input. Without it, the prompt of the area names the input.',
      control: 'text'
    },
    helperText: {
      description: 'Helper text, below the area. It is tied to the input by aria-describedby and disappears when there is an error.',
      control: 'text'
    },
    error: {
      description: 'Error message. Marks the input as invalid (aria-invalid), paints the border of the area in the error color and is announced as an alert.',
      control: 'text'
    },
    required: {
      description: 'Marks the field as required for the browser and for assistive technologies (the native `required` attribute) and, when there is a `label`, draws a `*` after it in the error color. The mark is only visual and is hidden from screen readers, so the accessible name of the field does not change. A required field is valid in a form only when it has at least one file.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    disabled: {
      description: 'Disables the input and the buttons that remove files, ignores what is dragged over the area, leaves the field out of the form and marks the root with `aria-disabled`.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    name: {
      description: 'Name the form sends the files under. The native input carries the files of the value, also after one is removed and after files are dropped, so `FormData` has one entry for each file. See the InAForm story.',
      control: 'text'
    },
    form: {
      description: 'Id of the form that the input belongs to and that resets the field, for a field outside the form element.',
      control: 'text'
    },
    id: {
      description: 'Id of the input, which the label points to. The ids of the prompt, the error and the helper text are built from it. Without it, the field makes one.',
      control: 'text'
    },
    fullWidth: {
      description: 'Takes up the full available width. Without it, the area is at least as wide as `--enchase-file-upload-min-width` (one and a half times `--enchase-input-min-width`, 300px by default) and never wider than its container.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultFullWidth) } }
    },
    hideList: {
      description: 'Hides the list of the files, for an app that draws its own from `value` or `onValueChange`. The value, the form, the rules, the announcements and the refusals under the area work as before, and `itemState` is not called. See the HiddenList story.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultHideList) } }
    },
    itemState: {
      description:
        'Tells how the upload of each file is going, since the field sends nothing and the app does. It is called with each file of the value when the list renders, and the file is told apart by reference. It returns `{ status, progress?, message? }`, or nothing for a file that has no state, which is drawn as before. The `status` is `queued` (a text), `uploading` (a progress bar named after the file), `done` (a check and a text) or `error` (the `message` in the error color, or a generic text without it). The `progress` goes from 0 to 100, and the bar has no value while it is missing. The live region says when a file became done or failed, once for each change and in one message when several change together, and never the queue nor the progress. Not called with `hideList`. See the UploadingToABucket story.',
      control: false,
      table: { type: { summary: '(file: File) => FileUploadItemState | undefined' } }
    },
    onRetry: {
      description:
        'Called with the file when its Try again button is pressed. The button is drawn only in the item of a file whose state is `error`, and only when this is given, and it is disabled with the field. The focus goes at once to the button that removes the same file, since the Try again button leaves when the app starts the upload again. See the UploadingToABucket story.',
      control: false,
      table: { type: { summary: '(file: File) => void' } }
    },
    labels: {
      description: 'Texts of the field, to replace the ones of the language: `prompt` (the invitation in the area), `remove(name)` (the name of each remove button), `added(names)`, `removed(name)` (announcements), and `rejectedType(name)`, `rejectedSize(name, limit)` and `rejectedCount(name, limit)` (why a file was refused, with the limit already written for the size, also written under the area), `queued`, `done` and `failedShort` (the texts of the state of an item), `uploading(name)` (the name of the progress bar), `uploaded(names)` and `failed(name, message)` (announcements) and `retry(name)` and `retryShort` (the name and the text of the Try again button). English is built into the component, and another language comes from the `experimental.fileUpload` section of the `locale` of the provider (`ptBR` fills it, and a `locale` of your own can write it in part); without it, English applies unless you give them. See the CustomLabels story.',
      control: false,
      table: { type: { summary: 'Partial<FileUploadLabels>' } }
    },
    wrapperClassName: {
      description: 'Class of the root (data-slot="file-upload").',
      control: 'text'
    },
    wrapperStyle: {
      description: 'Style of the root (data-slot="file-upload").',
      control: false
    },
    ref: {
      description: 'Ref of the native input (data-slot="file-upload-input").',
      control: false,
      table: { type: { summary: 'Ref<HTMLInputElement>' } }
    }
  }
} satisfies Meta<typeof FileUpload>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {
  args: { helperText: 'Drag a file in or click the area' }
}

export const Multiple: Story = {
  args: { label: 'Documents', multiple: true, helperText: 'Add as many files as you need' },
  parameters: {
    docs: { description: { story: 'With `multiple`, every choice or drop adds to the list, and a file that is already there is skipped. Each item has its own button to remove it.' } }
  }
}

export const WithDefaultValue: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: '`defaultValue` starts the field with files. A long name breaks into lines inside its item instead of overflowing it.' } }
  },
  render: (args) => <FileUpload {...args} multiple defaultValue={[...sampleFiles(), longNamedFile()]} />
}

export const Controlled: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `value` and `onValueChange` the app holds the files: the field shows whatever the app passes, and a choice only changes it when the app says so.' } }
  },
  render: () => <ControlledDemo />
}

export const AcceptAndMaxSize: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'Images and PDF files only, up to 2 MB each and at most 3 files. A file that breaks a rule is not added, the reason is written under the area and said by the live region, and `onReject` receives it with the reason. Drop a text file, or an image larger than 2 MB, to see it. The rules apply to the dialog of the system and to the files that are dropped.'
      }
    }
  },
  render: () => <RulesDemo />
}

export const InAForm: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `name`, the form sends the files of the list, with their contents, also after one is removed. `required` asks for at least one file, and resetting the form puts the default files back.' } }
  },
  render: () => <FormDemo />
}

export const HiddenList: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: '`hideList` leaves the list out, for an app that draws its own from the value. Here the app keeps the files in its state and lists them with its own buttons.' } }
  },
  render: () => <HiddenListDemo />
}

export const UploadingToABucket: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The app uploads one file at a time and tells the field how each one is going with `itemState`; the timers here only simulate it, and nothing is sent. The first file is uploading, the others wait in the queue, and one of them fails halfway: the queue stops there until Try again is pressed, and `onRetry` starts that upload again, this time to the end. `value` is the queue, what is not finished, and the files that are done stay in it only to show the check: the button moves them to the bucket, which takes them out of `value`. `maxFiles` is then the room that is left, the limit of 5 minus the files already in the bucket, so the field refuses what does not fit, and a file that is already in the queue is skipped because the field sees it. With `value={[]}` it would see neither. The refusals are written under the area.'
      }
    }
  },
  render: () => <UploadsDemo />
}

export const WithHelperText: Story = {
  args: { helperText: 'PDF or images, up to 2 MB' }
}

export const WithError: Story = {
  args: { error: 'Choose at least one file', required: true }
}

export const Required: Story = {
  args: { required: true, helperText: 'The form is only valid with a file' }
}

export const Disabled: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'The input and the remove buttons are disabled, nothing can be dropped on the area, and the files of the list stay visible.' } }
  },
  render: (args) => <FileUpload {...args} disabled multiple defaultValue={sampleFiles()} />
}

export const WithoutLabel: Story = {
  args: { label: undefined },
  parameters: {
    docs: { description: { story: 'Without a `label`, the prompt of the area names the input for assistive technologies.' } }
  }
}

export const NarrowWidth: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'The area and the list fit a container of 320px with no horizontal scroll, and one that is narrower than the minimum width shrinks with it instead of overflowing. Names that are long and have no break are broken.' } }
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem', inlineSize: '20rem', maxInlineSize: '100%' }}>
      <FileUpload {...args} multiple fullWidth defaultValue={[longNamedFile(), sampleFile('a-name-without-any-break-at-all-in-it-so-it-must-be-broken.txt', 1200, 'text/plain')]} />
      <div style={{ inlineSize: '12.5rem' }}>
        <FileUpload {...args} label="Even narrower" fullWidth defaultValue={sampleFiles().slice(0, 1)} />
      </div>
    </div>
  )
}

export const Languages: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'The language of the `UIProvider` decides the texts of the field, how the sizes are written and the direction: with `dir: "rtl"` the field mirrors.' } }
  },
  render: () => <LanguagesDemo />
}

export const CustomLabels: Story = {
  args: { label: 'Archivos', multiple: true },
  parameters: {
    docs: { description: { story: 'The `labels` prop replaces the texts of the field for a language that does not come with the component: the prompt, the name of the remove buttons and the announcements.' } }
  },
  render: (args) => <FileUpload {...args} labels={spanishLabels} defaultValue={sampleFiles().slice(0, 1)} />
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The area takes `--enchase-file-upload-dropzone-radius`, `-min-height`, `-padding-block`, `-padding-inline`, `-gap`, `-border-color`, `-background` and their `-hover`, `-dragging`, `-error` and `-disabled` variants; the prompt and the icon take `--enchase-file-upload-prompt-*` and `--enchase-file-upload-icon-*`; each item takes `--enchase-file-upload-item-*`, with `-name-*`, `-size-*`, `-remove-*`, `-state-*` and `-retry-*` for its parts; the refusals under the area read the `--enchase-file-upload-error-*` hooks and the `--enchase-input-error-*` ones. Where a hook is not set, the field follows the hooks of the `Input` and the tokens of the theme, so it keeps the look of the other fields in every style.'
      }
    }
  },
  render: () => <HooksDemo />
}
