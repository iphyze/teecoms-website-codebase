import path from 'node:path'
// These generated previews are release evidence; preserve their exact bytes.
export const isSpecimenImage = filePath => filePath.split(path.sep).join('/').includes('/docs/samples/')
