import {normalized,order} from './search.js?v=20261228a'

const storeKey='pfwiki.bookmarks.v1'
const oldKey='pfwiki.saved'
const format='pathfinder-wiki/bookmarks-v1'
const empty=()=>({format,folders:[],items:[]})
const blank=id=>({id,folder:'',note:'',pinned:false})
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9-]{1,100}$/.test(id)
const validFolder=s=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<=32&&
  !/[\u0000-\u001f]/.test(s)&&!['未分组','全部收藏'].includes(s)

// Use the video identifier and its part, not the position in a changing playlist.
export function episodeKey(url){
  const video=new URL(url)
  return 'episode-'+video.pathname.split('/')[2]+'-'+(video.searchParams.get('p')||1)
}
export function parseBookmarks(raw){
  const obj=JSON.parse(raw)
  if(Array.isArray(obj)&&obj.every(validId)){
    return {...empty(),items:[...new Set(obj)].map(blank)}
  }
  if(!obj||obj.format!==format||!Array.isArray(obj.folders)||!Array.isArray(obj.items)||
     !obj.folders.every(validFolder))throw Error('未知备份格式')
  const folders=[...new Set(obj.folders)]
  const ids=new Set(),items=[]
  for(const v of obj.items){
    if(!v||!validId(v.id)||typeof v.note!=='string'||v.note.length>500||
      typeof v.pinned!=='boolean'||!(v.folder===''||folders.includes(v.folder)))throw Error('无效的收藏条目')
    if(ids.has(v.id))continue
    ids.add(v.id)
    // Titles and URLs always come from the site's published catalogue.
    items.push({id:v.id,folder:v.folder,note:v.note,pinned:v.pinned})
  }
  return {format,folders,items}
}
export function mergeBookmarks(target,source){
  const ids=new Set(target.items.map(i=>i.id))
  const additions=source.items.filter(i=>!ids.has(i.id))
  target.folders=[...new Set([...target.folders,...source.folders])]
  target.items.push(...additions)
  return additions.length
}

// A filtered view may only move the IDs the reader selected. Undo also keeps
// their original order, pins and notes, including items from different folders.
export function moveBookmarks(data,ids,destination){
  if(destination!==''&&!validFolder(destination))throw Error('无效的收藏夹名称')
  const selected=new Set(ids)
  const moved=data.items.filter(item=>selected.has(item.id)&&item.folder!==destination)
    .map(item=>[item,item.folder])
  const created=destination!==''&&!data.folders.includes(destination)
  if(created&&moved.length)data.folders.push(destination)
  for(const [item] of moved)item.folder=destination
  return {count:moved.length,undo(){
    for(const [item,previous] of moved)item.folder=previous
    if(created&&!data.items.some(item=>item.folder===destination)){
      data.folders=data.folders.filter(name=>name!==destination)
    }
  }}
}

export function createBookmarks({byId,esc,icon,saveButton,notify,onChange,content,isView}){
  const dialog=document.getElementById('organize')
  const $=s=>document.querySelector(s)
  const sources=new Map()
  let data=empty(),folder=null,query='',kind='',sort='recent',issue=''
  const get=id=>data.items.find(i=>i.id===id)
  const name=id=>sources.get(id)?.name||'暂时无法加载的收藏'
  const indexFolders=()=>['',...data.folders]

  // Keep the legacy key untouched. Only a successful user edit writes the new backup format.
  function load(){
    try{
      const raw=localStorage.getItem(storeKey)??localStorage.getItem(oldKey)??'[]'
      data=parseBookmarks(raw)
      issue=''
    }catch(e){
      issue=e instanceof DOMException?'当前浏览器不允许保存收藏。':'原有收藏格式异常，已保留原始数据。'
    }
    if(folder&&!data.folders.includes(folder))folder=null
  }
  function init(){
    for(const r of byId.values()){
      const d=r.data
      const type=d?(d.episodes?'课程':['articles','thinking'].includes(r.parent)?'文章':r.parent==='rules'?'赛题':r.parent==='photos'?'图集':'资源'):'目录与页面'
      sources.set(r.id,{...r,type,source:d?.url,author:d?.author||byId.get(r.parent)?.name||'PathFinder Wiki'})
      if(d?.episodes)for(const ep of d.episodes){
        sources.set(episodeKey(ep.url),{type:'单集',name:ep.name,author:d.author+' · '+r.name,
          keywords:d.tags.join(' '),source:ep.url,course:r.id})
      }
    }
    load()
  }
  function commit(message,action){
    if(!issue){
      try{localStorage.setItem(storeKey,JSON.stringify(data))}
      catch{issue='浏览器未能保存更改。'}
    }
    onChange()
    notify(message+(issue?'，仅本页有效，请导出备份。':''),action)
  }
  function toggle(id){
    const index=data.items.findIndex(i=>i.id===id)
    if(index===-1){
      if(!sources.has(id))return
      data.items.unshift(blank(id))
      commit('已加入收藏',{label:'整理',run:()=>edit(id)})
    }else{
      const [removed]=data.items.splice(index,1)
      commit('已取消收藏',{label:'撤销',run:()=>{
        if(get(id))return
        if(!data.folders.includes(removed.folder))removed.folder=''
        data.items.splice(index,0,removed)
        commit('已恢复收藏')
      }})
    }
  }
  function show(title,body,ok,save){
    dialog.innerHTML=`<form id="organize-form">
      <div class="dialog-head"><h2 id="organize-title">${title}</h2>
        <button type="button" class="icon" data-dismiss aria-label="关闭">${icon('x')}</button></div>
      ${body}
      <p class="form-error" role="alert"></p>
      <div class="form-actions"><button type="button" class="quiet-button" data-dismiss>取消</button>
        <button type="submit" class="primary">${ok}</button></div></form>`
    dialog.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>dialog.close())
    const form=dialog.querySelector('form')
    const message=form.querySelector('.form-error')
    form.oninput=()=>{message.textContent=''}
    form.onsubmit=e=>{
      e.preventDefault()
      const error=save()
      if(error)message.textContent=error
      else dialog.close()
    }
    dialog.showModal()
    dialog.querySelector('input:not([hidden]),select,textarea,button[type=submit]')?.focus()
  }
  const folderField=(value='',hide=false)=>`<label class="field" id="folder-field" ${hide?'hidden':''}>收藏夹名称
    <input id="folder-name" maxlength="32" value="${esc(value)}" placeholder="例如，底盘设计" autocomplete="off"></label>`
  function folderError(value){
    if(!validFolder(value))return '请输入 1 至 32 个字符，避开“全部收藏”和“未分组”。'
    if(data.folders.includes(value))return '已有同名收藏夹，请换个名称。'
  }
  function manage(mode){
    const previous=folder
    if(mode==='remove'){
      const n=data.items.filter(i=>i.folder===previous).length
      show('删除收藏夹',`<p>删除「${esc(previous)}」后，${n} 条收藏会移到「未分组」，备注和置顶状态都会保留。</p>`,'删除收藏夹',()=>{
        data.folders=data.folders.filter(f=>f!==previous)
        for(const item of data.items)if(item.folder===previous)item.folder=''
        folder=null
        commit('已删除收藏夹，收藏内容已保留')
      })
      return
    }
    const rename=mode==='rename'
    show(rename?'重命名收藏夹':'新建收藏夹',folderField(rename?previous:''),rename?'保存':'创建',()=>{
      const next=$('#folder-name').value.trim()
      if(rename&&previous===next)return
      const err=folderError(next)
      if(err)return err
      if(rename){
        data.folders[data.folders.indexOf(previous)]=next
        for(const item of data.items)if(item.folder===previous)item.folder=next
      }else data.folders.push(next)
      folder=next;query='';kind=''
      commit(rename?'已更新名称':'已创建收藏夹')
    })
  }
  function destinationField(current){
    const options=indexFolders().map((f,i)=>`<option value="${i}" ${current===f?'selected':''}>${esc(f||'未分组')}</option>`).join('')
    const placeholder=current===undefined?'<option value="" disabled selected>选择目标收藏夹</option>':''
    return `<label class="field">移至收藏夹<select id="destination">${placeholder}${options}<option value="new">＋ 新建收藏夹</option></select></label>${folderField('',true)}`
  }
  function bindDestination(){
    $('#destination').onchange=e=>{
      $('#folder-field').hidden=e.target.value!=='new'
      if(!$('#folder-field').hidden)$('#folder-name').focus()
    }
  }
  function readDestination(){
    const choice=$('#destination').value
    if(choice==='')return {error:'请选择目标收藏夹。'}
    if(choice!=='new')return {target:indexFolders()[Number(choice)]}
    const target=$('#folder-name').value.trim()
    return {target,error:folderError(target)}
  }
  function edit(id){
    const item=get(id)
    if(!item||dialog.open)return
    show('整理收藏',`<p class="dialog-item">${esc(name(id))}</p>
      ${destinationField(item.folder)}
      <label class="field">我的备注<textarea id="my-note" maxlength="500" rows="4" placeholder="记下想重看的段落、时间点，或一个还没弄懂的问题。">${esc(item.note)}</textarea></label>
      <label class="pin-field"><input type="checkbox" id="keep-first" ${item.pinned?'checked':''}>置顶这条收藏</label>`,'保存',()=>{
      const {target,error}=readDestination()
      if(error)return error
      moveBookmarks(data,[id],target)
      item.note=$('#my-note').value.trim()
      item.pinned=$('#keep-first').checked
      if(folder!==null&&isView())folder=target
      commit('已保存到「'+(target||'未分组')+'」')
    })
    bindDestination()
  }
  function moveMany(){
    const rows=visibleItems()
    if(!rows.length||dialog.open)return
    const list=rows.map(item=>`<label><input type="checkbox" value="${item.id}">
      <span>${esc(name(item.id))}<small>${esc(item.folder||'未分组')} · ${esc(sources.get(item.id)?.author||'待恢复')}</small></span></label>`).join('')
    show('批量移动收藏',`<div class="batch-head">
      <label><input id="mark-all" type="checkbox">全选当前 ${rows.length} 条</label>
      <span id="chosen-count" role="status"></span></div>
      <div class="batch-list" role="group" aria-label="选择要移动的收藏">${list}</div>
      ${destinationField()}`,'移动',()=>{
      const ids=checked().map(box=>box.value)
      if(!ids.length)return '请至少选择一条收藏。'
      const {target,error}=readDestination()
      if(error)return error
      const original=data
      const move=moveBookmarks(data,ids,target)
      if(!move.count)return '选中的收藏都在这个收藏夹里了。'
      commit(`已将 ${move.count} 条移至「${target||'未分组'}」`,{label:'撤销',run:()=>{
        if(data!==original){notify('另一标签页已更新收藏，已保留最新状态。');return}
        move.undo()
        if(folder&&!data.folders.includes(folder))folder=null
        commit('已恢复原分组')
      }})
    })
    const all=$('#mark-all'),boxes=[...dialog.querySelectorAll('.batch-list input')]
    const checked=()=>boxes.filter(box=>box.checked)
    function updateCount(){
      const n=checked().length
      all.indeterminate=n>0&&n<boxes.length
      all.checked=n===boxes.length
      $('#chosen-count').textContent='已选 '+n+' 条'
      dialog.querySelector('button[type="submit"]').disabled=!n
    }
    all.onchange=()=>{for(const box of boxes)box.checked=all.checked;updateCount()}
    for(const box of boxes)box.onchange=updateCount
    updateCount()
    bindDestination()
  }
  function download(){
    const a=document.createElement('a')
    a.download='PathFinder-收藏夹-'+new Date().toISOString().slice(0,10)+'.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  async function importFile(file){
    if(!file)return
    try{
      if(file.size>5*1024*1024)throw Error()
      const incoming=parseBookmarks(await file.text())
      const additions=incoming.items.filter(i=>!get(i.id))
      const addedFolders=incoming.folders.filter(f=>!data.folders.includes(f))
      if(!additions.length&&!addedFolders.length){notify('没有需要新增的收藏或分组');return}
      if(!isView()||dialog.open)return
      show('导入收藏备份',`<p>将新增 ${addedFolders.length} 个收藏夹、${additions.length} 条收藏。重复的 ${incoming.items.length-additions.length} 条会跳过，保留本机的备注和分组。</p>`,'合并导入',()=>{
        const count=mergeBookmarks(data,incoming)
        folder=null;query='';kind=''
        commit('导入完成，新增 '+count+' 条收藏')
      })
    }catch{notify('导入失败，原收藏已保留。请选择本站导出的 JSON 备份。')}
  }
  function renderRow(item){
    const r=sources.get(item.id)
    const badge=`<span class="bookmark-type">${r?.type||'待恢复'}</span>`
    const heading=r?`<a href="${r.course?esc(r.source):'#/'+item.id}" ${r.course?'target="_blank" rel="noopener noreferrer"':''}>${esc(r.name)}${r.course?icon('outside'):''}</a>`:'资料暂不可用'
    const source=r?.source&&!r.course?`<a href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">原站${icon('outside')}</a>`:''
    return `<article class="bookmark-row">
      <div class="bookmark-body">
        <div class="bookmark-meta">${badge}${item.pinned?'<strong>置顶</strong>':''}<span>${icon('folder')}${esc(item.folder||'未分组')}</span></div>
        <h3>${heading}</h3>
        <p class="byline">${r?esc(r.author):'暂时无法匹配站内资料，已为你保留收藏和备注。'}</p>
        ${item.note?`<p class="my-note">${esc(item.note)}</p>`:''}
      </div>
      <div class="bookmark-actions">
        ${r?.course?`<a href="#/${r.course}">合集</a>`:source}
        <button class="edit-mark" data-edit="${item.id}">整理</button>
        ${saveButton({id:item.id,name:name(item.id)})}
      </div></article>`
  }
  function visibleItems(){
    const words=query.trim().split(/\s+/).map(normalized).filter(Boolean)
    const rows=data.items.filter(i=>{
      const r=sources.get(i.id)
      if(folder!==null&&i.folder!==folder)return false
      if(kind&&r?.type!==kind)return false
      const full=normalized([r?.name,r?.author,r?.keywords,i.note,i.folder].join(' '))
      return words.every(t=>full.includes(t))
    })
    if(sort==='oldest')rows.reverse()
    if(sort==='title')rows.sort((a,b)=>order.compare(name(a.id),name(b.id)))
    rows.sort((a,b)=>Number(b.pinned)-Number(a.pinned))
    return rows
  }
  function results(){
    const rows=visibleItems()
    $('#bookmark-count').textContent=rows.length+' 条收藏'
    $('#move-many').hidden=!rows.length||data.items.length<2
    let html=rows.map(renderRow).join('')
    if(!rows.length){
      if(query||kind)html='<div class="empty"><h2>没有匹配的收藏</h2><button data-organize="reset" class="quiet-button">清除筛选</button></div>'
      else if(!data.items.length)html=`<div class="empty">
        <h2>还没有收藏</h2><p>在目录、资料或单节课旁点书签，再点「整理」，就能选择收藏夹、加备注或置顶。</p>
        <a href="#/courses">浏览机械组课程${icon('arrow')}</a></div>`
      else html='<div class="empty"><h2>这里还没有收藏</h2><p>从全部收藏里点「整理」，就能把内容移进来。</p><button class="quiet-button" data-organize="all">查看全部收藏</button></div>'
    }
    $('#bookmark-list').innerHTML=html
  }
  function page(){
    const folders=[null,...indexFolders()]
    const tabs=folders.map((f,i)=>{
      const count=f===null?data.items.length:data.items.filter(item=>item.folder===f).length
      return `<button type="button" data-folder-index="${i}" aria-pressed="${f===folder}">${esc(f===null?'全部收藏':f||'未分组')}<span>${count}</span></button>`
    }).join('')
    const options=['目录与页面','课程','单集','文章','赛题','图集','资源'].map(t=>`<option ${kind===t?'selected':''}>${t}</option>`).join('')
    content.innerHTML=`<section class="bookmark-library" aria-label="个人收藏夹">
      <div class="privacy-info">${icon('info')}<span>仅保存在当前浏览器。换设备或清理浏览器数据前，请先导出备份。备份包含个人备注。</span></div>
      ${issue?`<p class="warning">${issue} 本次更改仅在当前页面有效，请先导出备份。</p>`:''}
      <div class="bookmark-tools">
        <label class="mark-search">${icon('search')}<input type="search" aria-label="搜索我的收藏" placeholder="搜收藏、作者或备注" value="${esc(query)}" maxlength="100" autocomplete="off"></label>
        <select id="mark-kind" aria-label="筛选收藏类型"><option value="">全部类型</option>${options}</select>
        <select id="mark-order" aria-label="收藏排序"><option value="recent">最新收藏</option><option value="oldest">最早收藏</option><option value="title">按标题</option></select>
      </div>
      <div class="folder-choices" role="group" aria-label="选择收藏夹">${tabs}<button class="new-folder" data-organize="create">＋ 新建收藏夹</button></div>
      <div class="bookmark-heading"><h2>${esc(folder===null?'全部收藏':folder||'未分组')}</h2>
        <span id="bookmark-count" role="status"></span>
        <button id="move-many" data-organize="move" hidden>批量移动</button>
        ${folder?'<button data-organize="rename">重命名</button><button data-organize="remove">删除收藏夹</button>':''}
      </div>
      <div id="bookmark-list"></div>
      <input type="file" hidden id="backup-input" accept=".json,application/json">
    </section>`
    $('#mark-order').value=sort
    $('#mark-order').onchange=e=>{sort=e.target.value;results()}
    $('#mark-kind').onchange=e=>{kind=e.target.value;results()}
    $('.mark-search input').oninput=e=>{query=e.target.value;results()}
    $('#backup-input').onchange=e=>{
      const file=e.target.files[0]
      e.target.value=''
      importFile(file)
    }
    results()
  }
  function handle(button){
    const d=button.dataset
    if(d.folderIndex!==undefined){
      folder=[null,...indexFolders()][Number(d.folderIndex)]
      page()
      $('[data-folder-index="'+d.folderIndex+'"]').focus({preventScroll:true})
    }
    if(d.edit)edit(d.edit)
    switch(d.organize){
      case 'create':case 'rename':case 'remove':manage(d.organize);break
      case 'move':moveMany();break
      case 'export':download();break
      case 'import':$('#backup-input').click();break
      case 'all':folder=null;query='';kind='';page();break
      case 'reset':query='';kind='';page();break
    }
  }
  window.addEventListener('storage',e=>{
    if(e.key!==storeKey&&e.key!==oldKey&&e.key!==null)return
    if(issue)return
    if(dialog.open){
      dialog.close()
      notify('另一标签页的收藏有变化，请重新打开整理窗口。')
    }
    load()
    onChange()
  })
  return {init,page,handle,toggle,has:id=>!!get(id),get count(){return data.items.length}}
}
