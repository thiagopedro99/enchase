import { Card, Container, Link, Table } from 'enchase'
import { useMemo } from 'react'

import { fieldsWithError, formsGuideUrl } from './defaultData.ts'
import { useFormulariosTexts } from './useFormulariosTexts.ts'
import PageHeader from '../../components/PageHeader/index.tsx'
import SitePage from '../../components/SitePage/index.tsx'
import Anatomy from './subcomponentes/Anatomy/index.tsx'
import Lesson from './subcomponentes/Lesson/index.tsx'
import styles from './styles.module.css'

import type { WiringRow } from './types.ts'
import type { TableColumn } from 'enchase'

const Formularios = () => {
  const { title, header, wiring, field, plain, server, library } = useFormulariosTexts()

  const columns = useMemo<TableColumn<WiringRow>[]>(
    () => [
      { key: 'field', header: wiring.columns.field, rowHeader: true, cell: ({ field: name }) => <code>{name}</code> },
      { key: 'empty', header: wiring.columns.empty, cell: ({ empty }) => <code>{empty}</code> },
      { key: 'wiring', header: wiring.columns.wiring }
    ],
    [wiring]
  )

  return (
    <SitePage title={title}>
      <section aria-labelledby="formularios-title">
        <PageHeader id="formularios-title" eyebrow={header.eyebrow} title={header.title} lead={header.lead} />

        <Container maxWidth="xl" className={styles.body}>
          <Lesson id="formularios-campo" title={field.title} demoLabel={field.demoLabel} demo={<Anatomy />} files={field.files}>
            {field.body(fieldsWithError)}
          </Lesson>

          <Lesson id="formularios-envio" title={plain.title} demoLabel={plain.demoLabel} demo={<plain.Form />} files={plain.files}>
            {plain.body}
          </Lesson>

          <Lesson id="formularios-servidor" title={server.title} demoLabel={server.demoLabel} demo={<server.Form />} files={server.files}>
            {server.body}
          </Lesson>

          <Lesson id="formularios-biblioteca" title={library.title} demoLabel={library.demoLabel} demo={<library.Form />} files={library.files}>
            {library.body}

            <Card variant="outlined" padding="0" className={styles.wiring}>
              <Table caption={wiring.caption} columns={columns} rows={wiring.rows} getRowKey={({ field: name }) => name} size="sm" />
            </Card>

            {library.closing(
              <Link href={formsGuideUrl} native>
                {library.guideLink}
              </Link>
            )}
          </Lesson>
        </Container>
      </section>
    </SitePage>
  )
}

export default Formularios
