import { getDocumentation } from '@/lib/docs'
import { docsMetadata } from '@/lib/docs/metadata'
import DocsLayout from '@/components/docs/DocsLayout'

const document = getDocumentation('project-review')
export const metadata = docsMetadata(document, '/developers/project-review/')

export default function ProjectReviewPage() {
  return <DocsLayout document={document} breadcrumbs={[{ label: 'Developers', href: '/developers/' }]} />
}
