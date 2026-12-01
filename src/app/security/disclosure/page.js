import { getDocumentation } from '@/lib/docs'
import { docsMetadata } from '@/lib/docs/metadata'
import DocsLayout from '@/components/docs/DocsLayout'

// VAPT-15: public vulnerability disclosure, using the existing docs pipeline.
const document = getDocumentation('disclosure')
export const metadata = docsMetadata(document, '/security/disclosure/')

export default function DisclosurePage() {
  return <DocsLayout document={document} breadcrumbs={[{ label: 'Security', href: '/developers/security/' }]} />
}
