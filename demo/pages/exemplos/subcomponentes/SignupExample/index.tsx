import { Alert, Button, Card, Input, Select, useToast } from 'enchase'
import { FileUpload } from 'enchase/experimental/file-upload'
import { Stepper } from 'enchase/experimental/stepper'
import { useState } from 'react'

import { acceptedFiles, maxFileSize, sizes, steps } from './defaultData.ts'
import styles from './styles.module.css'

import type { FormEvent } from 'react'

type Problems = { company?: string; email?: string; files?: string }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const SignupExample = () => {
  const toast = useToast()
  const [step, setStep] = useState('empresa')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [size, setSize] = useState('1-10')
  const [files, setFiles] = useState<File[]>([])
  const [problems, setProblems] = useState<Problems>({})

  const position = steps.findIndex(({ value }) => value === step)
  const last = position === steps.length - 1

  const check = (): Problems => {
    if (step === 'empresa') {
      return {
        ...(company.trim() ? {} : { company: 'Informe o nome da empresa.' }),
        ...(emailPattern.test(email) ? {} : { email: 'Informe um e-mail válido, como voce@empresa.com.' })
      }
    }

    if (step === 'documentos') return files.length > 0 ? {} : { files: 'Envie pelo menos um documento.' }

    return {}
  }

  const advance = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const found = check()

    setProblems(found)

    if (Object.keys(found).length > 0) return

    if (last) {
      toast.success('Cadastro concluído. Este exemplo não envia nada.')

      return
    }

    setStep(steps[position + 1]?.value ?? step)
  }

  const goBack = () => {
    setProblems({})
    setStep(steps[position - 1]?.value ?? step)
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h2 className={styles.title}>Criar conta da empresa</h2>
        <p className={styles.lead}>Três etapas. Você pode voltar a uma etapa já feita clicando nela.</p>
      </div>

      <Stepper
        ariaLabel="Etapas do cadastro"
        steps={steps}
        value={step}
        onValueChange={(value) => {
          setProblems({})
          setStep(value)
        }}
      />

      <Card>
        <form className={styles.form} noValidate onSubmit={advance}>
          {step === 'empresa' && (
            <div className={styles.fields}>
              <Input name="company" label="Nome da empresa" autoComplete="organization" required fullWidth value={company} onChange={({ target }) => setCompany(target.value)} error={problems.company} />
              <Input name="email" type="email" label="E-mail de contato" autoComplete="email" required fullWidth value={email} onChange={({ target }) => setEmail(target.value)} error={problems.email} />
              <Select name="size" label="Tamanho do time" options={sizes} fullWidth value={size} onChange={({ target }) => setSize(target.value)} />
            </div>
          )}

          {step === 'documentos' && (
            <FileUpload
              name="documents"
              label="Documentos da empresa"
              helperText="PDF ou imagem, até 2 MB cada."
              accept={acceptedFiles}
              maxSize={maxFileSize}
              maxFiles={4}
              multiple
              required
              fullWidth
              value={files}
              onValueChange={setFiles}
              onReject={(rejections) => toast.warning(rejections.length === 1 ? '1 arquivo não entrou: confira o tipo e o tamanho.' : `${rejections.length} arquivos não entraram: confira o tipo e o tamanho.`)}
              error={problems.files}
            />
          )}

          {step === 'revisao' && (
            <div className={styles.review}>
              <dl className={styles.summary}>
                <div>
                  <dt>Empresa</dt>
                  <dd>{company}</dd>
                </div>
                <div>
                  <dt>E-mail de contato</dt>
                  <dd>{email}</dd>
                </div>
                <div>
                  <dt>Tamanho do time</dt>
                  <dd>{sizes.find(({ value }) => value === size)?.label}</dd>
                </div>
                <div>
                  <dt>Documentos</dt>
                  <dd>{files.map(({ name }) => name).join(', ')}</dd>
                </div>
              </dl>

              <Alert variant="info" title="Quase lá">
                Ao concluir, a conta fica pronta para o primeiro acesso.
              </Alert>
            </div>
          )}

          <div className={styles.actions}>
            <Button type="button" variant="ghost" disabled={position === 0} onClick={goBack}>
              Voltar
            </Button>
            <Button type="submit">{last ? 'Concluir cadastro' : 'Continuar'}</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

export default SignupExample
