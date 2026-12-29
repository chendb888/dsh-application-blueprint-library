"""Rebuild the DSH client offline from the repo's published catalog snapshot."""
import base64, json, re, hashlib
from zipfile import ZipFile
from pathlib import Path
root=Path(__file__).resolve().parent
snapshot=ZipFile(root/'catalog-snapshot.zip')
b64=lambda x:base64.b64encode(x).decode()
homepage=snapshot.read('index.html')
catalog=json.loads(snapshot.read('catalog.json'))
rows=catalog['items']
identifiers=re.findall(rb'data-master-id="([a-z0-9-]+)"',homepage)
assert len(identifiers)==len(set(identifiers))==len(rows)==catalog['verifiedMasterCount']
assert set(i.decode() for i in identifiers)=={r['id'] for r in rows}
credits=json.loads((root/'original-cover-credits.json').read_text())
covers={}
for row in rows:
    assert row['wholeGameVerified']
    name=Path(row['cover']).name
    p=Path(name)
    if 'covers/'+name not in snapshot.namelist():continue
    raw=snapshot.read('covers/'+name)
    data=credits[row['id']]
    assert len(raw) and name.endswith(('.jpg','.png','.webp'))
    if data.get('sha256'):assert data['sha256']==hashlib.sha256(raw).hexdigest()
    suffix={'.png':'png','.jpg':'jpeg','.webp':'webp'}[p.suffix.lower()]
    covers[row['id']]={'name':name,'data':'data:image/'+suffix+';base64,'+b64(raw)}
base_data=snapshot.read('catalogue-v1.json').decode()
display=snapshot.read('catalogue-v1-display.json').decode()
quality=snapshot.read('catalogue-v1-quality.json').decode()
engines=json.loads(snapshot.read('catalogue-v1-engines.json'))
b,d,q=map(json.loads,[base_data,display,quality])
ids={r['id'] for r in rows}
assert b['revision']==d['revision']==q['revision']==engines['revision']==catalog['sourceRevision']
assert b['entries']==d['entries'] and {x['id'] for x in b['entries']}==ids==set(q['entries'])==set(engines['entries'])
pack={'home':b64(homepage),'covers':covers,'base':base_data,'display':display,'quality':quality}
skilldoc=json.loads((root/'gamedev-skills'/'catalog.json').read_text(encoding='utf8'))
assert skilldoc['schema']=='dsh-gamedev-skills-v1'
skill_rows=[{'name':s['name'],'path':s['path'],'description':s['description'],'group':s['group']} for s in skilldoc['skills']]
assert len(skill_rows)==83 and len({s['name'] for s in skill_rows})==83
assert sum(1 for s in skill_rows if s['group']=='Router')==1
pack['skills']=skill_rows
pack['skillsMeta']=skilldoc['source']
base=(root/'client-template.js').read_text()
assert base.count('/* BUNDLED_SNAPSHOT */')==1
(root/'client.js').write_text(base.replace('/* BUNDLED_SNAPSHOT */',json.dumps(pack,separators=(',',':'))))
