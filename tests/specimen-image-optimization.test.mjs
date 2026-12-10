import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { isSpecimenImage } from '../scripts/image-optimization-policy.mjs'

test('specimen previews and compatibility aliases are excluded from compression', async () => {
  const dir = path.resolve('public','docs','samples')
  for (const name of ['digitalinvoice-b2b-tax-invoice-specimen-v1.2.png','digitalinvoice-b2b-tax-invoice-current-v1.0.png','nested/preview.png']) {
    assert.equal(isSpecimenImage(path.join(dir,name)),true)
  }
  assert.equal(isSpecimenImage(path.resolve('public','images','sample.png')),false)
  assert.equal(isSpecimenImage(path.resolve('public','docs','samples-other','preview.png')),false)
  const build=await readFile(new URL('../scripts/build.mjs',import.meta.url),'utf8')
  assert.match(build,/const images = files\.filter\(\(filePath\) =>[\s\S]*?&& !isSpecimenImage\(filePath\),/)
})
