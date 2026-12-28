import {createHash} from 'node:crypto'
import {events} from '../web/events.js'
import {releases} from '../web/updates.js'
import {credits,mailbox,filterReleases} from '../web/community.js'
import {episodeKey,parseBookmarks,mergeBookmarks,moveBookmarks} from '../web/bookmarks.js'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {reader} from '../web/reading.js'
assert.equal(typeof reader,'function')
import {topics,portals,destinations,reading} from '../web/index-data.js'
import {groups,leaves,byId,buildSearch,validateLibrary,initial,crossLinks} from '../web/search.js'

const files = readdirSync('web',{withFileTypes:true})
assert.deepEqual(files.map(f=>f.name).sort(),['app.js','bookmarks.js','community.css','community.js','events.js','index-data.js','index.html','library.json','media','reading.js','search.js','styles.css','theme.css','theme.js','updates.js','wheel-maker-v2.1.0.zip'])
for(const f of files){
  if(f.name==='media'){assert(f.isDirectory());continue}
  assert(f.isFile(), 'Only public site files are allowed')
  if(f.name==='wheel-maker-v2.1.0.zip'){
    const bytes=readFileSync('web/'+f.name)
    assert.equal(createHash('sha256').update(bytes).digest('hex'),'5c6e9cb13323ec3680c7b66320bcb92803a70f5f75d3bd732db32b8e06c191c7')
    continue
  }
  const content=readFileSync('web/'+f.name,'utf8')
  const emails=content.match(/[\w.+-]+@(?:qq|163)\.com/gi)||[]
  assert(emails.every(address=>f.name==='community.js'&&address===mailbox),'Check contact addresses in '+f.name)
  assert(!/(?:\b[A-Z]:[\\/]|file:\/\/|localhost:|127\.0\.0\.1|github_pat_|gh[pousr]_[a-z0-9]{16})/i.test(content),'Check for non-public text in '+f.name)
}
const ids=new Set(leaves.map(x=>x.id))
assert(groups.every(g=>g.children.length>0&&g.children.every(item=>item.parent===g.id)))
assert.equal(ids.size,leaves.length)
assert.equal(topics.length,new Set(topics.map(([id])=>id)).size)
for(const [id,name,route] of topics){
  assert(id&&name&&route.length>1&&route.length===new Set(route).size)
  assert(route.every(x=>ids.has(x)),name)
}
for(const x of leaves){
  assert.notEqual(initial(x.name),'#',x.name)
  for(const {name,items} of crossLinks(x.id)){
    assert(name&&items.every(y=>y&&y!==x&&ids.has(y.id)))
    assert.equal(new Set(items).size,items.length)
  }
}
const domains=new Set(['hyx34.github.io','github.com','search.scutbot.cn','bbs.robomaster.com'])
function checkUrl(s){
  const u=new URL(s)
  assert(u.protocol==='https:'&&domains.has(u.host)&&!u.username&&!u.password)
}
for(const [id,links] of Object.entries(portals)){
  assert(byId.has(id))
  for(const [label,url] of links){assert(label);checkUrl(url)}
}
for(const [,label,url,key] of destinations){assert(label&&key);checkUrl(url)}

const row={id:'item-test',directory:'motor',title:'test',url:'https://example.org/',tags:[],public:true,author:'test',group:'test',summary:'test'}
assert.equal(validateLibrary([row]).length,1)
for(const bad of [{public:false},{directory:'parts'},{id:'motor'},{url:'javascript:void(0)'},{note:''},{images:[['../draft.png','x']]},{related:['item-unknown']},{episodes:[]},{url:'https://example.org/?vd_source=x'}]){
  assert.throws(()=>validateLibrary([{...row,...bad}]))
}
assert.throws(()=>validateLibrary([row,row]))
const search=buildSearch()
assert.equal(search('Ｍ-３５０８')[0]?.id,'motor')
assert.equal(search('同步带')[0]?.id,'belt')
assert.equal(search('RC')[0]?.id,'robocon')
assert.equal(search('RM')[0]?.id,'robomaster')
assert.deepEqual(search('   '),[])
assert(search('舵轮').some(x=>x.id==='chassis'))
assert(search('舵轮','tools').some(x=>x.id==='wheel'))
assert(search('舵轮','tools').every(x=>x.parent==='tools'||x.id==='tools'))
assert(crossLinks('motor').some(x=>x.items.some(y=>y.id==='motortool')))
const library=validateLibrary(JSON.parse(readFileSync('web/library.json','utf8')))
const referenced=library.flatMap(x=>(x.images||[]).map(([name])=>name))
referenced.push('lu-2024.jpg')
const media=readdirSync('web/media',{withFileTypes:true})
assert.deepEqual(media.map(x=>x.name).sort(),[...new Set(referenced)].sort())
for(const f of media){
 assert(f.isFile()&&!f.isSymbolicLink())
 const buf=readFileSync('web/media/'+f.name)
 if(f.name.endsWith('.jpg'))assert.equal(buf.subarray(0,3).toString('hex'),'ffd8ff')
 else assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 assert(buf.length<(f.name==='rc-2027.png'?1100000:900000))
}
for(const r of library){
 if(r.directory==='courses')assert(r.episodes?.length&&r.images?.length)
 if(r.public!==true||/vd_source|from_copylink|jlc_vid|share_source|@qq\.com|@163\.com/i.test(JSON.stringify(r)))throw Error(r.id)
}
const live=buildSearch(library)
const seasons=library.filter(r=>r.directory==='rules')
const photos=library.filter(r=>r.directory==='photos')
assert(seasons.length>=26&&photos.length>=11)
for(const [i,r] of seasons.entries()){
  const year=Number(r.title.slice(0,4))
  assert.equal(year,2001+seasons.length-i,'Main events must be newest first, one per year')
  assert.equal(r.id,'item-rc-'+year)
  assert(r.title.includes(' · '))
  assert(!/\.(pdf|docx?)(\?|$)/i.test(r.url))
  if(year>=2023){
    const e=r.edition
    assert(e&&r.images.length===1&&e.videos.some(v=>v[0]==='中英字幕版'))
    assert(r.title.includes('第 '+(year-2001)+' 届'))
    if(year===2026)assert.deepEqual(e.versions.map(v=>v[0]),['V1','V2','V3','V4','V5','V6'])
    for(const [version,,source,file] of e.versions){
      assert.match(source,/\/sys-nd\/\d+\.html$/)
      if(file.share){
        assert.equal(year,2023)
        continue
      }
      assert(file.download && file.preview && file.pages>0)
      const name=new URL(file.download).searchParams.get('f')
      if(name&&year>=2025)assert(name.replace('V.','V').includes(version),version+' filename mismatch')
      if(year===2027&&version==='V4'){
        assert.equal(file.pages,34)
        assert.match(file.preview,/\/ABUIABA9GAAg4uuc2QYorIuL5QQ\.pdf$/)
      }
    }
    const sample={...r,id:'item-invalid',edition:{...e,videos:[['test','javascript:alert(1)']]}}
    assert.throws(()=>validateLibrary([sample]))
  }
  const files=r.downloads||r.edition?.awards||[]
  if(year<2027)assert(files.some(([t])=>t==='获奖名单 PDF'))
  if(year<2023&&![2002,2005,2011].includes(year))assert(files.some(([t])=>/^规则 (PDF|DOC)$/.test(t)))
  if(r.related)for(const id of r.related)assert(byId.get(id)?.data.related.includes(r.id))
}
const broken=structuredClone(seasons[0])
broken.id='item-mismatched'
broken.edition.versions[0][3].preview=broken.edition.versions[1][3].preview
assert.throws(()=>validateLibrary([broken]))
assert.throws(()=>validateLibrary([{...row,downloads:[['规则 PDF','https://example.org/unknown.pdf']]}]))
assert.equal(typeof events,'function')
assert(live('2026 V5').some(r=>r.id==='item-rc-2026'))
assert(live('星舰课堂').some(r=>r.id==='wheel'))
assert(live('梭罗').some(r=>r.id==='item-rc-2027'))
for(const r of photos)assert(r.title.includes(' · '))
assert.equal(byId.get('item-photo-2026').data.url,
  'https://m.alltuu.com/album/73a32108739142c368e1fa39230fa9c4/2754561053?from=qrCode&menu=live')
for(const [name,id] of [['2026 图片直播','photo-2026'],['女娲补天 规则','rc-2027'],['拉戈里 线上赛','rc-2022']]){
  assert(live(name).some(r=>r.id==='item-'+id))
}
for(const bad of ['http://example.com/','http://www.cnrobocon.net/','http://www.cnrobocon.net.evil.test/h-col-146.html']){
  assert.throws(()=>validateLibrary([{...row,directory:'rules',url:bad}]))
}
assert.throws(()=>validateLibrary([{...row,url:'http://www.cnrobocon.net/h-col-146.html'}]))
for(const [topic,keys] of Object.entries(reading)){
 assert(ids.has(topic))
 for(const k of keys)assert(byId.get('item-'+k)?.kind==='entry',k)
}
for(const [term,id] of [['华科 舵轮','hust'],['M4 底孔','gy'],['斯基 轻量化','lightweight'],['诺丁汉 TF树','urdf'],['YY硕','yy-plan'],['木鸢 CAM','sues']]){
 assert(live(term).some(r=>r.id==='item-'+id),term)
}
for(const x of library)for(const e of x.episodes||[]){
 assert(live(e.name).some(r=>r.id===x.id),e.name)
}
for(const item of library)assert(live(item.title).some(x=>x.id===item.id))
console.log('Checked %d sections, %d directories, %d topics and %d public entries.',groups.length,leaves.length,topics.length,library.length)

// Keep release permalinks unique and the newest entry at the top of the home page.
assert(releases.length>0)
assert.deepEqual(filterReleases(' '),releases)
assert.equal(filterReleases('2026-12-24 SUES')[0].id,'collections')
assert.equal(filterReleases('12月24日 封面')[0].changes.length,1)
assert.deepEqual(filterReleases('12月24日 封面').map(r=>r.id),['collections'])
assert(!filterReleases('2月24日 封面').length)
assert(!filterReleases('2026-12-23 封面').length)
assert.deepEqual(filterReleases('2026/12/24').map(r=>r.id),releases.filter(r=>r.date==='2026-12-24').map(r=>r.id))
assert.equal(new Set(releases.map(r=>r.id)).size,releases.length)
for(const [i,r] of releases.entries()){
 assert(/^[a-z0-9-]+$/.test(r.id)&&r.title.trim())
 assert.match(r.date,/^\d{4}-\d{2}-\d{2}$/)
 assert.equal(new Date(r.date).toISOString().slice(0,10),r.date)
 if(i)assert(releases[i-1].date>=r.date)
 assert(r.changes.length>0)
 for(const [label,description,id] of r.changes){
  assert(label.trim()&&description.trim())
  if(id)assert(byId.has(id)||['topics','az','history','saved'].includes(id),id)
 }
}
for(const [group,links] of credits){
 assert(group&&links.length)
 for(const [name,id] of links)assert(name&&byId.get('item-'+id)?.data?.url,id)
}
const episodeIds=library.flatMap(d=>(d.episodes||[]).map(e=>episodeKey(e.url)))
assert.equal(new Set(episodeIds).size,episodeIds.length)
const prior=parseBookmarks('["motor","item-sues","motor"]')
assert.deepEqual(prior.items.map(x=>x.id),['motor','item-sues'])
assert(prior.items.every(x=>!x.folder&&!x.note&&!x.pinned))
const incoming=parseBookmarks('["item-sues","'+episodeIds[0]+'"]')
incoming.folders.push('test')
incoming.items[1].folder='test'
incoming.items[1].note='note'
incoming.items[1].pinned=true
assert.equal(mergeBookmarks(prior,incoming),1)
assert.equal(mergeBookmarks(prior,incoming),0)
assert.deepEqual(parseBookmarks(JSON.stringify(prior)),prior)
const before=JSON.stringify(prior)
const batch=moveBookmarks(prior,['motor',episodeIds[0]],'new')
assert.equal(batch.count,2)
assert.deepEqual(prior.items.map(row=>row.folder),['new','','new'])
assert(prior.items[2].pinned&&prior.items[2].note==='note')
assert.equal(moveBookmarks(prior,['motor'],'new').count,0)
assert.deepEqual(parseBookmarks(JSON.stringify(prior)),prior)
batch.undo()
assert.equal(JSON.stringify(prior),before)
assert.throws(()=>moveBookmarks(prior,['motor'],'未分组'))
assert.equal(moveBookmarks(prior,[],'unused').count,0)
assert.equal(JSON.stringify(prior),before)
for(const bad of [null, ['<script>'], {...prior,folders:['未分组']}, {...prior,folders:[]}, {...prior,items:[{id:'item-sues',note:[],pinned:false,folder:''}]}]){
 assert.throws(()=>parseBookmarks(JSON.stringify(bad)))
}
console.log('Checked %d releases, %d credit groups, %d chapter bookmarks and legacy migration.',releases.length,credits.length,episodeIds.length)
