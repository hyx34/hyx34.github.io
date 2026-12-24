import {reading} from './index-data.js?v=20261224c'
import {byId,normalized} from './search.js?v=20261224c'

export function reader({esc,icon,link,ext,itemLink,saveButton,episodeKey,sectionTitle,entryList}){
 const notice='<p class="reading-note">这些课程和文章都是我的个人推荐，不分先后。同一系列沿用原作者的目录顺序。</p>'
 const noticeFor=id=>id==='making'
   ?'<p class="reading-note">加工渠道供新生查找，不分先后。商标与截图归各自权利人所有，活动条件以厂商当期页面为准。</p>'
   :notice
 const duration=s=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].slice(s>=3600?0:1).map(n=>String(n).padStart(2,'0')).join(':')
 const openLabel=d=>d.episodes?'看首段':d.url.endsWith('.pdf')?'打开 PDF':d.url.includes('feishu.cn')?'在飞书打开':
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
 function list(id,rows){
   const groups=new Map()
   for(const r of rows){
     const title=r.data.group
     if(!groups.has(title))groups.set(title,[])
     groups.get(title).push(r)
   }
   const groupsNav=groups.size<=1?'':'<nav class="jump" aria-label="跳到专题">'+[...groups.keys()].map((t,i)=>'<button type="button" data-jump="'+i+'">'+esc(t.split(' · ')[0])+'</button>').join('')+'</nav>'
   return noticeFor(id)+groupsNav+[...groups.entries()].map(([t,items],i)=>
     '<section class="shelf" id="shelf-'+i+'" tabindex="-1">'+sectionTitle(esc(t),'<span>'+items.length+(id==='courses'?' 套':' 项')+'</span>')+items.map(card).join('')+'</section>').join('')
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
 return {list,article,relevant,matches}
}
