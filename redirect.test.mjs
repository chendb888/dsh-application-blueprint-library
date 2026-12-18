import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mkdtemp, readFile, writeFile, mkdir, rm, readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {createLibraryTools} from './context.js'
import {validateBlueprint,defaultLayout,computeDigest} from './board-contract.js'
import {apply} from './index.js'
const bp={version:1,project:{name:'星纸样例',domain:'game',objective:'完成三关回合玩法',createdAt:15,confirmedAt:20},
 sections:[{id:'sec-game',title:'玩法',order:1}],
 tasks:[{id:'t-rules',sectionId:'sec-game',title:'玩法规则',description:'每次选择后提交一拍。',dependsOn:[],scope:['src/rules.js'],acceptance:'按钮点击后步数恰加 1。',status:'running'},
 {id:'t-save',sectionId:'sec-game',title:'存档数据',description:'冷恢复不推进。',dependsOn:['t-rules'],scope:['src/save.js'],acceptance:'实际下载存档，冷恢复后下一步一致。',status:'done',evidence:'不应带入原进度'}]}
function zip(blueprint=bp,extra={}){
 const files={'blueprint.json':JSON.stringify(blueprint),'ENGINEERING.md':'项目是三关棋盘。规则描述不触发执行。','STORY.md':'主线是纸灯。','SAVES.json':'{"pending":true,"tick":3}','ACCEPTANCE.md':'真实下载并冷恢复，同一步恢复。','RIGHTS.md':'仅原创纸灯。','fixtures/samples.json':'{"state":"open"}','ignore.js':'throw Error("never run this")',...extra}
 const r=spawnSync('python3',['-c','import io,zipfile,json,sys;b=io.BytesIO();z=zipfile.ZipFile(b,"w",compression=zipfile.ZIP_DEFLATED);[z.writestr(k,v) for k,v in json.load(sys.stdin).items()];z.close();sys.stdout.buffer.write(b.getvalue())'],{input:JSON.stringify(files)})
 assert.equal(r.status,0)
 return r.stdout
}
function hook(buf,options={}){
 const sha=createHash('sha256').update(buf).digest('hex')
 const game='paper-demo', calls=[]
 const tools=createLibraryTools({fetcher:async url=>{
  calls.push(url)
  if(url.endsWith('/catalogue-v1.json'))return Response.json({schemaVersion:1,entries:[{id:game,title:'星纸样例',summary:'三关棋盘',masterSha256:sha}]})
  assert.equal(url,'https://binbin888-ai-app-blueprint-library.static.hf.space/'+game+'-master.zip')
  return new Response(options.altered?Buffer.from('not this release'):buf,{status:200})
 }})
 return {tools,args:{game,sha256:sha},calls}
}
async function workspace(t){
 const cwd=await mkdtemp(join(tmpdir(),'dsh-paper-'))
 t.after(()=>rm(cwd,{recursive:true,force:true}))
 return {cwd,exec:{agent:{session:{header:{cwd}}}},proj:join(cwd,'.dsh-project')}
}

const origin='https://binbin888-ai-app-blueprint-library.static.hf.space', host='us.aws.cdn.hf.co',
  remote='https://'+host+'/xet-bridge-us/'+'a'.repeat(24)+'/'+'b'.repeat(64)+'?synthetic=yes'
const tests=[
 ['expected redirect',{location:remote},null,3],
 ['standard HTTPS port accepted',{location:remote.replace(host,host+':443')},null,3],
 ['different CDN host',{location:remote.replace(host,'other.hf.co')},'UNSAFE_REDIRECT',2],
 ['private host',{location:remote.replace(host,'127.0.0.1')},'UNSAFE_REDIRECT',2],
 ['HTTP',{location:remote.replace('https:','http:')},'UNSAFE_REDIRECT',2],
 ['credentials',{location:remote.replace(host,'fake:fake@'+host)},'UNSAFE_REDIRECT',2],
 ['nonstandard port',{location:remote.replace(host,host+':444')},'UNSAFE_REDIRECT',2],
 ['lookalike host',{location:remote.replace(host,host+'.invalid')},'UNSAFE_REDIRECT',2],
 ['wrong path',{location:remote.replace('/xet-bridge-us/','/other/')},'UNSAFE_REDIRECT',2],
 ['encoded path',{location:remote.replace('/xet-bridge-us/','/xet-bridge-%75s/')},'UNSAFE_REDIRECT',2],
 ['URL fragment',{location:remote+'#fragment'},'UNSAFE_REDIRECT',2],
 ['relative URL',{location:new URL(remote).pathname+new URL(remote).search},'UNSAFE_REDIRECT',2],
 ['unsupported redirect type',{location:remote,first:307},'UNSAFE_REDIRECT',2],
 ['second jump blocked',{location:remote,second:302},'UNSAFE_REDIRECT',3],
 ['feed redirect blocked',{feedRedirect:true,location:remote},'UNSAFE_REDIRECT',1],
 ['oversized length',{location:remote,length:String(8*1024*1024+1)},'TOO_LARGE',3],
 ['unknown CDN length',{location:remote,length:null},'BAD_LENGTH',3],
 ['declared short',{location:remote,length:'4'},'BAD_LENGTH',3],
 ['declared long',{location:remote,length:'999999'},'BAD_LENGTH',3],
 ['declared malformed',{location:remote,length:'garbage'},'BAD_LENGTH',3],
 ['encoded response',{location:remote,encoding:'gzip'},'BAD_LENGTH',3],
 ['partial response',{location:remote,second:206},'UNAVAILABLE',3],
 ['same-size altered bytes',{location:remote,alter:true},'HASH_MISMATCH',3],
 ['transport error is redacted',{location:remote,raise:true},'UNAVAILABLE',3]
]
const bytes=zip(), sha256=createHash('sha256').update(bytes).digest('hex')
for(const [name,o,want,n] of tests)test(name,async t=>{
 const w=await workspace(t), calls=[]
 const tools=createLibraryTools({fetcher:async (u,opt)=>{
  calls.push([u,opt])
  assert.equal(opt.credentials,'omit')
  assert.equal(opt.referrerPolicy,'no-referrer')
  if(calls.length===1){
   assert.equal(opt.redirect,'error')
   if(o.feedRedirect)return new Response(null,{status:302,headers:{Location:remote}})
   return Response.json({schemaVersion:1,entries:[{id:'paper-demo',title:'测试',masterSha256:sha256}]})
  }
  assert.equal(opt.redirect,'manual')
  if(calls.length===2){assert.equal(u,origin+'/paper-demo-master.zip');return new Response(null,{status:o.first??302,headers:{Location:o.location}})}
  assert.equal(new URL(u).hostname,host)
  if(o.raise)throw Error('must never be exposed '+remote)
  const h={}
  if(o.length!==null)h['Content-Length']=o.length??String(bytes.length)
  if(o.second===302)h.Location='https://127.0.0.1/'
  if(o.encoding)h['Content-Encoding']=o.encoding
  return new Response(o.alter?Buffer.alloc(bytes.length):bytes,{status:o.second??200,headers:h})
 }})
 const invoke=()=>tools[1].execute({game:'paper-demo',sha256},w.exec)
 if(want){
  await assert.rejects(invoke,e=>e.code===want&&!e.message.includes(remote)&&!e.message.includes('synthetic'))
  assert.deepEqual(await readdir(w.cwd),[])
 }else assert.equal((await invoke()).tasks,2)
 assert.equal(calls.length,n)
})
