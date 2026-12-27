import {reading} from './index-data.js?v=20261227a'
import {byId,normalized} from './search.js?v=20261227a'

export function reader({esc,icon,link,ext,itemLink,saveButton,episodeKey,sectionTitle,entryList}){
 const notice='<p class="reading-note">这些课程和文章都是我的个人推荐，不分先后。同一系列沿用原作者的目录顺序。</p>'
 const noticeFor=id=>id==='rules'
   ?'<p class="reading-note">按国内主赛年份倒序排列。历届优先采用能核到的最高版本，未注明终版的保留官网日期或归档标记。参赛请复核组委会最新公告与答疑。部分旧站页面仅提供 HTTP。</p>'
   :id==='photos'
   ?'<p class="reading-note">图片直播和赛后精选分开收录。本站仅提供原相册入口，照片归原作者及各自权利人所有。旧站图集使用 HTTP，部分浏览器可能限制访问。</p>'
   :id==='making'
   ?'<p class="reading-note">加工渠道供新生查找，不分先后。商标与截图归各自权利人所有，活动条件以厂商当期页面为准。</p>'
   :notice
 const duration=s=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].slice(s>=3600?0:1).map(n=>String(n).padStart(2,'0')).join(':')
 const openLabel=d=>d.directory==='photos'?(d.url.includes('m.alltuu.com')?'进入直播相册':'打开图集'):
   d.directory==='rules'?(/\.pdf(?:\?|$)/i.test(d.url)?'规则 PDF':/\.doc(?:\?|$)/i.test(d.url)?'规则 DOC':
    d.url.includes('/sys-nr/')?'查找公告':'赛题概要'):d.episodes?'看首段':d.url.endsWith('.pdf')?'打开 PDF':d.url.includes('feishu.cn')?'在飞书打开':
       d.url.includes('zhihu.com')?'前往知乎':d.directory==='articles'?'阅读原文':'访问原站'
 const direct=d=>ext(d.url,openLabel(d))+(d.shortcut?ext(d.shortcut[1],d.shortcut[0]):'')
 const target=d=>d.episodes?'video':d.images?.[0]?.[0].includes('logo')?'logo':'pdf'
 function picture(d,thumb=false){
   const [file,label]=d.images[0]
   const dest=thumb?link(d.id):target(d)==='logo'?esc(d.url):'./media/'+file
   return '<a class="sample '+target(d)+'" href="'+dest+'" '+(thumb?'':'target="_blank" rel="noopener noreferrer"')+' aria-label="'+esc((thumb?'查看':target(d)==='logo'?'访问':'放大')+d.title)+'">'+
     '<img src="./media/'+file+'" decoding="async" alt="'+esc(d.title+' · '+label)+'"></a>'
 }
 function card(r){
   const d=r.data,count=d.episodes?.filter(p=>!p.other).length
   return '<article class="story'+(d.images?' illustrated '+target(d):'')+'">'+(d.images?picture(d,true):'')+
     '<div class="story-body"><div class="signature">'+esc(d.author)+'</div><h3>'+itemLink(r)+'</h3>'+
     '<p>'+esc(d.summary)+'</p>'+(d.notice?'<small>'+esc(d.notice)+'</small>':'')+
     '<div class="story-links"><a href="'+link(r.id)+'">'+(count?'课程目录 · '+count+' 节':d.directory==='making'?'说明与截图':'查看导读')+icon('next')+'</a>'+direct(d)+'</div></div>'+
     saveButton(r)+'</article>'
 }
 function raceHome(){
   const all=[...byId.values()].filter(r=>r.kind==='entry')
   const seasons=all.filter(r=>r.parent==='rules')
   const photos=all.filter(r=>r.parent==='photos')
   const lanes='<div class="lanes"><a href="#/rules"><strong>历届赛题与规则</strong><span>'+
     (seasons.length?seasons.length+' 届主赛 · 按年份查规则与版本':'按年份查规则与版本')+'</span></a>'+
     '<a href="#/photos"><strong>图片直播与赛场图集</strong><span>'+
     (photos.length?photos.length+' 个相册 · ':'')+'看整车、机构和装配细节</span></a></div>'
   const picks=[seasons[0],photos[0]].filter(Boolean)
   return lanes+(picks.length?sectionTitle('快速查看')+picks.map(season).join(''):'')
 }
 function season(r){
   const d=r.data, peer=d.related?.[0]&&byId.get(d.related[0])
   const [heading,edition]=d.title.split(' · ')
   const line=d.title.endsWith(' · 赛题概要')?'最终规则待核':edition
   const same=peer?'<a href="'+link(peer.id)+'">'+(d.directory==='photos'?'同届赛题':'同届照片')+icon('next')+'</a>':''
   const hint=d.url.includes('/sys-nr/')?'在公告列表中查找 2026-06-01 发布的《武林探秘》V6。':d.summary
   return '<article class="season" data-season="'+r.id+'"><div><h3><a href="'+link(r.id)+'">'+esc(heading)+
     '</a><span>'+esc(line)+'</span></h3><p>'+esc(hint)+'</p><div class="story-links">'+direct(d)+same+'</div></div>'+saveButton(r)+'</article>'
 }
 function bindArchive(content){
   const filter=content.querySelector('#season-filter')
   if(!filter)return
   const items=[...content.querySelectorAll('[data-season]')].map(el=>{
     const d=byId.get(el.dataset.season).data
     return [el,normalized([d.title,d.summary,...d.tags].join(' '))]
   })
   const update=()=>{
     const terms=filter.value.split(/\s+/).map(normalized).filter(Boolean)
     let visible=0
     for(const [el,words] of items){
       el.hidden=!terms.every(t=>words.includes(t))
       if(!el.hidden)visible++
     }
     for(const el of content.querySelectorAll('.shelf')){
       el.hidden=!el.querySelector('.season:not([hidden])')
       el.querySelector('.season-count').textContent=el.querySelectorAll('.season:not([hidden])').length+' 项'
       const jump=content.querySelector('[data-jump="'+el.id.slice(6)+'"]')
       if(jump)jump.hidden=el.hidden
     }
     content.querySelector('#season-result').textContent=visible?visible+' / '+items.length+' 项':'没有匹配项'
     content.querySelector('#season-reset').hidden=!filter.value
   }
   filter.addEventListener('input',update)
   content.querySelector('#season-reset').addEventListener('click',()=>{filter.value='';update();filter.focus()})
   update()
 }
 function list(id,rows){
   const race=id==='rules'||id==='photos'
   const filter=race?'<div class="season-find"><input type="search" id="season-filter" aria-label="筛选本页" placeholder="年份、赛题或机构">'+
     '<button id="season-reset" type="button" hidden>重置</button><output id="season-result" aria-live="polite"></output></div>':''
   const other=race?'<nav class="rc-nav" aria-label="主赛资料"><a href="#/robocon">ROBOCON 主赛</a>'+
     (id==='rules'?'<a href="#/photos">图片直播与赛场图集':'<a href="#/rules">历届赛题与规则')+icon('next')+'</a></nav>':''
   const groups=new Map()
   for(const r of rows){
     const title=r.data.group
     if(!groups.has(title))groups.set(title,[])
     groups.get(title).push(r)
   }
   const groupsNav=groups.size<=1?'':'<nav class="jump" aria-label="跳到专题">'+[...groups.keys()].map((t,i)=>'<button type="button" data-jump="'+i+'">'+esc(t.split(' · ')[0])+'</button>').join('')+'</nav>'
   return other+noticeFor(id)+filter+groupsNav+[...groups.entries()].map(([t,items],i)=>
     '<section class="shelf" id="shelf-'+i+'" tabindex="-1">'+sectionTitle(esc(t),'<span class="season-count">'+items.length+(id==='courses'?' 套':' 项')+'</span>')+items.map(race?season:card).join('')+'</section>').join('')
 }
 function episodes(parts){
   const n=parts.filter(e=>!e.other).length
   const toggle=n!==parts.length?'<label class="show-all"><input type="checkbox" id="other-lessons">显示全部 '+parts.length+' 节</label>':''
   return '<section class="lessons">'+sectionTitle('分集目录 <span>'+n+' 节机械课</span>',toggle)+
     '<ol class="chapters">'+parts.map((e,i)=>'<li'+(e.other?' class="other"':'')+'>'+
       '<a href="'+esc(e.url)+'" target="_blank" rel="noopener noreferrer"><span class="num">'+String(i+1).padStart(2,'0')+'</span>'+
       '<span>'+esc(e.name)+(e.other?'<small>其他方向</small>':'')+'</span><time datetime="PT'+e.seconds+'S">'+duration(e.seconds)+'</time>'+icon('outside')+'</a>'+saveButton({id:episodeKey(e.url),name:e.name})+'</li>').join('')+'</ol></section>'
 }
 function preview(d){
   return '<div class="plates">'+d.images.slice(1).map(([file,caption])=>'<figure><a href="./media/'+file+'" target="_blank" rel="noopener noreferrer"><img src="./media/'+file+'" alt="'+esc(caption)+'" loading="lazy"></a><figcaption>'+esc(caption)+' · 点击查看原图</figcaption></figure>').join('')+'</div>'
 }
 function article(row){
   const d=row.data
   const media=d.images&&target(d)!=='logo'
   const heading='<div class="reader-head'+(media?' with-'+target(d):'')+'"><div>'+
     (d.images&&!media?picture(d):'')+
     '<p class="signature">'+esc(d.author)+'</p><p class="lead">'+esc(d.summary)+'</p>'+
     '<div class="story-links">'+direct(d)+'</div>'+(d.notice?'<p class="access">'+esc(d.notice)+'</p>':'')+'</div>'+
     (media?'<figure>'+picture(d)+'<figcaption>'+esc(d.images[0][1])+'</figcaption></figure>':'')+'</div>'
   const notes=(d.notes||[]).map(([title,body])=>'<div class="reading-point"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p></div>').join('')
   return heading+notes+(d.episodes?episodes(d.episodes):'')+(d.images?.length>1?preview(d):'')+
     (d.related?sectionTitle(d.id==='item-nottingham'?'机械组入门教程 · 原系列顺序':'关联阅读')+entryList(d.related.map(id=>byId.get(id))):'')+
     noticeFor(d.directory)+'<a class="back-index" href="'+link(row.parent)+'">返回'+esc(byId.get(row.parent).name)+'</a>'
 }
 function relevant(id){
   const found=(reading[id]||[]).map(slug=>byId.get('item-'+slug)).filter(Boolean)
   return found.length?sectionTitle('相关资料','<span>来自站内推荐</span>')+entryList(found):''
 }
 function matches(row,query){
   const d=row.data
   if(!d?.episodes||!query.trim())return ''
   const words=query.trim().split(/\s+/).map(normalized).filter(x=>x.length>1)
   const parts=d.episodes.filter(p=>words.some(w=>normalized(p.name).includes(w)||normalized(p.url.split('/')[4])===w))
   if(!parts.length)return ''
   const links=parts.map(e=>ext(e.url,(e.other?'原合集其他方向 · ':'')+e.name))
   return '<div class="match-links">'+links.slice(0,2).join('')+(links.length>2?'<details><summary>另有 '+(links.length-2)+' 节匹配</summary>'+links.slice(2).join('')+'</details>':'')+'</div>'
 }
 return {list,article,relevant,matches,raceHome,bindArchive}
}
