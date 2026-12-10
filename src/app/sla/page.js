import { getDocumentation } from '@/lib/docs'
import { docsMetadata } from '@/lib/docs/metadata'
import DocsLayout from '@/components/docs/DocsLayout'

const document = getDocumentation('sla')

export const metadata = docsMetadata(document, '/sla/')

/** Statically exported page. The Markdown status drives its draft/approved state. */
export default function ServiceLevelAgreementPage() {
  return (
    <DocsLayout
      document={document}
      breadcrumbs={[{ label: 'Developers', href: '/developers/' }]}
    >
      <aside role="note">
        <h2>Current assurance status (8 December 2026)</h2>
        <p>The approved SLA and its PDF remain unchanged. The VAPT status in section 9 reflects the approval-date baseline; the assessment has since been received and code-side remediation deployed. Infrastructure remediation and independent retest remain outstanding. See the <a href="/developers/security/">current security overview</a> and <a href="/developers/project-review/">project review</a>. This status note does not amend the approved service terms.</p>
      </aside>
    </DocsLayout>
  )
}
