import {releases} from './updates.js?v=20261226a'
import {normalized} from './search.js?v=20261226a'

export const mailbox='3381146517@qq.com'

// Use the same destinations as the approved reading list.
export const credits=[
  ['机械组的公开课',[
    ['华科 HUSTROBOCON','hust'],['哈工大 RoboParty','hit'],['哈工程创梦之翼','heu'],['上工程 SUES 木鸢','sues']
  ]],
  ['设计与工程实践',[
    ['摸鱼斯基 · 结构设计','design-logic'],['传动机构','transmission'],['轻量化设计','lightweight'],
    ['诺丁汉大学联队 · 入队指南','nottingham'],['华南虎陈翀 · 项目设计流程','project']
  ]],
  ['学习与传承',[
    ['lumi · RC 工程与思维','lumi'],['Lain · LocoWiki','loco'],['厦大 RCS · 新生思训课','rcs'],
    ['胡一杨 · 结构与机械就业指导','rcs-mechanical'],['YY硕 · 工程师学习计划','yy-plan']
  ]],
  ['开源社区与索引',[
    ['RoboMaster 社区','rm-forum'],['Roma Club','roma'],['RoboWiki','robowiki'],['uwvwko-zzz · Robocon 开源档案','rc-index']
  ]]
]

const letter=[
  "我的机械设计是吃百家饭学起来的。",
  "我学的是机械，却也会去翻别人开源的电控代码。一台车到底用了几个电机？哪个负责抬升，哪个负责夹取？几个机构又是怎么配合的？顺着别人留下的程序、硬件清单和接线表，能一点点把这些问题串起来。",
  "谢谢那些愿意把课讲清楚的人，谢谢把图纸、程序和踩过的坑一起留下的队伍，也谢谢认真回答过一个小问题、愿意把自己的飞书知识库打开给别人看的人。我们可能从来没有见过，很多时候，你们就是教我学机械的学长学姐。",
  "我很羡慕那种一届带着一届做车的氛围。有人能告诉你先学什么，哪篇文章值得多看几遍，遇到问题又可以去哪里问。自己一路找过来，我才知道，这几句话能帮刚入门的人省下多少时间。",
  "所以我也想把这段路留下来。除了放上原文地址，我还想写清楚，当时我在做什么、哪里没想通、最后哪一段话或哪一张图帮到了我。",
  "如果有一天你也做出了自己的东西，愿意的话，请把你当初最希望有人告诉你的那件事写下来。也许下一届的人，正好在找它。"
]

export function filterReleases(query){
  const words=[],dates=[]
  for(const token of query.normalize('NFKC').trim().split(/\s+/)){
    const date=token.match(/^(?:(\d{4})[年./-])?(\d{1,2})[月./-](\d{1,2})日?$/)
    if(date)dates.push([date[1],date[2].padStart(2,'0'),date[3].padStart(2,'0')].filter(Boolean).join('-'))
    else if(/^\d{8}$/.test(token))dates.push(token.slice(0,4)+'-'+token.slice(4,6)+'-'+token.slice(6))
    else if(normalized(token))words.push(normalized(token))
  }
  if(!words.length&&!dates.length)return releases
  return releases.flatMap(r=>{
    if(!dates.every(date=>r.date.endsWith(date)))return []
    const [year,month,day]=r.date.split('-')
    const header=normalized(`${r.date} ${year}年${Number(month)}月${Number(day)}日 ${r.title}`)
    const changes=r.changes.filter(([label,detail])=>{
      const line=normalized(label+detail)
      return words.every(word=>header.includes(word)||line.includes(word))
    })
    return changes.length?[{...r,changes}]:[]
  })
}

export function community({esc,icon,ext,byId}){
  const mail=(subject,label)=>`<a href="mailto:${mailbox}?subject=${encodeURIComponent('PathFinder Wiki · '+subject)}">${label}</a>`
  function latest(){
    const first=releases[0]
    return `<a class="latest" href="#/updates"><span>${icon('clock')} 最近更新</span><time datetime="${first.date}">${first.date}</time><strong>${esc(first.title)}</strong>${icon('next')}</a>`
  }
  function about(){
    return `<article class="site-letter">
      <p class="opening">你好，我是 PathFinder。</p>
      <p>我在某不知名大学读大二，是一名 ROBOCON 机械队员。每次看到别人的车做出了很巧的动作，我就想知道它是怎么动起来的。我常常顺着图纸、代码和分享帖，一点点把它弄明白。</p>
      <p>我把自己看过的课、反复翻过的文章和用得上的工具放在这里，主要分享给机器人机械队员和结构工程师。如果你也刚入队，可以从<a href="#/courses">机械组的公开课</a>开始。我把想对一路上教过我的人说的话，写在了<a href="#/thanks">致谢</a>里。</p>
      <p>我会及时更新这个网站。每次新增资料、修正链接或调整功能，我都会在<a href="#/updates">更新记录</a>里写清楚改了什么。</p>
      <section class="contact-block">
        <h2>欢迎补充和提意见</h2>
        <p>有好课、好文章、开源项目想推荐，或发现链接失效、介绍有误，欢迎发邮件告诉我。附上原始链接和一句推荐理由就很好。</p>
        <div class="contact-line"><span>QQ 邮箱</span>${mail('资料推荐与意见反馈',mailbox)}
          <button class="quiet-button" id="copy-mail">复制邮箱</button>
        </div>
        <h3>隐私与署名</h3>
        <p>如果站内的图片、链接或文字涉及你的隐私，或有署名、授权方面的问题，请${mail('隐私与署名反馈','直接联系我')}，告诉我相关页面和希望调整的地方。我会尽快核实，及时修改或移除。</p>
      </section>
    </article>`
  }
  function thanks(){
    const sources=credits.map(([label,people])=>{
      const links=people.map(([title,id])=>{
        const url=byId.get('item-'+id)?.data?.url
        return url?ext(url,title):esc(title)
      })
      return `<div class="credit-line"><h3>${label}</h3><div>${links.join('')}</div></div>`
    }).join('')
    return `<article class="site-letter gratitude">
      ${letter.map((line,i)=>`<p${i?'':' class="opening"'}>${esc(line)}</p>`).join('')}
      <p class="signature-name">PathFinder</p>
      </article>
      <section class="credit-list"><h2>把我带到这里的人和社区</h2>
        <p>这里列出部分原作和社区入口，顺序不分先后。也谢谢每一个愿意把项目开源、把经验写下来的队伍。</p>
        ${sources}
      </section>
      <div class="outlinks"><a href="#/about">补充来源或更正署名${icon('next')}</a><a class="back-index" href="#/">返回知识索引</a></div>`
  }
  function updates(content,selected){
    const active=releases.find(r=>r.id===selected)||releases[0]
    content.innerHTML=`<section class="updates" aria-label="按发布时间排列">
      <label class="mark-search">${icon('search')}<input type="search" id="release-query" aria-label="筛选更新记录" placeholder="查找改动或日期，如「封面」「12月24日」" maxlength="100" autocomplete="off"></label>
      <div class="release-note"><p role="status"></p><button class="text-button" hidden>清除筛选</button></div>
      <div class="release-list"></div>
    </section>`
    const input=content.querySelector('#release-query')
    const clear=content.querySelector('.release-note button')
    const status=content.querySelector('.release-note p')
    const list=content.querySelector('.release-list')
    function render(){
      const records=filterReleases(input.value)
      const filtering=records!==releases
      const count=records.reduce((sum,r)=>sum+r.changes.length,0)
      status.textContent=filtering
        ?count?`在 ${records.length} 次更新中找到 ${count} 项改动`:'没有匹配的记录，可以换个关键词或日期。'
        :`共 ${records.length} 次更新。展开标题查看改动，点击条目跳转到对应页面。`
      clear.hidden=!filtering
      list.innerHTML=records.map(r=>{
        const lines=r.changes.map(([name,body,id])=>{
          const jump=id&&(!id.startsWith('item-')||byId.has(id))?`<a href="#/${id}">${esc(name)}${icon('arrow')}</a>`:esc(name)
          return `<li><strong>${jump}</strong><span>${esc(body)}</span></li>`
        })
        return `<details class="release" id="release-${r.id}" ${filtering||r===active?'open':''}>
         <summary><time datetime="${r.date}">${r.date}</time><strong>${esc(r.title)}</strong>
         <span>${r.id===releases[0].id?'最新 · ':''}${lines.length} 项</span>${icon('next')}</summary>
         <ul>${lines.join('')}</ul>
         <a class="release-link" href="#/updates/${r.id}">${icon('link')}${filtering?'查看这次更新的全部改动':'本次更新的独立链接'}</a>
        </details>`
      }).join('')
    }
    input.oninput=render
    clear.onclick=()=>{input.value='';render();input.focus()}
    render()
  }
  return {latest,about,thanks,updates}
}
