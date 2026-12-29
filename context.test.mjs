import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mkdtemp, readFile, writeFile, mkdir, rm, readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {createLibraryTools} from './context.js'
import {validateBlueprint,defaultLayout,computeDigest} from './board-contract.js'
import {apply} from './index.js'
const bp={version:1,project:{name:'星纸样例',domain:'game',objective:'完成三关回合玩法',createdAt:15,confirmedAt:20},
 sections:[{id:'sec-game',title:'玩法',order:1}],
 tasks:[{id:'t-rules',sectionId:'sec-game',title:'玩法规则',description:'每次选择后提交一拍。',dependsOn:[],scope:['src/rules.js'],acceptance:'按钮点击后步数恰加 1。',status:'running'},
 {id:'t-save',sectionId:'sec-game',title:'存档数据',description:'冷恢复不推进。',dependsOn:['t-rules'],scope:['src/save.js'],acceptance:'实际下载存档，冷恢复后下一步一致。',status:'done',evidence:'不应带入原进度'}]}
function zip(blueprint=bp,extra={}){
 const files={'blueprint.json':JSON.stringify(blueprint),'ENGINEERING.md':'项目是三关棋盘。规则描述不触发执行。','STORY.md':'主线是纸灯。','SAVES.json':'{"pending":true,"tick":3}','ACCEPTANCE.md':'真实下载并冷恢复，同一步恢复。','RIGHTS.md':'仅原创纸灯。','fixtures/samples.json':'{"state":"open"}','ignore.js':'throw Error("never run this")',...extra}
 const r=spawnSync(process.platform==='win32'?'python':'python3',['-c','import io,zipfile,json,sys;b=io.BytesIO();z=zipfile.ZipFile(b,"w",compression=zipfile.ZIP_DEFLATED);[z.writestr(k,v) for k,v in json.load(sys.stdin).items()];z.close();sys.stdout.buffer.write(b.getvalue())'],{input:JSON.stringify(files)})
 assert.equal(r.status,0,String(r.stderr||r.error))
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
 const root=join(fileURLToPath(new URL('../.tmp/',import.meta.url)))
 await mkdir(root,{recursive:true})
 const cwd=await mkdtemp(join(root,'blueprint-library-test-'))
 t.after(()=>rm(cwd,{recursive:true,force:true}))
 return {cwd,exec:{agent:{session:{header:{cwd}}}},proj:join(cwd,'.dsh-project')}
}
test('host retains plugin identity and registers three safe tools',async()=>{
 const names=[]; let injected=null, provider=null
 apply({tools:{register:d=>names.push(d.name)}, inject:(deps,cb)=>{injected=deps;cb({skills:{registerProvider:factory=>{provider=factory({signal:new AbortController().signal,invalidate(){}});return ()=>{}}},get:()=>undefined})}})
 assert.deepEqual(names,['blueprint_library_prepare','blueprint_library_import','blueprint_library_context'])
 assert.deepEqual(injected,['skills'])
 assert.equal((await provider.list()).length,83)
})
test('preflight selects revision; does not create project files',async t=>{
 const w=await workspace(t);const {tools,args}=hook(zip())
 const result=await tools[0].execute(args,w.exec)
 assert.equal(result.tasks,2)
 assert.equal(result.writes,false)
 assert.deepEqual(await readdir(w.cwd),[])
 await assert.rejects(()=>tools[0].execute({...args,sha256:'e'.repeat(64)}),{code:'CHANGED'})
})
test('import preserves graph, strips stale progress, yields DSH-readable task explanation',async t=>{
 const w=await workspace(t);const {tools,args}=hook(zip())
 const answer=await tools[1].execute(args,w.exec)
 assert.equal(answer.pendingConfirmation,true)
 const board=JSON.parse(await readFile(join(w.proj,'blueprint.json'),'utf8'))
 assert.equal(board.project.confirmedAt,null)
 assert.equal(validateBlueprint(board).ok,true)
 assert.equal(board.digest,computeDigest(board))
 assert.deepEqual(board.layout,defaultLayout(bp))
 assert.deepEqual(board.tasks.map(x=>[x.status,x.evidence]),[['pending',null],['pending',null]])
 const view=await tools[2].execute({task_id:'t-save'},w.exec)
 assert.deepEqual(view.task.writeScope,['src/save.js'])
 assert.deepEqual(view.task.dependencies,[{id:'t-rules',title:'玩法规则'}])
 assert.equal(view.documents[0].original,'SAVES.json')
 assert.match(view.documents[0].excerpt,/pending/)
 assert.ok(await readFile(join(w.cwd,answer.entry),'utf8'))
 assert.ok(!view.references.some(d=>d.original==='ignore.js'))
 await assert.rejects(()=>tools[2].execute({task_id:'fake'},w.exec),{code:'NO_TASK'})
 await assert.rejects(()=>tools[2].execute({use_focused_task:true},w.exec),{code:'NO_FOCUS'})
 const f=join(w.proj,'focus.json')
 await writeFile(f,JSON.stringify({at:Date.now(),node:{kind:'task',id:'t-save',path:'../not-trusted'}}))
 assert.equal((await tools[2].execute({use_focused_task:true},w.exec)).task.id,'t-save')
 await assert.rejects(()=>tools[2].execute({task_id:'t-rules',use_focused_task:true},w.exec),{code:'WRONG_TASK'})
 await writeFile(f,JSON.stringify({at:Date.now()-31*60000,node:{kind:'task',id:'t-save'}}))
 await assert.rejects(()=>tools[2].execute({use_focused_task:true},w.exec),{code:'NO_FOCUS'})
})
test('existing unconfirmed board, existing progress and cross-project pointer are never overwritten',async t=>{
 const w=await workspace(t);const {tools,args,calls}=hook(zip());await mkdir(w.proj)
 const p=join(w.proj,'blueprint.json');await writeFile(p,'draft bytes')
 await assert.rejects(()=>tools[1].execute(args,w.exec),{code:'EXISTING_BOARD'})
 assert.equal(await readFile(p,'utf8'),'draft bytes')
 assert.equal(calls.length,0)
 const other=await workspace(t);await mkdir(other.proj)
 await writeFile(join(other.proj,'active.json'),JSON.stringify({root:w.cwd}))
 await assert.rejects(()=>tools[1].execute(args,other.exec),{code:'WRONG_PROJECT'})
})
test('bad hash, outside paths, and invalid graph do not write',async t=>{
 const w=await workspace(t)
 const corrupt=hook(zip(),{altered:true})
 await assert.rejects(()=>corrupt.tools[1].execute(corrupt.args,w.exec),{code:'HASH_MISMATCH'})
 const traversal=hook(zip(bp,{'../x.md':'no'}))
 await assert.rejects(()=>traversal.tools[1].execute(traversal.args,w.exec),{code:'BAD_ZIP'})
 const invalid=hook(zip({...bp,tasks:bp.tasks.map(x=>({...x,dependsOn:['t-ghost']}))}))
 await assert.rejects(()=>invalid.tools[1].execute(invalid.args,w.exec),{code:'BAD_BLUEPRINT'})
 assert.deepEqual(await readdir(w.cwd),[])
})
test('concurrent imports only create one board; one call refuses overwrite',async t=>{
 const w=await workspace(t); const {tools,args}=hook(zip())
 const r=await Promise.allSettled([tools[1].execute(args,w.exec),tools[1].execute(args,w.exec)])
 assert.equal(r.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(validateBlueprint(JSON.parse(await readFile(join(w.proj,'blueprint.json'),'utf8'))).ok,true)
})

test('active project pointer can reach a target using a junction',async t=>{
 const linked=await workspace(t);const target=join(linked.cwd,'real-project')
 await mkdir(join(target,'.dsh-project'),{recursive:true})
 await writeFile(join(target,'.dsh-project','active.json'),JSON.stringify({root:target}))
 const neutral=await mkdtemp(join(fileURLToPath(new URL('../.tmp/',import.meta.url)),'junction-parent-'))
 await (await import('node:fs/promises')).symlink(target,join(neutral,'linked-project'),'junction')
 const {tools,args,calls}=hook(zip())
 const answer=await tools[1].execute(args,{agent:{session:{header:{cwd:join(neutral,'linked-project')}}}})
 assert.equal(answer.pendingConfirmation,true)
 assert.equal(calls.length,2)
 assert.equal(validateBlueprint(JSON.parse(await readFile(join(target,'.dsh-project','blueprint.json'),'utf8'))).ok,true)
})
test('unavailable http response rejects preflight without writing',async()=>{
 const tools=createLibraryTools({fetcher:async()=>new Response('unavailable',{status:503})})
 await assert.rejects(()=>tools[0].execute({game:'sample',sha256:'a'.repeat(64)},{}),{code:'UNAVAILABLE'})
})
