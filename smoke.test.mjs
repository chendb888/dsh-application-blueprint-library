import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import vm from 'node:vm'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
const pkg=JSON.parse(read('package.json'))
const client=read('client.js')
const zip=(path)=>{const r=spawnSync('python3',['-c','import sys,zipfile; sys.stdout.buffer.write(zipfile.ZipFile(\"catalog-snapshot.zip\").read(sys.argv[1]))',path],{maxBuffer:5*1024*1024}); assert.equal(r.status,0);return r.stdout};
const catalog=JSON.parse(zip('catalog.json'))
test('existing plugin and DSH slot identities are retained',()=>{
  let registration
  vm.runInNewContext(client,{URLSearchParams,location:{search:''},window:{__ModuleLoader__:{load:def=>{registration=def}}}})
  assert.equal(registration.id,'dsh-application-blueprint-library')
  const plugin=registration.factory(()=>({}))
  let slot
  assert.equal(plugin.inject[0],'slots')
  plugin.apply({slots:{inject(name,register){assert.equal(name,'conversation.view');register()},register(spec){slot=spec}}})
  assert.equal(slot.id,'application-blueprint-library')
  assert.equal(slot.label(),'图纸库')
  assert.match(read('cordis.patch.yml'),/name: dsh-application-blueprint-library/)
  assert.equal(pkg.name,'dsh-application-blueprint-library')
})
test('offline catalog, covers and published counts match',()=>{
  const pack=JSON.parse(client.match(/const PACK=(\{[^\n]+\})\n/)[1])
  const homepage=Buffer.from(pack.home,'base64').toString()
  assert.equal(homepage,zip('index.html').toString())
  const ids=[...homepage.matchAll(/data-master-id="([^"]+)"/g)].map(m=>m[1])
  assert.deepEqual(ids.sort(),catalog.items.map(x=>x.id).sort())
  assert.equal(ids.length,catalog.verifiedMasterCount)
  for(const [id,cover] of Object.entries(pack.covers)){
    const actual=Buffer.from(cover.data.split(',')[1],'base64')
    const raw=zip('covers/'+cover.name)
    assert.equal(createHash('sha256').update(actual).digest('hex'),createHash('sha256').update(raw).digest('hex'),id)
  }
})
test('registry tarball has explicit allowlist',()=>{
  assert.deepEqual(pkg.files,['index.js', 'client.js', 'icon.svg', 'cordis.patch.yml', 'README.md', 'GFDL-1.2.txt', 'GPL-2.txt', 'GPL-3.txt', 'MIT-2048.txt', 'original-cover-credits.json', 'context.js', 'board-contract.js'])
  assert.equal(pkg.publishConfig.access,'public')
})

// The real DSH loader resolves client graph rows by the manifest package name.
import {readFileSync as packageRead} from 'node:fs'
import {strict as packageAssert} from 'node:assert'
import {test as packageTest} from 'node:test'
packageTest('client registers exactly its npm package name with the host',()=>{
 const m = JSON.parse(packageRead(new URL('./package.json',import.meta.url),'utf8'))
 const c = packageRead(new URL('./client.js',import.meta.url),'utf8')
 packageAssert.equal(c.match(/\bid:\s*['"]([^'"]+)['"]/)[1],m.name)
 packageAssert.ok(c.includes('插件 '+m.version))
})

test('release snapshot validates complete formal, display, rating and engine revisions and old cache cannot regress',()=>{
  const p=JSON.parse(client.match(/const PACK=(\{[^\n]+\})\n/)[1])
  const source=read('client-template.js')
  let cache=null
  const parser=vm.runInNewContext(source.slice(source.indexOf('    const idOK'),source.indexOf('    async function limitedText'))+'\n;({parseBase,parseDisplay,parseQuality,seed})',{JSON_LIMIT:1024*1024,PACK:p,CACHE:'test',localStorage:{getItem:()=>cache}})
  const b=parser.parseBase(p.base),d=parser.parseDisplay(p.display,b),q=parser.parseQuality(p.quality,b)
  const engines=JSON.parse(zip('catalogue-v1-engines.json'))
  assert.equal(b.rows.size,77);assert.equal(d.total,77);assert.equal(q.size,77)
  assert.equal(engines.revision,b.base.revision);assert.deepEqual(Object.keys(engines.entries).sort(),[...b.rows.keys()].sort())
  const stale=JSON.parse(p.display);stale.revision='a'.repeat(64)
  assert.throws(()=>parser.parseDisplay(JSON.stringify(stale),b),/revision mismatch/)
  const partial=JSON.parse(p.display);partial.entries.pop()
  assert.throws(()=>parser.parseDisplay(JSON.stringify(partial),b))
  const bad=JSON.parse(p.quality);bad.entries[Object.keys(bad.entries)[0]].total='4.000'
  assert.throws(()=>parser.parseQuality(JSON.stringify(bad),b),/strict gate/)
  cache=JSON.stringify({checked:1,format:'display-v1',raw:JSON.stringify(stale),baseRaw:p.base,qualityRaw:p.quality})
  assert.equal(parser.seed().total,77);assert.equal(parser.seed().quality.size,77);assert.equal(parser.seed().mode,'stock')
})
