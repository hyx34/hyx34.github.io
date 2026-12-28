import {sections,pages,topics} from './index-data.js?v=20261228a'
export const byId=new Map()
export const groups=[],leaves=[],extra=[]
function create(id,name,icon,keywords,parent='',kind='directory',details={}){
  if(!/^[a-z][a-z0-9-]*$/.test(id)||byId.has(id)||['saved','history','search'].includes(id))throw Error('Bad ID '+id)
  const row={id,name,icon,keywords,parent,kind,...details}
  if(parent&&!byId.has(parent))throw Error('Missing parent')
  byId.set(id,row)
  return row
}
for(const [id,title,icon,words,sub] of sections){
  const g=create(id,title,icon,words)
  groups.push(g)
  g.children=sub.map(([key,name,k])=>create(key,name,icon,k,id))
  leaves.push(...g.children)
}
for(const p of pages)extra.push(create(...p))
export const order=new Intl.Collator('zh-CN-u-co-pinyin',{numeric:true})
const initials='ABCDEFGHJKLMNOPQRSTWXYZ'
const starts=[...'阿八嚓哒妸发旮哈击喀垃妈拿哦啪期然撒塌挖昔压匝']
export function initial(name){
  const first=name[0]?.toUpperCase()
  if(/^[A-Z]$/.test(first))return first
  if(!/[\u3400-\u9fff]/.test(first))return '#'
  for(let i=starts.length-1;i>=0;i--)if(order.compare(first,starts[i])>=0)return initials[i]
  return '#'
}
export const normalized=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·_\-./]+/g,'')
const terms=s=>[...new Set(s.trim().split(/\s+/).map(normalized).filter(Boolean))]
export function buildSearch(library=[]){
  const index=[]
  for(const data of library){
    const fields=[...data.tags,data.author,data.group,data.summary,...(data.notes||[]).flat(),...(data.images||[]).map(pair=>pair[1])]
    for(const [label] of data.downloads||[])fields.push(label,'下载')
    if(data.edition){
      fields.push('下载 PDF 原公告 在线预览')
      const e=data.edition
      fields.push(e.host,e.topic,e.international[0],...e.versions.flatMap(v=>v.slice(0,2)),e.domestic,e.world,...[...e.videos,...e.replays,...e.guides,...e.gallery,...e.results,...e.awards].map(v=>v[0]))
    }
    for(const e of data.episodes||[])fields.push(e.name,e.url.split('/')[4])
    create(data.id,data.title,'file',fields.join(' '),data.directory,'entry',{data})
  }
  for(const row of byId.values()){
    const parent=byId.get(row.parent)
    const title=normalized(row.name)
    const tags=[...row.keywords.split(' '),...(row.data?[row.data.author,row.data.title,row.data.group,row.data.summary,...(row.data.episodes||[]).map(e=>e.name)]:[])].map(normalized)
    const theme=topics.filter(t=>t[2].includes(row.id)).map(t=>normalized(t[1]))
    const context=parent?[normalized(parent.name),...parent.keywords.split(' ').map(normalized)]:[]
    index.push({row,title,tags,context,theme})
  }
  return (q,category='')=>{
    const parts=terms(q)
    if(!parts.length)return []
    const results=[]
    for(const {row,title,tags,context,theme} of index){
      if(category && row.id!==category && row.parent!==category && byId.get(row.parent)?.parent!==category)continue
      let score=0
      for(const w of parts){
        const part=title===w?100:title.startsWith(w)?70:title.includes(w)?59:
          tags.includes(w)?53:tags.some(x=>x.startsWith(w))?40:
          tags.some(x=>x.includes(w))?30:context.some(x=>x.includes(w))?10:theme.includes(w)?6:0
        if(!part){score=0;break}
        score+=part
      }
      if(score)results.push({row,score})
    }
    return results.sort((a,b)=>b.score-a.score).map(r=>r.row)
  }
}
export function crossLinks(id){
 return topics.filter(([, ,route])=>route.includes(id))
   .sort((a,b)=>a[2].indexOf(id)-b[2].indexOf(id))
   .map(([,name,route])=>({name,items:route.filter(key=>key!==id).map(key=>byId.get(key))}))
}
export function validateLibrary(rows){
 if(!Array.isArray(rows))throw Error('Library must be an array')
 const ids=new Set(),urls=new Set()
 const fields='id directory title author summary group tags url public images episodes notes related notice shortcut edition downloads'.split(' ')
 const text=x=>typeof x==='string'&&x.trim()!==''
 const pair=x=>Array.isArray(x)&&x.length===2&&x.every(text)
 function validUrl(value,directory){
   if(!text(value)||/\s|[\\<>"']|(?:vd_source|share_source|jlc_vid|from_copylink|spm)=?/i.test(value))return false
   const u=new URL(value)
   if(u.username||u.password||!u.hostname.includes('.'))return false
   // Historical organiser galleries and bulletins are available over HTTP only. No other HTTP links.
   if(u.protocol==='https:')return true
   if(u.origin!=='http://www.cnrobocon.net'||u.hash)return false
   if(directory==='rules')return /^\/(?:h-col-\d{3}|sys-nd\/\d{1,4})\.html$/.test(u.pathname)&&!u.search
   return directory==='photos'&&((u.pathname==='/h-col-127.html'&&!u.search)||
     (u.pathname==='/sys-por/'&&/^\?_reqArgs=[a-z0-9_%]+$/i.test(u.search)))
 }
 function attachment(s){
   if(!validUrl(s,'rules'))return false
   const {origin,pathname}=new URL(s)
   return (origin==='https://download.s21i.faiusr.com'&&/^\/(30049936|27794517)\/0\/1\/ABUI[\w-]+\.(pdf|doc)$/.test(pathname))||
     (origin==='https://robowiki.github.io'&&/^\/docs\/mechanical\/[a-z-]+\.pdf$/.test(pathname))
 }
 function versionFile(file){
   if(!file||typeof file!=='object')return false
   if(file.share)return Object.keys(file).length===1&&validUrl(file.share,'rules')&&
     /^https:\/\/pan\.baidu\.com\/s\/[\w-]+\?pwd=[a-zA-Z0-9]{4}$/.test(file.share)
   if(!attachment(file.download)||!Number.isSafeInteger(file.pages)||file.pages<=0||Object.keys(file).length!==3)return false
   const parts=new URL(file.download).pathname.match(/^\/(\d+)\/0\/1\/(ABUI[\w-]+\.pdf)$/)
   return !!parts&&file.preview==='https://'+parts[1]+'.s21i.faiusr.com/61/1/'+parts[2]
 }
 function edition(r){
   const e=r.edition
   if(!e||r.directory!=='rules'||!r.images||!r.shortcut||
      ![e.topic,e.host,e.world,e.domestic].every(text)||!pair(e.international)||
      !Array.isArray(e.videos)||!e.videos.length||!Array.isArray(e.versions)||!e.versions.length||
      ![e.awards,e.replays,e.guides,e.gallery,e.results].every(Array.isArray))return false
   const source=s=>validUrl(s,'rules')&&!/\.(pdf|docx?)(\?|$)/i.test(s)
   const all=[e.international,...e.videos,...e.replays,...e.gallery,...e.results]
   if(![...e.awards,...e.guides].every(v=>pair(v)&&(source(v[1])||attachment(v[1]))))return false
   return all.every(v=>pair(v)&&source(v[1]))&&
     e.versions.every(v=>Array.isArray(v)&&v.length===4&&versionFile(v[3])&&text(v[0])&&/^\d{4}-\d{2}-\d{2}$/.test(v[1])&&source(v[2]))&&
     new Set(e.versions.map(v=>v[2])).size===e.versions.length&&e.versions.at(-1)[2]===r.shortcut[1]
 }
 function chapter(e){
   return e&&Object.keys(e).every(key=>['name','url','seconds','other'].includes(key))&&
     text(e.name)&&/^https:\/\/www\.bilibili\.com\/video\/BV[a-zA-Z0-9]{10}\/(?:\?p=[1-9][0-9]*)?$/.test(e.url)&&
     Number.isSafeInteger(e.seconds)&&e.seconds>0&&(!('other' in e)||e.other===true)
 }
 for(const r of rows){
   if(!r||!Object.keys(r).every(k=>fields.includes(k))||r.public!==true||
      !text(r.id)||!/^item-[a-z0-9-]{1,65}$/.test(r.id)||byId.has(r.id)||ids.has(r.id)||
      !leaves.some(x=>x.id===r.directory)||![r.title,r.author,r.group,r.summary].every(text)||
      !Array.isArray(r.tags)||!r.tags.every(text)||!validUrl(r.url,r.directory)||urls.has(r.url)||
      ('downloads' in r&&(!Array.isArray(r.downloads)||!r.downloads.length||!r.downloads.every(v=>pair(v)&&attachment(v[1]))))||
      ('edition' in r&&!edition(r))||
      ('notice' in r&&!text(r.notice))||
      ('notes' in r&&(!Array.isArray(r.notes)||!r.notes.every(pair)))||
      ('images' in r&&(!Array.isArray(r.images)||!r.images.length||
       !r.images.every(x=>pair(x)&&/^[a-z0-9-]+\.(?:png|jpg)$/.test(x[0]))))||
      ('shortcut' in r&&(!pair(r.shortcut)||!validUrl(r.shortcut[1],r.directory)))||
      ('episodes' in r&&(!Array.isArray(r.episodes)||r.directory!=='courses'||!r.episodes.every(chapter)||
       r.episodes[0]?.url!==r.url||r.episodes[0]?.other||new Set(r.episodes.map(e=>e.url)).size!==r.episodes.length)))
      throw Error('Invalid public record '+r?.id)
   ids.add(r.id);urls.add(r.url)
 }
 for(const r of rows){
   if('related' in r&&(!Array.isArray(r.related)||new Set(r.related).size!==r.related.length||
     !r.related.every(id=>ids.has(id)&&id!==r.id)))throw Error('Broken related links for '+r.id)
 }
 return rows
}
