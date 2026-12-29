window.__ModuleLoader__.load({
  id:'dsh-application-blueprint-library',
  factory(require) {
    'use strict'
    const {createElement:h,useState,useEffect,useRef}=require('react')
    const PACK=/* BUNDLED_SNAPSHOT */
    const MIRROR='https://binbin888-ai-app-blueprint-library.static.hf.space'
    const SITE='https://architecture-pattern-library.chendb8888.chatgpt.site'
    const FEED=MIRROR+'/index.html'
    const BASE=MIRROR+'/catalogue-v1.json'
    const DISPLAY=MIRROR+'/catalogue-v1-display.json'
    const QUALITY=MIRROR+'/catalogue-v1-quality.json'
    const CACHE='dsh.application-blueprint-library.master.v5'
    const PERIOD=300000, LIMIT=8*1024*1024, JSON_LIMIT=1024*1024, LIGHT_DEADLINE=10000
    const idOK=x=>/^[a-z0-9][a-z0-9-]{0,79}$/.test(x||'')
    const limitText=(s,n)=>String(s??'').trim().replace(/\s+/g,' ').slice(0,n)
    const mirror=path=>FEED+'#'+encodeURIComponent(path)
    const safeAttach=(href,id,ends)=>ends.some(f=>href==='/projects/'+id+'/'+f)
    const text=(v, max)=>limitText(v?.textContent,max)
    const base64Text=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))
    function inlineHome(body){
      if(typeof body!=='string'||body.length>LIMIT)throw Error('unsupported response')
      const m=body.match(/"\/index\.html"\s*:\s*"([A-Za-z0-9+/=]+)"/)
      if(!m||m[1].length>2*1024*1024)throw Error('no published homepage')
      return m[1]
    }
    function parseHome(encoded) {
      if(typeof encoded!=='string'||encoded.length>2*1024*1024)throw Error('bad snapshot')
      const tmp=document.createElement('template')
      tmp.innerHTML=base64Text(encoded)
      const root=tmp.content
      const gameTotal=root.querySelector('[data-total-games]')
      const blueTotal=root.querySelector('[data-total-blueprints]')
      const main=root.querySelector('#master-library')
      const counted=Number(gameTotal?.getAttribute('data-total-games'))
      const master=Number(blueTotal?.getAttribute('data-total-blueprints'))
      if(!main||!Number.isInteger(counted)||counted<1||counted>500||counted!==master)throw Error('invalid totals')
      const seen=new Set(), genres=new Set()
      const groups=[...main.querySelectorAll('section[data-master-group]')].map(g=>{
        const key=g.getAttribute('data-master-group'), heading=g.querySelector('h3')
        const label=limitText(heading?.firstChild?.textContent,50)
        if(!idOK(key)||genres.has(key)||!label)throw Error('invalid category')
        genres.add(key)
        const items=[...g.querySelectorAll('article[data-master-id]')].map(a=>{
          const id=a.getAttribute('data-master-id')
          const name=text(a.querySelector('h2'),150)
          const ref=a.querySelector('h2 a')?.getAttribute('href')
          const img=a.querySelector('img')
          const src=img?.getAttribute('src')??''
          const match=src.match(/^\/original-cover-assets\/([a-zA-Z0-9][a-zA-Z0-9._-]{0,120}\.(?:png|jpe?g|webp))$/i)
          const alts=[...a.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))
          const archive=alts.find(u=>safeAttach(u,id,[id+'-master.zip']))
          if(!idOK(id)||seen.has(id)||a.getAttribute('data-genre')!==key||!name||!safeAttach(ref,id,['index.html'])||!archive)throw Error('invalid item')
          seen.add(id)
          const lines=[...a.querySelectorAll('p')].filter(x=>!x.matches('.switch-links,.original-credit')).map(x=>text(x,650)).filter(Boolean).slice(0,4)
          return {id,name,key,label,ref,archive,cover:match?.[1]??null,alt:limitText(img?.getAttribute('alt'),180),
            credit:text(a.querySelector('.original-credit'),100),lines, search:limitText(a.getAttribute('data-search'),1800)}
        })
        if(!items.length)throw Error('empty category')
        return {key,label,items}
      })
      if(seen.size!==counted)throw Error('mismatched count')
      return {groups,total:counted}
    }
    const hashOK=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)
    const coverOK=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}\.(?:png|jpe?g|webp)$/i.test(x)
    const strOK=(x,n,required=false)=>typeof x==='string'&&x.length<=n&&(!required||x.trim().length>0)
    function parseBase(raw, allowDisplay=false) {
      if(typeof raw!=='string'||raw.length>JSON_LIMIT)throw Error('invalid catalogue size')
      const base=JSON.parse(raw)
      const expected=allowDisplay?'entries,presentation,revision,schemaVersion':'entries,revision,schemaVersion'
      if(!base||Object.keys(base).sort().join(',')!==expected||base.schemaVersion!==1||
        !hashOK(base.revision)||!Array.isArray(base.entries)||!base.entries.length||base.entries.length>500)
        throw Error('invalid base catalogue')
      const rows=new Map()
      for(const e of base.entries){
        if(!e||Object.keys(e).sort().join(',')!=='id,masterSha256,summary,title'||
          typeof e.id!=='string'||!idOK(e.id)||rows.has(e.id)||!hashOK(e.masterSha256)||
          !strOK(e.title,80,true)||!strOK(e.summary,180,true))throw Error('invalid catalogue entry')
        rows.set(e.id,e)
      }
      return {base,rows}
    }
    function parseDisplay(raw,reference=null){
      const {base,rows}=parseBase(raw,true)
      if(reference){
        if(base.revision!==reference.base.revision||rows.size!==reference.rows.size)throw Error('display revision mismatch')
        for(const [id,e] of rows){
          const stable=reference.rows.get(id)
          if(!stable||stable.masterSha256!==e.masterSha256||stable.title!==e.title||stable.summary!==e.summary)
            throw Error('display edition mismatch')
        }
      }
      const d=base.presentation
      if(!d||d.version!==1||!Array.isArray(d.groups)||!d.groups.length||d.groups.length>80)throw Error('invalid display')
      const seen=new Set(),genres=new Set()
      const groups=d.groups.map(g=>{
        if(!g||typeof g.key!=='string'||!idOK(g.key)||genres.has(g.key)||
          !strOK(g.label,50,true)||!Array.isArray(g.items)||!g.items.length||g.items.length>rows.size)
          throw Error('invalid display category')
        genres.add(g.key)
        const {key,label}=g
        const items=g.items.map(e=>{
          if(!e||typeof e.id!=='string'||!rows.has(e.id)||seen.has(e.id)||
            !strOK(e.name,150,true)||!(e.cover===null||coverOK(e.cover))||
            !strOK(e.alt,180)||!strOK(e.credit,100)||!strOK(e.search,1800)||
            !Array.isArray(e.lines)||e.lines.length>4||e.lines.some(s=>!strOK(s,650,true)))
            throw Error('invalid display item')
          const {id,name,cover,alt,credit,lines,search}=e
          seen.add(id)
          return {id,name,key,label,ref:'/projects/'+id+'/index.html',archive:'/projects/'+id+'/'+id+'-master.zip',cover,alt,credit,lines,search}
        })
        return {key,label,items}
      })
      if(seen.size!==rows.size)throw Error('partial display')
      return {groups,total:rows.size,revision:base.revision}
    }
    const dimensionSpec=[
      ['visuals','画面',20],['gameplay','玩法',30],['engine','引擎',20],
      ['story','剧情',10],['competition','竞技',10],['rarity','稀缺',10]
    ]
    const exactKeys=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&
      Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
    // Input is decimal text. Scale to thousandths and compare integers before displaying.
    function scoreMilli(value) {
      if(typeof value!=='string'||value!==value.trim()||! /^[1-5](?:\.[0-9]{1,3})?$/.test(value))throw Error('invalid quality score')
      const [whole,frac='']=value.split('.')
      const result=Number(whole)*1000+Number(frac.padEnd(3,'0'))
      if(result<1000||result>5000)throw Error('out of range quality score')
      return result
    }
    function parseQuality(raw,reference) {
      if(typeof raw!=='string'||raw.length>JSON_LIMIT)throw Error('invalid quality size')
      const data=JSON.parse(raw)
      // JSON.parse otherwise silently keeps the last duplicate property.
      const scopes=[]
      for(const match of raw.matchAll(/"(?:[^"\\]|\\.)*"(\s*:)?|[{}]/gs)){
        if(match[0]==='{')scopes.push(new Set())
        else if(match[0]==='}')scopes.pop()
        else if(match[1]){
          const key=JSON.parse(match[0].slice(0,-match[1].length))
          const scope=scopes.at(-1)
          if(!scope||scope.has(key))throw Error('duplicate quality field')
          scope.add(key)
        }
      }
      if(!exactKeys(data,['schemaVersion','revision','entries'])||data.schemaVersion!==1||
        !hashOK(data.revision)||data.revision!==reference.base.revision||
        !data.entries||typeof data.entries!=='object'||Array.isArray(data.entries)||
        Object.keys(data.entries).length!==reference.rows.size)throw Error('quality revision or size mismatch')
      const quality=new Map(),dimensionKeys=dimensionSpec.map(([key])=>key)
      for(const [id,entry] of Object.entries(data.entries)){
        if(!reference.rows.has(id)||!exactKeys(entry,['total','dimensions'])||
          !exactKeys(entry.dimensions,dimensionKeys))throw Error('quality IDs or dimensions mismatch')
        const total=scoreMilli(entry.total)
        const weighted=dimensionSpec.reduce((sum,[key,,weight])=>sum+scoreMilli(entry.dimensions[key])*weight,0)
        if(total<=4000||weighted!==total*100)throw Error('quality total does not meet strict gate')
        quality.set(id,entry)
      }
      return quality
    }
    function optionalQuality(raw,reference) {
      try {return parseQuality(raw,reference)} catch {return null}
    }
    function seed() {
      const reference=parseBase(PACK.base)
      const stock={...parseDisplay(PACK.display,reference),quality:parseQuality(PACK.quality,reference)}
      try {
        const entry=JSON.parse(localStorage.getItem(CACHE))
        if(entry?.format==='display-v1'&&Number.isFinite(entry.checked)&&entry.checked>0){
          const cachedBase=parseBase(entry.baseRaw)
          const catalog=parseDisplay(entry.raw,cachedBase)
          const quality=optionalQuality(entry.qualityRaw,cachedBase)
          if(catalog.total>stock.total&&quality)
            return {...catalog,quality,mode:'cache',checked:entry.checked}
        }
      }catch{}
      return {...stock,mode:'stock',checked:0,encoded:PACK.home}
    }
    async function limitedText(response,limit) {
      if(!response.ok)throw Error('status '+response.status)
      const declared=Number(response.headers.get('Content-Length'))
      if(declared>limit)throw Error('large response')
      if(!response.body){
        const body=await response.text()
        if(body.length>limit||new TextEncoder().encode(body).byteLength>limit)throw Error('large response')
        return body
      }
      const reader=response.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true})
      let bytes=0, result=''
      try {
        while(true) {
          const {done,value}=await reader.read()
          if(done)return result+decoder.decode()
          bytes+=value.byteLength
          if(bytes>limit)throw Error('large response')
          result+=decoder.decode(value,{stream:true})
        }
      } finally { await reader.cancel().catch(()=>{}); reader.releaseLock() }
    }
    const fetchOptions=(signal,cache)=>({credentials:'omit',cache,signal,referrerPolicy:'no-referrer',redirect:'error'})
    async function compact(signal) {
      const child=new AbortController()
      const abort=()=>child.abort()
      if(signal.aborted)abort()
      signal.addEventListener('abort',abort,{once:true})
      const deadline=setTimeout(abort,LIGHT_DEADLINE)
      try {
        const opts=fetchOptions(child.signal,'no-cache')
        const read=url=>fetch(url,opts).then(r=>{
          if(r.url!==url||!/^application\/json(?:\s*;|$)/i.test(r.headers.get('Content-Type')||''))
            throw Error('unexpected JSON response')
          return limitedText(r,JSON_LIMIT)
        })
        const pendingQuality=read(QUALITY).catch(()=>null)
        const [baseRaw,raw]=await Promise.all([read(BASE),read(DISPLAY)])
        const reference=parseBase(baseRaw)
        const catalog=parseDisplay(raw,reference)
        const qualityRaw=await pendingQuality
        const quality=optionalQuality(qualityRaw,reference)
        return {catalog:{...catalog,quality},entry:{format:'display-v1',raw,...(quality?{baseRaw,qualityRaw}:{})}}
      }finally{
        clearTimeout(deadline)
        signal.removeEventListener('abort',abort)
        child.abort()
      }
    }
    const css=`
    .bl-sync{flex:1;height:100%;min-height:0;overflow:auto;background:var(--dsw-alias-bg-base,#10222a);color:var(--dsw-alias-label-primary,#edf8fa);font:16px/1.53 system-ui,sans-serif}
    .bl-sync *{box-sizing:border-box}
    .bl-sync .shell{width:min(100%,1210px);padding:clamp(14px,3vw,32px);margin:auto}
    .bl-sync h1{font-size:clamp(25px,4vw,42px);line-height:1.2;margin:.2em 0}
    .bl-sync h2,.bl-sync h3{line-height:1.24;margin:.4em 0}
    .bl-sync p{margin:.4rem 0 .8rem;overflow-wrap:anywhere}
    .bl-sync .muted{opacity:.84}
    .bl-sync .row{display:flex;flex-wrap:wrap;align-items:center;gap:.55rem;margin:.7rem 0}
    .bl-sync .anchor,.bl-sync button,.bl-sync input{font:inherit;color:inherit;background:var(--dsw-alias-bg-layer-1,#1c343d);padding:.53rem .67rem;border:1px solid #4c6e78;border-radius:.55rem;min-height:42px}
    .bl-sync button,.bl-sync .anchor{cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
    .bl-sync button[aria-pressed="true"]{color:#052a25;background:#a1ebce;border-color:#a1ebce;font-weight:bold}
    .bl-sync :is(button,a,input):focus-visible{outline:3px solid #f2cc8e;outline-offset:2px}
    .bl-sync .stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem;margin:.9rem 0}
    .bl-sync .stat,.bl-sync .card,.bl-sync .panel{background:var(--dsw-alias-bg-layer-1,#1b323b);border:1px solid #4c6e78;border-radius:.68rem;padding:.9rem;min-width:0}
    .bl-sync .stat strong{display:block;color:#a2eed1;font-size:clamp(24px,4vw,38px)}
    .bl-sync .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.65rem;margin:.7rem 0 1.3rem}
    .bl-sync .shot{margin:0 0 .65rem;background:#0e1920;border:1px solid #536e73;border-radius:.55rem;overflow:hidden}
    .bl-sync .shot-link{display:block;width:100%;position:relative;cursor:zoom-in}
    .bl-sync .shot-link span{position:absolute;top:.48rem;right:.48rem;background:#101b23e8;color:#fff;border:1px solid #7d9398;border-radius:.4rem;padding:.2rem .45rem;font-size:.79rem}
    .bl-sync .shot img{width:100%;aspect-ratio:16/10;object-fit:contain;display:block;background:#0e1920;color:#e4eff0}
    .bl-sync .shot figcaption{font-size:.78rem;padding:.28rem .55rem;background:#19323b;color:#d3ebe5}
    .bl-sync .shot[data-original=true] figcaption{color:#ffe5ab}
    .bl-sync .placeholder{aspect-ratio:16/10;display:grid;place-items:center;border:1px dashed #57757e;border-radius:.4rem;padding:.5rem;text-align:center}
    .bl-sync a{color:#b0ebd3}
    .bl-sync .credit{font-size:.88rem}
    .bl-sync .quality{margin:.62rem 0 .8rem;padding:.52rem .64rem;border:1px solid #57757e;border-radius:.5rem}
    .bl-sync .quality dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.12rem .7rem;margin:.22rem 0}
    .bl-sync .quality dl div{display:flex;justify-content:space-between;gap:.2rem;font-size:.86rem}
    .bl-sync .quality dd{margin:0;font-variant-numeric:tabular-nums}
    .bl-sync input[type=search]{width:100%;min-width:0}
    .bl-sync section{margin-block:1.15rem}
    .bl-sync .skill-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem;margin:.7rem 0 1.2rem}
    .bl-sync .skill{background:var(--dsw-alias-bg-layer-1,#1b323b);border:1px solid #3d5d66;border-radius:.55rem;padding:.6rem .72rem;min-width:0}
    .bl-sync .skill p{margin:.35rem 0 0;font-size:.92rem;line-height:1.45}
    .bl-sync .skill-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:.5rem}
    .bl-sync .skill-head code{font-size:1rem;color:#a2eed1;overflow-wrap:anywhere}
    .bl-sync .skill-head a{font-size:.8rem}
    @media(max-width:830px){.bl-sync .skill-grid{grid-template-columns:1fr}}
    @media(max-width:830px){.bl-sync .grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:500px){.bl-sync .grid{grid-template-columns:1fr}}
    `
    const btn=(label,fn,extra={})=>h('button',{type:'button',onClick:fn,...extra},label)
    const link=(url,label,extra={})=>h('a',{href:url,target:'_blank',rel:'noopener noreferrer',referrerPolicy:'no-referrer',...extra},label)
    const action=(url,label,extra={})=>link(url,label,{className:'anchor',...extra})
    const coverName=row=>row.cover&&MIRROR+'/site-cover-'+encodeURIComponent(row.cover)
    const skillHref=s=>{
      const src=PACK.skillsMeta||{}
      return src.repo&&src.commit?src.repo.replace(/\/$/,'')+'/blob/'+src.commit+'/'+s.path+'/SKILL.md':MIRROR+'/standard-portal.html#skills'
    }
    function CardCover({row,online}){
      const [failed,setFailed]=useState(null)
      const saved=Object.hasOwn(PACK.covers,row.id)?PACK.covers[row.id]:null
      const offline=saved?.name===row.cover?saved.data:null
      const live=coverName(row)
      const src=online&&live&&failed!==live?live:offline||(!online&&failed!==live?live:null)
      if(!src)return h('div',{className:'placeholder'},live?link(live,'画面未加载 · 打开实玩原图'):'实玩画面暂无')
      const original=row.credit?.startsWith('原版实玩｜')||['openttd','supertuxkart','wesnoth'].includes(row.id)&&!row.credit?.startsWith('按图纸复建')
      return h('figure',{className:'shot','data-original':String(original)},
        link(live||src,[h('img',{key:'img',src,alt:row.alt||row.name,loading:'lazy',referrerPolicy:'no-referrer',
          onError:()=>{if(src===live)setFailed(live)}}),h('span',{key:'zoom','aria-hidden':true},'放大')],{className:'shot-link','aria-label':'放大实玩画面：'+row.name}),
        h('figcaption',null,original?'原版实玩':'按图纸复建 · 实玩'))
    }
    function GameQuality({score,cached}){
      if(!score)return null
      return h('div',{className:'quality','aria-label':'原作质量评分'},
        h('strong',null,'原作评分 '+score.total+' / 5'),
        cached&&h('p',{className:'muted'},'上次核对的版本 · 非实时'),
        h('dl',null,...dimensionSpec.map(([key,label])=>h('div',{key},
          h('dt',null,label),h('dd',null,score.dimensions[key])))))
    }
    const norm=x=>String(x??'').normalize('NFKC').toLowerCase().trim()
    function Library(){
      const [state,setState]=useState(seed), [pending,setPending]=useState(false),[err,setErr]=useState(false)
      const [handoff,setHandoff]=useState(null), [handoffBusy,setHandoffBusy]=useState(false)
      const [filter,setFilter]=useState(''),[query,setQuery]=useState(''),[selected,setSelected]=useState('')
      const [view,setView]=useState('games'),[skillQuery,setSkillQuery]=useState('')
      const busy=useRef(null), scroll=useRef(null)
      const skills=PACK.skills||[], skillMeta=PACK.skillsMeta||{}
      const router=skills.find(s=>s.name==='router')
      const skillList=skills.filter(s=>s.name!=='router')
      const skillCount=skillList.length
      // The DSH conversation view scrolls an ancestor of .bl-sync, so reset both levels.
      const toTop=()=>{const el=scroll.current;if(el){el.scrollTop=0;el.scrollIntoView?.({block:'start'})}}
      const switchView=v=>{setHandoff(null);setSelected('');setView(v);toTop()}
      async function sync(){
        if(busy.current)return
        const controller=new AbortController()
        busy.current=controller;setPending(true)
        const timeout=setTimeout(()=>controller.abort(),15000)
        try {
          // A legacy homepage fragment is not an authoritative catalogue.
          // A failed compact read leaves the last verified catalogue intact.
          const loaded=await compact(controller.signal)
          if(controller.signal.aborted)return
          const checked=Date.now()
          try{localStorage.setItem(CACHE,JSON.stringify({...loaded.entry,checked}))}catch{}
          setState({...loaded.catalog,mode:'online',checked})
          setErr(false)
        }catch{if(busy.current===controller)setErr(true)}
        finally{clearTimeout(timeout);if(busy.current===controller){busy.current=null;setPending(false)}}
      }
      useEffect(()=>{
        const visible=()=>{if(document.visibilityState!=='hidden')sync()}
        sync()
        const interval=setInterval(visible,PERIOD)
        window.addEventListener('focus',visible)
        window.addEventListener('online',visible)
        document.addEventListener('visibilitychange',visible)
        return ()=>{
          clearInterval(interval)
          window.removeEventListener('focus',visible)
          window.removeEventListener('online',visible)
          document.removeEventListener('visibilitychange',visible)
          const req=busy.current;busy.current=null;req?.abort()
        }
      },[])
      const groups=state.groups
      const live=state.mode==='online'
      const hasKey=groups.some(g=>g.key===filter)
      const active=hasKey?filter:''
      const choose=id=>{setHandoff(null);setSelected(id);toTop()}
      const row=groups.flatMap(g=>g.items).find(x=>x.id===selected)
      const needle=norm(query)
      const filtered=groups.filter(g=>!active||g.key===active).map(g=>({...g,matches:g.items.filter(x=>norm([x.name,x.id,x.label,x.search,...x.lines].join(' ')).includes(needle))}))
      const shown=filtered.reduce((n,g)=>n+g.matches.length,0)
      const date=state.checked?new Date(state.checked).toLocaleString():''
      const status=pending?'正在检查网站更新…':err?
        (state.checked?'网站暂不可达 · 已保留上次同步目录 '+date:'网站暂不可达 · 显示安装包内的离线快照'):
        live?'已同步网站公开镜像 · '+date:state.checked?'上次同步目录 · '+date:'安装包内的离线快照'
      const skillNeedle=norm(skillQuery)
      const skillGroups=[...new Set(skillList.map(s=>s.group))].map(group=>{
        const items=skillList.filter(s=>s.group===group)
        return {group,matches:items.filter(s=>norm([s.name,s.description,group].join(' ')).includes(skillNeedle))}
      })
      const shownSkills=skillGroups.reduce((n,g)=>n+g.matches.length,0)
      async function prepareHandoff(game) {
        if(handoffBusy)return
        setHandoffBusy(true);setHandoff(null)
        try {
          const result=await fetch(MIRROR+'/catalogue-v1.json',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(9000)})
          const data=JSON.parse(await limitedText(result,1024*1024))
          const rows=Array.isArray(data.entries)?data.entries.filter(x=>x.id===game):[]
          if(data.schemaVersion!==1||rows.length!==1||!(/^[a-f0-9]{64}$/).test(rows[0].masterSha256))throw Error('invalid selected blueprint')
          const sha=rows[0].masterSha256
          const instruction='我确认要把已选的游戏图纸导入我当前打开的空白项目。请先用 blueprint_library_prepare 核对 game='+game+'、sha256='+sha+'，再用 blueprint_library_import 导入同一个编号和散列。有已有任务、草稿或不匹配就停止，不得覆盖，不得用模型重编一张任务图纸。导入后告诉我任务数量，并等我在任务看板人工确认。后续按卡片 ID 调用 blueprint_library_context，先读必要的玩法、规则、数据与验收。'
          setHandoff({game,instruction,copied:false})
        }catch{setHandoff({game,error:'无法核对当前图纸版本，未生成导入指令。联网后再试；不使用旧缓存代替。'})}
        finally{setHandoffBusy(false)}
      }
      async function copyHandoff() {
        if(!handoff?.instruction)return
        try{await navigator.clipboard.writeText(handoff.instruction);setHandoff({...handoff,copied:true})}catch{}
      }
      function card(x) {
        return h('article',{key:x.id,className:'card'},
          h(CardCover,{row:x,online:live}),
          x.credit&&h('p',{className:'credit'},link(mirror('/cover-sources.html#'+x.id),x.credit)),
          h('h3',null,x.name),h(GameQuality,{score:state.quality?.get(x.id),cached:state.mode!=='online'}),...x.lines.map((s,i)=>h('p',{key:i,className:'muted'},s)),
          btn('查看图纸',()=>choose(x.id),{'aria-label':'查看图纸：'+x.name}))
      }
      const skillView=h('div',null,
        h('p',{className:'muted'},'AI 应用开发图纸库 · 游戏开发技能 · 插件 0.3.9'),
        h('h1',null,'游戏开发技能库'),
        h('p',null,'82 个游戏开发技能 + 1 个路由器，随图纸库插件一起安装。'),
        h('section',{className:'panel',id:'skills-panel'},
          h('h2',null,'已自动注册为 DSH 原生 skill，无需再单独安装'),
          h('p',null,'启用图纸库插件后，这 82 个技能和 router 会出现在 DSH 的可用技能清单里。做游戏时直接对 DSH 描述需求（例如“用 Godot 做一个横版跳跃游戏”），AI 会用原生 skill 工具按需加载最相关的 1–3 个技能。'),
          h('p',{className:'muted'},'例如：godot-gdscript、game-loop、platformer；加载后可直接读取技能自带的 references / scripts / assets。'),
          h('p',{className:'muted'},'来源：awesome-gamedev-agent-skills · 版本 '+limitText(skillMeta.release,20)+' · commit '+limitText(skillMeta.commit,12)+' · '+limitText(skillMeta.license,20)+' · '+limitText(skillMeta.author,90)),
          h('div',{className:'row'},
            action(MIRROR+'/standard-portal.html#skills','在网站浏览全部技能'),
            action(MIRROR+'/gamedev-agent-skills-'+encodeURIComponent(limitText(skillMeta.release,20))+'-'+encodeURIComponent(limitText(skillMeta.commit,8))+'.zip','下载技能库 ZIP'),
            action(skillMeta.repo||'https://github.com/gamedev-skills/awesome-gamedev-agent-skills','上游 GitHub 仓库'))),
        router&&h('section',{className:'panel',id:'skill-router'},
          h('p',{className:'muted'},'先选路由器 · 再按任务加载'),
          h('h2',null,'router'),
          h('p',null,router.description),
          link(skillHref(router),'查看 router 的 SKILL.md')),
        h('input',{type:'search','aria-label':'搜索游戏开发技能',placeholder:'搜索技能名、引擎或主题，例如 godot / shader / save',value:skillQuery,onChange:e=>setSkillQuery(e.target.value)}),
        h('p',{className:'muted','aria-live':'polite'},'显示 '+shownSkills+' / '+skillCount+' 个技能'),
        shownSkills?skillGroups.filter(g=>g.matches.length).map(g=>h('section',{key:g.group},
          h('h2',null,g.group+' · '+g.matches.length+' 个技能'),
          h('div',{className:'skill-grid'},...g.matches.map(s=>h('article',{key:s.name,className:'skill','data-skill':s.name},
            h('div',{className:'skill-head'},h('code',null,s.name),link(skillHref(s),'SKILL.md')),
            h('p',{className:'muted'},s.description)))))):
          h('p',{className:'panel'},'没有符合条件的技能。试试其他关键词或清空搜索。')
      )
      return h('div',{className:'bl-sync',ref:scroll},h('style',null,css),
        h('div',{className:'shell'},
          h('nav',{className:'row','aria-label':'切换图纸库内容'},
            btn('游戏图纸 · '+state.total+' 款',()=>switchView('games'),{'aria-pressed':view==='games'}),
            btn('游戏开发技能 · '+skillCount+' 个 + router',()=>switchView('skills'),{'aria-pressed':view==='skills'})),
          view==='skills'?skillView:
          row?h('div',null,
            btn('返回分类',()=>choose('')),h('h1',null,row.name),h('p',{className:'muted'},row.label+' · 已验证的整作图纸'),
            h('section',{className:'panel'},h(CardCover,{row,online:live}),h(GameQuality,{score:state.quality?.get(row.id),cached:state.mode!=='online'}),...row.lines.map((s,i)=>h('p',{key:i},s)),
              row.credit&&h('p',null,link(mirror('/cover-sources.html#'+row.id),row.credit))),
            h('div',{className:'row'},
              action(MIRROR+'/standard-portal.html#game/'+row.id,'查看 v1.1 标准图纸'),
              action(MIRROR+'/'+row.id+'-master.zip','下载导入用总图纸 ZIP'),
              action(mirror(row.ref+'#source-crosswalk'),'原版源码对照'),
              action(mirror('/rebuilds.html'),'复建验收证据'),
              action(SITE+row.ref,'原站详情')),
            h('section',{className:'panel'},
              h('h2',null,'导入到新任务看板'),
              h('p',null,'在 DSH 打开新的空白项目。在此核对图纸版本，再把导入指令粘贴到该项目的 DSH 对话并由你发送。任务、依赖、验收和玩法资料一起导入，不改已有看板。'),
              btn(handoffBusy?'正在核对图纸版本…':'准备导入任务和上下文',()=>prepareHandoff(row.id),{disabled:handoffBusy}),
              handoff?.game===row.id&&handoff.error?h('p',{role:'alert'},handoff.error):null,
              handoff?.game===row.id&&handoff.instruction?h('div',null,
                h('p',{role:'status'},handoff.copied?'指令已复制，请粘贴到目标 DSH 对话并发送。':'已核对所选游戏与图纸版本。'),
                btn('复制导入指令',copyHandoff),
                h('textarea',{readOnly:true,rows:5,'aria-label':'经核对的导入指令',style:{width:'100%',marginTop:8},value:handoff.instruction})):null,
              h('p',{className:'muted'},'导入后的任务默认待人工确认。任务读取范围与模型需要读的图纸资料分开；网页更新不会静默改变已导入的版本。')
            )):
          h('div',null,h('p',{className:'muted'},'AI 应用开发图纸库 · 游戏板块 · 插件 0.3.9'),h('h1',null,'应用开发图纸库'),
            h('p',{className:'muted'},'一个游戏，一张完整图纸。网站发布后自动刷新目录，不用再导入 JSON。'),
            h('section',{className:'panel',id:'skills-entry','aria-labelledby':'skills-entry-title'},
              h('p',{className:'muted'},'新板块 · 已随本插件安装'),
              h('h2',{id:'skills-entry-title'},'游戏开发技能库 · '+skillCount+' 个 Skill + 路由器'),
              h('p',null,'做游戏时，DSH 会按任务自动加载最相关的 1–3 个技能：Godot、Unity、Unreal、Bevy、Phaser、three.js、Roblox 等 12 个引擎，加上跨引擎学科、游戏类型与工作流。'),
              h('p',{className:'muted'},'无需单独安装：启用本插件后，'+skillCount+' 个技能 + router 已注册为 DSH 原生 skill；在对话里直接描述游戏需求即可。'),
              h('div',{className:'row'},btn('浏览 '+skillCount+' 个游戏技能 →',()=>switchView('skills'),{'aria-label':'浏览游戏开发技能库'}))),
            h('div',{className:'stats'},
              h('div',{className:'stat'},'已正式收录游戏',h('strong',null,state.total+' 款')),
              h('div',{className:'stat'},'完整可复现图纸',h('strong',null,state.total+' 张'))),
            h('div',{className:'row'},
              btn('立即同步',sync,{disabled:pending}),
              action(MIRROR+'/standard-portal.html#games','打开网站分类'),
              action(SITE+'/standard-portal#games','打开原站')),
            h('p',{role:'status','aria-live':'polite',className:'muted'},status),
            !state.quality&&h('p',{className:'muted'},'此目录版本的评分未核对，暂不展示。'),
            h('nav',{className:'row','aria-label':'按游戏类型筛选'},
              btn('全部游戏 '+state.total+' 款',()=>setFilter(''),{'aria-pressed':!active}),
              ...groups.map(g=>btn(g.label+' '+g.items.length+' 款',()=>setFilter(g.key),{key:g.key,'aria-pressed':active===g.key}))),
            h('input',{type:'search','aria-label':'搜索游戏、玩法或模块',placeholder:'搜索游戏、玩法或模块',value:query,onChange:e=>setQuery(e.target.value)}),
            h('p',{className:'muted','aria-live':'polite'},'当前显示 '+shown+' 款 · '+shown+' 张图纸'),
            shown?filtered.filter(g=>g.matches.length).map(g=>h('section',{key:g.key},
              h('h2',null,g.label+' · '+g.matches.length+' 款 / '+g.matches.length+' 张图纸'),
              h('div',{className:'grid'},...g.matches.map(card)))):h('p',{className:'panel'},'没有符合条件的图纸。试试其他关键词或选择全部游戏。'))))
    }
    return {
      inject:['slots'],
      apply(ctx){
        if(new URLSearchParams(location.search).has('pbembed'))return
        ctx.slots.inject('conversation.view',()=>ctx.slots.register(
          {name:'conversation.view',id:'application-blueprint-library',order:30,label:()=> '图纸库'},Library))
      }
    }
  }
})
