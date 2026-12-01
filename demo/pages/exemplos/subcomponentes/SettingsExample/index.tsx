import { Alert, Avatar, Button, Card, CheckboxGroup, ConfirmModal, Input, RadioGroup, Select, Switch, Tabs, Textarea, useToast } from 'enchase'
import { Tree } from 'enchase/experimental/tree'
import { useEffect, useRef, useState } from 'react'

import { alerts, channels, countGranted, frequencies, grantedAtFirst, languages, openAtFirst, permissions } from './defaultData.ts'
import styles from './styles.module.css'

import type { FormEvent } from 'react'

const SettingsExample = () => {
  const toast = useToast()
  const timer = useRef<number | undefined>(undefined)
  const [name, setName] = useState('Marina Lopes')
  const [problem, setProblem] = useState<string | undefined>(undefined)
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [granted, setGranted] = useState(grantedAtFirst)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const missing = name.trim() === '' ? 'Informe como o time deve chamar você.' : undefined

    setProblem(missing)

    if (missing) return

    setSaving(true)
    timer.current = window.setTimeout(() => {
      setSaving(false)
      toast.success('Perfil salvo. Este exemplo não envia nada.')
    }, 1000)
  }

  const profile = (
    <form className={styles.form} noValidate onSubmit={save}>
      <div className={styles.person}>
        <Avatar name={name || 'Sem nome'} size="lg" />
        <div className={styles.photo}>
          <Button type="button" variant="outline" size="sm" onClick={() => toast.info('Aqui abriria a escolha da foto.')}>
            Trocar foto
          </Button>
          <span className={styles.hint}>PNG ou JPG, até 2 MB.</span>
        </div>
      </div>

      <div className={styles.fields}>
        <Input name="name" label="Nome" autoComplete="name" required fullWidth value={name} onChange={({ target }) => setName(target.value)} error={problem} />
        <Input name="email" type="email" label="E-mail" autoComplete="email" fullWidth defaultValue="marina@atlas.app" helperText="Usado para entrar e para os avisos." />
        <Select name="language" label="Idioma" options={languages} defaultValue="pt-BR" fullWidth />
        <Input name="role" label="Cargo" fullWidth defaultValue="Líder de operações" />
      </div>

      <Textarea name="bio" label="Sobre você" rows={3} fullWidth defaultValue="Cuido da operação e do atendimento." helperText="Aparece no seu perfil para o time." />

      <div className={styles.actions}>
        <Button type="submit" loading={saving} loadingText="Salvando…">
          Salvar perfil
        </Button>
      </div>
    </form>
  )

  const notifications = (
    <div className={styles.form}>
      <div className={styles.switches}>
        {alerts.map(({ name: field, label, helperText, on }) => (
          <Switch key={field} name={field} label={label} helperText={helperText} defaultChecked={on} />
        ))}
      </div>

      <div className={styles.fields}>
        <RadioGroup name="frequency" label="Com que frequência" options={frequencies} defaultValue="daily" />
        <CheckboxGroup name="channels" label="Por onde avisar" options={channels} defaultValue={['email']} />
      </div>
    </div>
  )

  const access = (
    <div className={styles.form}>
      <p className={styles.hint}>O que o perfil Atendimento pode fazer. Marcar um grupo marca tudo o que está dentro dele.</p>

      <Tree ariaLabel="Permissões do perfil Atendimento" items={permissions} selectionMode="multiple" cascade defaultExpandedValues={openAtFirst} selectedValues={granted} onSelectedValuesChange={setGranted} />

      <p className={styles.hint} role="status">
        {countGranted(granted) === 1 ? '1 permissão concedida' : `${countGranted(granted)} permissões concedidas`}
      </p>
    </div>
  )

  const security = (
    <div className={styles.form}>
      <div className={styles.fields}>
        <Input name="current" type="password" label="Senha atual" autoComplete="current-password" passwordToggle fullWidth />
        <Input name="next" type="password" label="Senha nova" autoComplete="new-password" passwordToggle fullWidth helperText="Pelo menos 8 caracteres." />
      </div>

      <Alert variant="warning" title="Excluir a conta é definitivo">
        Os pedidos, os clientes e o histórico do time são apagados e não voltam.
      </Alert>

      <div className={styles.actions}>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Excluir conta
        </Button>
      </div>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h2 className={styles.title}>Configurações</h2>
        <p className={styles.lead}>Seu perfil, seus avisos, as permissões do time e a segurança da conta.</p>
      </div>

      <Card>
        <Tabs
          ariaLabel="Seções das configurações"
          items={[
            { value: 'perfil', label: 'Perfil', content: profile },
            { value: 'avisos', label: 'Avisos', content: notifications },
            { value: 'permissoes', label: 'Permissões', content: access },
            { value: 'seguranca', label: 'Segurança', content: security }
          ]}
        />
      </Card>

      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false)
          toast.warning('Conta de demonstração: nada foi excluído.')
        }}
        title="Excluir a conta?"
        message="Essa ação não pode ser desfeita."
        confirmText="Excluir conta"
        cancelText="Manter conta"
        confirmVariant="danger"
      />
    </div>
  )
}

export default SettingsExample
