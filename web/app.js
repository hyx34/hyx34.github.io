import {events} from './events.js?v=20261228a'
import {community,mailbox} from './community.js?v=20261228a'
import {createBookmarks,episodeKey} from './bookmarks.js?v=20261228a'
import {reader} from './reading.js?v=20261228a'
import {byId,groups,leaves,extra,initial,order,buildSearch,crossLinks,validateLibrary} from './search.js?v=20261228a'
import {personal,topics,portals,destinations} from './index-data.js?v=20261228a'
const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch])
const paths={
 home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
 book:'M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 notebook:'M5 3h14v18H5z M3 7h4M3 12h4M3 17h4M10 8h6M10 12h5',
 file:'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6m-6 4h6',
 heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6z',
 cup:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7M17 5h4q0 7-5 7M12 14v6M7 21h10',
 tune:'M3 5h4m4 0h10M3 12h10m4 0h4M3 19h4m4 0h10M7 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 tool:'M20.5 7.4A6 6 0 0 1 13 15L7 21a2.85 2.85 0 0 1-4-4l6-6a6 6 0 0 1 7.6-7.6L13 7l4 4z',
 folder:'M3 5h7l2 2h9v13H3z M3 10h18',
 case:'M3 7h18v13H3z M8 7V4h8v3M3 12q9 4 18 0M12 13v3',
 bookmark:'M5 4Q5 3 7 3h10q2 0 2 2v16l-7-4-7 4z',
 clock:'M3 11a9 9 0 1 1 2 7M3 6v5h5M12 7v5l3 2',
 info:'M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0M12 11v5M12 7.5v.25',
 panel:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1zM9 4v16',
 menu:'M3 5h18M3 12h18M3 19h18',
 search:'M3 10a7.4 7.4 0 1 0 14.8 0 7.4 7.4 0 1 0-14.8 0M16 16l5 5',
 up:'M6 12l6-6 6 6M12 6v14',
 next:'m9 6 6 6-6 6',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 outside:'M6 18 18 6M6 6h12v12',
 link:'M10 13a5 5 0 0 0 7.5.5l3-3A5 5 0 0 0 13 4l-2 2M14 11a5 5 0 0 0-7.5-.5l-3 3A5 5 0 0 0 11 20l2-2',
 x:'M6 6l12 12M6 18 18 6',
 expand:'M7 9l5-5 5 5M7 15l5 5 5-5',
 fold:'M7 3l5 5 5-5M7 21l5-5 5 5',
 list:'M4 5h2M10 5h10M4 12h2M10 12h10M4 19h2M10 19h10',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 keyboard:'M2 5h20v14H2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8',
 github:'M12 1.5A10.5 10.5 0 0 0 8.7 22c.5.1.7-.2.7-.5v-2c-2.9.6-3.5-1.3-3.5-1.3-.5-1.2-1.2-1.5-1.2-1.5-1-.6.1-.6.1-.6 1 0 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 3 .8.1-.7.4-1.1.7-1.4-2.4-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1a10 10 0 0 1 5.3 0c2-1.3 2.9-1 2.9-1 .6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4.1-2.4 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5Z'
}
const icon=(name,fill=false)=>'<svg viewBox="0 0 24 24" class="ico '+name+'" aria-hidden="true" '+(fill||name==='github'?'fill="currentColor"':'fill="none"')+'><path d="'+paths[name]+'"/></svg>'
for(const el of $$('i[data-icon]'))el.outerHTML=icon(el.dataset.icon)
const key='pfwiki.'
function get(k,fallback){
  try{return JSON.parse(localStorage.getItem(key+k))??fallback}catch{return fallback}
}
function set(k,v){try{localStorage.setItem(key+k,JSON.stringify(v));return true}catch{return false}}
const body=document.body, q=$('#q'), main=$('#main'), side=$('#sidebar'), content=$('#content')
const mobile=matchMedia('(max-width: 800px)')
let layout=get('layout','rows')==='grid'?'grid':'rows', collapsed=get('collapsed',false)===true
let search=()=>[],alertTimer,warning='',selected=-1,current='',param='',scope='',origin='',started=false
let recent=[],expanded=new Set(['learn'])
function notify(message,action){
 const bar=$('#notification')
 clearTimeout(alertTimer)
 bar.textContent=message
 bar.hidden=false
 if(action){
   const button=document.createElement('button')
   button.textContent=action.label
   button.onclick=()=>{bar.hidden=true;action.run()}
   bar.append(button)
 }
 alertTimer=setTimeout(()=>{bar.hidden=true},action?6400:3200)
}
const link=(id,argument='')=>'#/'+id+(argument?'/'+encodeURIComponent(argument):'')
const searchLink=()=>link('search',param)+(scope?'?in='+scope:'')
const termOf=raw=>raw.trim().slice(0,110).replace(/[\uD800-\uDFFF]/gu,'\uFFFD')
const ext=(url,txt)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(txt)+icon('outside')+'</a>'
const itemLink=r=>'<a href="'+link(r.id)+'">'+esc(r.name)+'</a>'
const label=id=>byId.get(id)?.name||''
function readList(k){
 const a=get(k,[])
 return Array.isArray(a)?[...new Set(a)].filter(id=>byId.has(id)):[]
}
function button(cls,name,attrs,inner){
 return '<button class="'+cls+'" '+attrs+' title="'+esc(name)+'" aria-label="'+esc(name)+'">'+inner+'</button>'
}
function saveButton(r){
 const active=bookmarks.has(r.id),txt=(active?'取消收藏':'收藏')+' · '+r.name
 return button('icon save',txt,'data-save="'+r.id+'" aria-pressed="'+active+'"',icon('bookmark',active))
}
function remember(id){
 recent=[id,...recent.filter(a=>a!==id)].slice(0,36)
 set('recent',recent)
}
const bookmarks=createBookmarks({byId,esc,icon,saveButton,notify,onChange:refreshSaved,content,isView:()=>current==='saved'})
const info=community({esc,icon,ext,byId})
function refreshSaved(){
 if(current==='saved')bookmarks.page()
 else for(const el of $$('[data-save]')){
   const checked=bookmarks.has(el.dataset.save)
   const title=el.title.replace(/^(取消)?收藏/,checked?'取消收藏':'收藏')
   el.title=title
   el.setAttribute('aria-label',title)
   el.setAttribute('aria-pressed',String(checked))
   el.innerHTML=icon('bookmark',checked)
 }
 drawTree()
}
function sideState(open=false){
 body.classList.toggle('narrow',collapsed&&!mobile.matches)
 const drawer=mobile.matches&&open
 body.classList.toggle('drawer',drawer)
 $('#shade').hidden=!drawer
 const visible=mobile.matches?drawer:!collapsed
 side.inert=!visible
 main.inert=drawer
 $('#toggle').setAttribute('aria-expanded',visible)
 $('#toggle').innerHTML=icon(mobile.matches?(drawer?'x':'menu'):'panel')
 if(drawer)$('#pinned a')?.focus()
}
function toggleSide(){
 if(mobile.matches)sideState(!body.classList.contains('drawer'))
 else{collapsed=!collapsed;set('collapsed',collapsed);sideState()}
}
const viewModes=['','az','topics']
function drawTree(){
 const on=id=>id===current||(byId.get(current)?.kind==='entry'&&byId.get(current)?.parent===id)||(!id&&viewModes.includes(current))?' aria-current="page"':''
 const navLink=(id,name,i)=>'<a href="'+link(id)+'"'+on(id)+'>'+icon(i)+esc(name)+(id==='saved'&&bookmarks.count?'<small>'+bookmarks.count+'</small>':'')+'</a>'
 $('#pinned').innerHTML=personal.map(a=>navLink(...a)).join('')
 $('#info').innerHTML=extra.map(r=>navLink(r.id,r.name,r.icon)).join('')
 const active=byId.get(current)
 const ancestor=active?.kind==='entry'?byId.get(active.parent):active
 const section=ancestor?.parent||ancestor?.id||''
 $('#tree').innerHTML=groups.map(g=>{
  const open=expanded.has(g.id)
  return '<div class="branch '+(section===g.id?'here':'')+'"><div>'+navLink(g.id,g.name,g.icon)+
    button('icon',(open?'收起':'展开')+g.name,'data-fold="'+g.id+'" aria-expanded="'+open+'" aria-controls="sub-'+g.id+'"',icon('next'))+
    '</div><div class="sub" id="sub-'+g.id+'" '+(open?'':'hidden')+'>'+
    g.children.map(r=>'<a href="'+link(r.id)+'"'+on(r.id)+'>'+esc(r.name)+'</a>').join('')+'</div></div>'
 }).join('')
 const all=groups.every(g=>expanded.has(g.id))
 $('#expand').innerHTML=icon(all?'fold':'expand')
 $('#expand').title=all?'收起全部目录':'展开全部目录'
 $('#expand').setAttribute('aria-label',$('#expand').title)
 for(const a of $$('.topnav a')){
  const tab=['race','parts','tools','work'].includes(section)?section:'home'
  if(a.dataset.nav===tab)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
}
const digits=n=>String(n).padStart(2,'0')
const groupNum=g=>'<span class="num">'+digits(groups.indexOf(g)+1)+'</span>'
function toolsBar(){
 return '<div class="layout-controls">'+['rows','grid'].map((k,i)=>button('icon',i?'分栏视图':'列表视图','data-layout="'+k+'" aria-pressed="'+(k===layout)+'"',icon(i?'grid':'list'))).join('')+'</div>'
}
function hub(){
 const tabs=[['','分类索引'],['topics','按主题'],['az','A–Z']]
 const bar='<div class="rule"><nav class="tabs" aria-label="索引模式">'+tabs.map(([id,t])=>'<a href="'+link(id)+'" '+(current===id?'aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav>'+
 (current==='az'?'':toolsBar())+'</div>'
 let html=''
 if(!current){
  html='<div class="directory '+layout+'">'+groups.map(g=>'<section class="line"><h2>'+groupNum(g)+itemLink(g)+'</h2><div class="links">'+g.children.map(itemLink).join('')+'</div><a class="end" href="'+link(g.id)+'" aria-label="查看'+g.name+'">'+icon('next')+'</a></section>').join('')+'</div>'
 }else if(current==='topics'){
  html='<div class="directory '+layout+'">'+topics.map(([,name,items],i)=>'<section class="line topic"><h2><span class="num">'+digits(i+1)+'</span>'+esc(name)+'</h2><div class="links">'+items.map(id=>itemLink(byId.get(id))).join('')+'</div></section>').join('')+'</div>'
 }else{
  const letters=new Map()
  for(const r of [...groups,...leaves,...extra].sort((a,b)=>order.compare(a.name,b.name))){
   const c=initial(r.name)
   if(!letters.has(c))letters.set(c,[])
   letters.get(c).push(r)
  }
  const az=[...letters.keys()].sort()
  html='<div class="letters" aria-label="按拼音或英文首字母定位">'+[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>letters.has(c)?'<button data-letter="'+c+'">'+c+'</button>':'<span>'+c+'</span>').join('')+'</div>'+
   az.map(c=>'<section class="letter" id="letter-'+c+'"><h2>'+c+'</h2><div class="links">'+letters.get(c).map(itemLink).join('')+'</div></section>').join('')
 }
 content.innerHTML=(!current?info.latest():'')+bar+html
}
function entryList(rows,context=true){
 return '<div class="entry-list">'+rows.map((r,i)=>{
  const p=byId.get(r.parent)
  const where=context?(p?p.name:r.children?'栏目':'站点信息'):''
  const matched=current==='search'?read.matches(r,param):''
  return '<article class="entry'+(matched?' matched':'')+'"><a data-result="'+i+'" href="'+link(r.id)+'">'+icon(r.icon)+'<span class="result-name">'+esc(r.name)+(r.data?'<span class="byline">'+esc(r.data.author)+'</span>':'')+'</span>'+
  (where?'<small>'+esc(where)+'</small>':'')+icon('next')+'</a>'+saveButton(r)+matched+'</article>'
 }).join('')+'</div>'
}
const sectionTitle=(name,extra='')=>'<div class="section-title"><h2>'+name+'</h2>'+extra+'</div>'
const eventPages=events({esc,ext,icon,sectionTitle,saveButton})
const read=reader({eventPages,esc,icon,link,ext,itemLink,saveButton,episodeKey,sectionTitle,entryList})
function related(id){
 const sets=crossLinks(id)
 if(!sets.length)return ''
 return sectionTitle('关联目录','<a class="see-topics" href="#/topics">全部主题'+icon('next')+'</a>')+
  '<div class="paths">'+sets.map(({name,items})=>'<section><h3>'+esc(name)+'</h3><div>'+items.map(itemLink).join('')+'</div></section>').join('')+'</div>'
}
function detail(row){
 const entries=[...byId.values()].filter(r=>r.kind==='entry'&&r.parent===row.id)
 if(row.kind==='entry'){
   content.innerHTML=row.data.edition?eventPages.page(row):read.article(row)
   return
 }
 const sources=Object.hasOwn(portals,row.id)?portals[row.id]:[]
 const more=read.relevant(row.id)
 let html=''
 if(row.children){
   if(row.id==='race')html=eventPages.overview()
   if(row.id==='tools'||row.id==='work')html='<div class="story-links"><a href="#/wheel">Wheel Maker 底盘实验室 · V2.1.0 离线版'+icon('next')+'</a></div>'
   if(row.id==='learn')html='<div class="lanes"><a href="#/thinking"><strong>工程思维与成长</strong><span>入队、协作、职业选择与学习计划</span></a><a href="#/courses"><strong>机械教学</strong><span>跟着高校战队建模、选型和设计机构</span></a></div>'
   html+=sectionTitle('子目录','<span>'+row.children.length+' 项</span>')+entryList(row.children,false)
 }else if(row.id==='robocon'){
   html=eventPages.robocon()
 }else if(row.id==='robomaster'){
   html=eventPages.robomaster()
 }else if(row.id==='wheel'){
   html=eventPages.wheel()
 }else if(row.id==='programs'){
   html='<div class="lanes"><a href="#/wheel"><strong>Wheel Maker 底盘实验室</strong><span>V2.1.0 · 四种底盘的初步选型与工况对比 · 离线版</span></a></div>'
 }else if(row.id==='global'){
   html='<p class="evt-note">在各届专题查看 ABU 亚太赛东道主、国际赛视频和赛果。国内比赛的规则单独列出。</p><div class="story-links"><a href="#/robocon">按年份看专题</a><a href="#/rules">历届赛题与规则</a></div>'
 }else if(row.id==='about'){
   html=info.about()
 }else if(row.id==='thanks'){
   html=info.thanks()
 }else if(row.id==='updates'){
   info.updates(content,param)
   return
 }else if(entries.length){
   html=read.list(row.id,entries)
 }else if(!sources.length&&!more){
   html='<p class="placeholder">此目录暂未收录资料。</p>'
 }
 if(sources.length)html+=sectionTitle('站外入口')+'<div class="outlinks">'+sources.map(([name,url])=>ext(url,name)).join('')+'</div>'
 html+=more+related(row.id)
 const parent=byId.get(row.parent)
 if(parent?.children){
  const i=parent.children.indexOf(row)
  const neighbors=[parent.children[i-1],parent.children[i+1]]
  html+='<nav class="siblings" aria-label="相邻目录">'+neighbors.map((r,i)=>r?'<a href="'+link(r.id)+'"><small>'+(i?'下一项':'上一项')+'</small>'+esc(r.name)+'</a>':'<span></span>').join('')+'</nav>'
 }
 content.innerHTML=html
 if(row.id==='rules'||row.id==='photos')read.bindArchive(content)
}
function personalPage(){
 if(current==='saved'){bookmarks.page();return}
 content.innerHTML=sectionTitle('浏览记录 · '+recent.length,recent.length?'<button class="text-button" id="delete-history">清空记录</button>':'')+
  (recent.length?entryList(recent.map(k=>byId.get(k))):'<div class="empty"><h2>还没有浏览记录</h2><p>打开一个目录后，你可以从这里继续浏览。</p><a href="#/">浏览知识索引'+icon('arrow')+'</a></div>')
}

function outbound(text){
 return '<div class="outlinks">'+destinations.map(([id,name,url,key])=>{
   const u=new URL(url)
   if(text)u.searchParams.set(key,text)
   if(id==='github')u.searchParams.set('type','repositories')
   return ext(u.href,name)
 }).join('')+'</div>'
}
function paintSearch(){
 selected=-1
 const all=search(param)
 const categories=groups.filter(g=>all.some(r=>r.id===g.id||r.parent===g.id||byId.get(r.parent)?.parent===g.id))
 if(!categories.some(g=>g.id===scope))scope=''
 const rows=scope?search(param,scope):all
 const count=rows.length+' 个结果'
 const filter=categories.length>1?'<label class="scope"><select aria-label="筛选搜索栏目" id="filter"><option value="">全部栏目</option>'+categories.map(g=>'<option value="'+g.id+'" '+(scope===g.id?'selected':'')+'>'+esc(g.name)+'</option>').join('')+'</select></label>':''
 $('#spoken').textContent=count
 content.innerHTML=sectionTitle('站内结果 <span>'+count+'</span>',filter)+
  (rows.length?entryList(rows):'<div class="empty"><h2>没有匹配的目录或资料</h2><p>试试更短的词，或换个型号和简称。</p><a href="#/">返回知识索引'+icon('arrow')+'</a></div>')+
  sectionTitle('用同一个词继续搜索')+outbound(param)
}
function top(row){
 const home=viewModes.includes(current)
 const isFind=current==='search'
 const name=home?'机械与机器人知识库':row?.name||(isFind?'全站搜索':current==='saved'?'我的收藏':'最近浏览')
 document.title=(home?'PathFinder Wiki · '+name:name+' · PathFinder Wiki')
 const hierarchy=[]
 for(let p=byId.get(row?.parent);p;p=byId.get(p.parent))hierarchy.unshift(itemLink(p))
 $('#trail').hidden=home
 $('#trail').innerHTML=home?'':'<nav class="crumbs" aria-label="当前位置">'+['<a href="#/">知识索引</a>',...hierarchy,'<span>'+esc(name)+'</span>'].join(icon('next'))+'</nav>'
 const personalTools='<div class="backup-tools"><button class="quiet-button" data-organize="import" title="导入收藏夹备份">导入</button><button class="quiet-button" data-organize="export" title="导出收藏夹备份">导出备份</button></div>'
 const navActions=(row?saveButton(row):'')+button('icon','复制页面链接','id="share"',icon('link'))
 $('#title').innerHTML='<h1>'+esc(name)+'</h1>'+(home?'':current==='saved'?personalTools:navActions)
 $('#search-area').hidden=current==='saved'||current==='updates'
 $('#mission').hidden=!home
 $('#quick').hidden=!home
 $('#quick').innerHTML=home?'<span>快速访问</span>'+['courses','articles','thinking','robocon','motor','making'].map(id=>itemLink(byId.get(id))).join(''):''
 $('#page').classList.toggle('hub',home)
 $('#page').classList.toggle('searching',isFind)
 $('#page').classList.toggle('inside',!home&&!isFind)
}
function syncField(){
 $('#clear').hidden=!q.value
 $('#shortcut').hidden=!!q.value
}
function render(typing=false){
 const row=byId.get(current)
 if(!typing){
   if(row){
     remember(row.id)
     const p=row.kind==='entry'?byId.get(row.parent):row
     if(p.parent||p.children)expanded.add(p.parent||p.id)
   }
   q.value=current==='search'?param:''
 }
 syncField()
 top(row)
 drawTree()
 if(viewModes.includes(current))hub()
 else if(row)detail(row)
 else if(current==='search')paintSearch()
 else personalPage()
 if(warning)content.insertAdjacentHTML('afterbegin','<p role="status" class="warning">'+esc(warning)+'</p>')
}
function route(){
 const previous=current
 const [path,query]=location.hash.slice(1).split('?')
 const parts=path.replace(/^\//,'').split('/')
 if(parts[0]==='main'){
  if(!$('#title h1'))render()
  main.focus()
  return
 }
 current=parts[0]
 if(![...viewModes,'saved','history','search'].includes(current)&&!byId.has(current))current=''
 param='';scope=''
 if(current==='about'&&parts[1]==='contact')param='contact'
 if(current==='updates'&&/^[a-z0-9-]+$/.test(parts[1]||''))param=parts[1]
 if(current==='search'){
  try{param=termOf(decodeURIComponent(parts.slice(1).join('/')))}catch{}
  const requested=new URLSearchParams(query).get('in')
  if(groups.some(g=>g.id===requested))scope=requested
  if(!param)current=''
 }
 if(previous!=='search')origin=previous
 if(current!=='search')origin=current
 if($('#organize').open)$('#organize').close()
 if(!$('#notification button'))$('#notification').hidden=true
 render()
 sideState()
 if(current==='updates'&&param&&$('#release-'+param))$('#release-'+param).scrollIntoView({block:'start'})
 else if(current==='about'&&param==='contact')$('.contact-block').scrollIntoView({block:'center'})
 else window.scrollTo(0,0)
 if(document.activeElement===q)q.blur()
}
function doSearch(raw){
 if(!started)return
 const term=termOf(raw)
 if(!term){
  if(current==='search'){
   current=origin||''
   history.replaceState(null,'',link(current));param='';scope=''
   render(true)
  }
  syncField()
  return
 }
 const entering=current!=='search'
 if(entering){origin=current;current='search'}
 if(entering||param!==term)scope=''
 param=term
 if(entering)history.pushState(null,'',searchLink())
 else history.replaceState(null,'',searchLink())
 top()
 drawTree();syncField();paintSearch()
}
function focusSearch(){
 sideState()
 $('#search-area').hidden=false
 window.scrollTo(0,0)
 q.focus({preventScroll:true});q.select()
}
function clearSearch(){
 q.value='';doSearch('')
 focusSearch()
}
function moveSelection(step){
 const links=$$('[data-result]')
 if(!links.length)return
 if(selected>=0)links[selected]?.classList.remove('picked')
 selected=selected<0?(step===1?0:links.length-1):(selected+step+links.length)%links.length
 const a=links[selected];a.classList.add('picked')
 a.scrollIntoView({block:'nearest'})
 $('#spoken').textContent=a.innerText
}
function letterGo(c){
 const el=$('#letter-'+c)
 if(!el)return
 el.scrollIntoView({block:'start'})
 el.classList.remove('focus-letter')
 requestAnimationFrame(()=>el.classList.add('focus-letter'))
}
function shortcutHelp(){$('#help').showModal()}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a')
 if(a?.matches('.skip')){
   e.preventDefault();sideState();main.focus();return
 }
 if(a&&a.hash&&a.origin===location.origin&&a.pathname===location.pathname){
  sideState()
  if(a.hash===location.hash){
   if(current==='about'&&param==='contact')$('.contact-block').scrollIntoView({block:'center'})
   else if(current==='updates'&&param){
    if($('#release-query').value)info.updates(content,param)
    if(!$('#release-'+param))return
    $('#release-'+param).open=true
    $('#release-'+param).scrollIntoView({block:'start'})
   }else window.scrollTo(0,0)
   if(mobile.matches)main.focus({preventScroll:true})
  }
 }
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.jump!==undefined){
   const shelf=$('#shelf-'+d.jump)
   if(shelf){shelf.focus({preventScroll:true});shelf.scrollIntoView({block:'start'})}
   return
 }
 if(d.save){bookmarks.toggle(d.save);return}
 if(current==='saved'&&(d.edit||d.folderIndex!==undefined||d.organize)){bookmarks.handle(b);return}
 if(d.layout){
   layout=d.layout;set('layout',layout);hub();$('[data-layout="'+layout+'"]').focus({preventScroll:true});return
 }
 if(d.letter){letterGo(d.letter);return}
 if(d.fold){
   if(expanded.has(d.fold))expanded.delete(d.fold);else expanded.add(d.fold)
   drawTree()
   $('[data-fold="'+d.fold+'"]').focus({preventScroll:true});return
 }
 switch(b.id){
  case 'toggle':toggleSide();break
  case 'shade':sideState();$('#toggle').focus();break
  case 'expand':
    expanded=groups.every(g=>expanded.has(g.id))?new Set():new Set(groups.map(g=>g.id));drawTree();break
  case 'keys':shortcutHelp();break
  case 'close-help':$('#help').close();break
  case 'clear':clearSearch();break
  case 'find':focusSearch();break
  case 'up':window.scrollTo(0,0);break
  case 'copy-mail':
    try{await navigator.clipboard.writeText(mailbox);notify('已复制 QQ 邮箱')}
    catch{window.prompt('复制 QQ 邮箱',mailbox)}
    break
  case 'share':
    try{await navigator.clipboard.writeText(location.href);notify('已复制页面链接')}
    catch{window.prompt('复制此页面地址',location.href)}
    break
  case 'delete-history':
    if(confirm('清空当前浏览器里的访问记录？')){
      recent=[];set('recent',[]);personalPage()
    }
    break
 }
})
document.addEventListener('change',e=>{
 if(e.target.id==='other-lessons'){
   $('.chapters').classList.toggle('all',e.target.checked)
 }
 if(e.target.id==='filter'){
  scope=e.target.value;paintSearch();history.replaceState(null,'',searchLink())
  $('#filter')?.focus({preventScroll:true})
 }
})
$('#search').addEventListener('submit',e=>{
 e.preventDefault()
 if(selected>=0&&current==='search'){$('[data-result="'+selected+'"]')?.click();return}
 if(!q.value.trim()){focusSearch();return}
 doSearch(q.value);q.blur();window.scrollTo(0,0)
})
q.addEventListener('compositionend',()=>doSearch(q.value))
q.addEventListener('input',e=>{if(!e.isComposing)doSearch(q.value)})
q.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return
 if(e.key==='Escape'){
  e.preventDefault()
  if(q.value)clearSearch();else q.blur()
 }
 if(current==='search'&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
   e.preventDefault();moveSelection(e.key==='ArrowDown'?1:-1)
 }
})
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||$('#help').open||$('#organize').open||e.altKey)return
 if(e.key==='Escape'&&body.classList.contains('drawer')){sideState();$('#toggle').focus();return}
 const edit=e.target.matches('input,select,textarea')
 if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||(!edit&&e.key==='/')){
   e.preventDefault();focusSearch();return
 }
 if(edit||e.ctrlKey||e.metaKey)return
 if(e.key==='?')shortcutHelp()
 if(e.key==='[')toggleSide()
 if(e.key==='Escape'&&current==='search')clearSearch()
})
mobile.addEventListener('change',()=>sideState())
window.addEventListener('hashchange',()=>{if(started)route()})
window.addEventListener('storage',e=>{
 if(e.key===key+'recent'){recent=readList('recent');if(current==='history')personalPage()}
})
async function boot(){
 let library=[]
 try{
  const r=await fetch('./library.json?v=20261228a',{cache:'no-cache',signal:AbortSignal.timeout(8000)})
  if(!r.ok)throw Error('Failed to load')
  library=validateLibrary(await r.json())
 }catch{warning='资料列表暂时无法加载，目录仍可使用。'}
 search=buildSearch(library)
 bookmarks.init()
 recent=readList('recent')
 const typed=q.value
 started=true;route()
 if(typed){q.value=typed;doSearch(typed);q.focus()}
}
sideState()
boot()
