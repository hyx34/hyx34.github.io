import {byId} from './search.js?v=20261229a'
import {mailbox} from './community.js?v=20261229a'

export function events({esc,ext,icon,sectionTitle,saveButton}){
 const curc='https://www.curc.cn/'
 const rc='https://www.robocon.org.cn/'
 const rm='https://www.robomaster.com/zh-CN/robo/rm'
 const qa='https://qa.robocon.org.cn/'
 const sources=[['CURC-RCer · 官方 B 站','https://space.bilibili.com/3546924323965268'],['风雅荷 · B 站','https://space.bilibili.com/18693619'],['风雅荷 · 视频合集','https://space.bilibili.com/18693619/lists/4368']]
 const outside=items=>'<div class="story-links">'+items.map(([label,url])=>ext(url,label)).join('')+'</div>'
 const annual=()=>[...byId.values()].filter(r=>r.data?.edition)
 const year=r=>r.id.slice(-4)
 const label=r=>year(r)+' '+r.data.edition.topic
 const inside=(id,title)=>`<a href="#/${id}">${esc(title)}${icon('next')}</a>`
 const basic=(headline,copy)=>`<div class="evt-intro"><h2>${headline}</h2><p>${copy}</p></div>`
 const quote=()=>`<figure class="evt-quote"><a href="./media/lu-2024.jpg" target="_blank" rel="noopener noreferrer"><img src="./media/lu-2024.jpg" loading="lazy" alt="陆老师手写题词，点击查看原图"></a><figcaption><blockquote>已举办了23届的全国大学生机器人大赛 ROBOCON 为国家培养了大量工程技术人才<br>让我们一起把大赛办得更好！</blockquote>陆老师 · 2024 年 7 月 13 日 · 据站主提供的题词原图</figcaption></figure>`
 const seasonsNav=current=>`<nav class="evt-tabs" aria-label="切换赛季">${annual().map(r=>`<a href="#/${r.id}" ${current===r.id?'aria-current="page"':''}>${esc(label(r))}</a>`).join('')}<a href="#/rules">全部年份</a></nav>`
 const picture=r=>{
   const d=r.data, e=d.edition, [src,credit]=d.images[0]
   const clip=year(r)==='2026'?e.videos[1]:e.videos[0]
   return `<figure class="evt-cover"><a href="${esc(clip[1])}" target="_blank" rel="noopener noreferrer" aria-label="观看${esc(label(r))}国际赛规则视频"><img src="./media/${src}" alt="${esc(label(r))} · ${esc(credit)}"></a><figcaption>${esc(credit)} · 点击看原片</figcaption></figure>`
 }
 function overview(){
   return basic('中国青年工程师的摇篮','这是我对全国大学生机器人大赛的理解。一张图纸交给加工厂，装起来才知道扳手伸不进去。第一次联调，才发现机械限位和电控零点差了一截。能在大学里和队友一起把这些问题解决，这就是我推荐这两项比赛的原因。')+
    `<p class="evt-note">全国大学生机器人大赛（CURC）官网将 ROBOCON 和 RoboMaster 并列为两项顶级赛事。大赛已进入中国高等教育学会发布的全国普通高校学科竞赛评估体系。</p>
    <div class="lanes"><a href="#/robocon"><strong>ROBOCON · 一年一道新题</strong><span>读赛题、看双车协作，了解国内选拔和亚太赛。</span></a><a href="#/robomaster"><strong>RoboMaster · 一支机器人战队</strong><span>从工程机器人的一次抓取，看清机械、电控、视觉怎样配合。</span></a></div>`+
    outside([['全国大学生机器人大赛官网',curc],['ROBOCON 官网',rc],['RoboMaster 官网',rm]])+quote()
 }
 function robomaster(){
   return basic('RoboMaster · 把整支战队带上场','大疆打造的机甲大师高校系列赛，是全国大学生机器人大赛的两项顶级赛事之一。超级对抗赛（RMUC）里有不同兵种，机械结构、嵌入式控制、感知和导航都要在同一场比赛里经受考验。')+
     basic('我最推荐机械新生看工程机器人','看一次抓取，再把录像倒回去。车停偏了，末端怎样找正？机械臂伸到最远时，底盘还能不能稳住？拿着这些问题去社区找同一支队伍的开源图纸，能学到一整套设计取舍。')+
     outside([['RMUC 赛事介绍',rm],['大疆创新官网','https://www.dji.com/cn'],['全国大学生机器人大赛',curc]])+
     '<div class="story-links">'+inside('race','回到竞赛总览')+inside('wheel','底盘初步选型')+'</div>'
 }
 function robocon(){
   const recent=annual()
   return basic('ROBOCON · 每年都要重新读题','2025 年在篮球场上较量，2026 年就要琢磨怎样越过台阶。机械队员最难得的训练，是把一段赛题变成能反复完成的动作，再和队友把两台机器人调到一起。这里按国内主赛年份整理，第一次来可以先看规则动画。')+
    `<div class="evt-pair"><div><h3>CURC 与国内主赛</h3><p>CURC 指全国大学生机器人大赛，旗下有 ROBOCON 和 RoboMaster。国内 ROBOCON 主赛选拔冠军队代表中国参加亚太赛。此外还有专项赛。</p></div><div><h3>ABU ROBOCON · 亚太赛</h3><p>由亚太广播联盟发起。每年由当届东道主围绕新主题设计任务。国内标题、规则和修订号可能与国际赛不同，国内备赛以国内公告为准。</p></div></div>`+
    outside([['全国大赛介绍',curc],['国内官网',rc],['2027 国内规则问答 · 登录入口',qa],['亚太赛介绍','https://aburobocon2027.id/about/']])+
    '<div class="outlinks evt-access">'+ext('https://hyx34.github.io/robocon-archive/?track=主赛&type=机械','RC 机械开源图鉴')+inside('rules','历届赛题')+inside('photos','图片直播与赛场图集')+'</div>'+
    sectionTitle('按赛季进入',inside('rules','全部赛题'))+
    recent.map(r=>seasonCard(r)).join('')+
    `<div class="story-links">${inside('rules','2002 年以来的赛题')}${inside('race','竞赛总览')}</div>`+
    sectionTitle('视频从哪里找')+'<p class="evt-note">CURC-RCer 发布赛事内容。风雅荷整理了多届规则动画、中英字幕和比赛录像，推荐给第一次看比赛的同学。</p>'+outside(sources)+quote()
 }
 function seasonCard(r){
   const d=r.data,e=d.edition
   const [version,,,file]=e.versions.at(-1)
   const pdf=file.download?ext(file.download,version.startsWith('V')?'下载 '+version+' PDF':'下载规则 PDF'):''
   return `<article class="season evt-row" data-season="${r.id}"><div><h3><a href="#/${r.id}">${esc(label(r))}</a><span>第 ${Number(year(r))-2001} 届</span></h3><p>国际赛出题与主办地 · ${esc(e.host)}</p><div class="story-links">${inside(r.id,'赛季专题')}${pdf}${ext(d.shortcut[1],d.shortcut[0])}${ext(e.videos[0][1],'规则视频')}${d.related?inside(d.related[0],'同届照片'):''}</div></div>${picture(r)}${saveButton(r)}</article>`
 }
 function page(r){
   const d=r.data,e=d.edition
   const [latest,,,currentFile]=e.versions.at(-1)
   const latestLinks=currentFile.download?[[latest.startsWith('V')?'下载 '+latest+' PDF':'下载规则 PDF',currentFile.download]]:[]
   const blocks=['国内规则','规则视频','比赛影像','获奖与排名']
   const photo=d.related?.[0]&&byId.get(d.related[0])
   const section=(i,body)=>`<section class="evt-block" tabindex="-1" id="shelf-${i}">${sectionTitle(blocks[i])}${body}</section>`
   const dates=[...e.versions].reverse().map(([name,date,url,file],i)=>{
     const actions=file.share?ext(file.share,'公告所附网盘'):
       ext(file.preview,'在线预览')+ext(file.download,'下载 PDF')
     return `<div class="evt-version" role="group" aria-label="${esc(name)}">
       <div><b>${esc(name)}</b>${ext(url,'原公告')}</div>
       <p><time datetime="${date}">${date}</time>${file.share?' · 百度网盘':' · '+file.pages+' 页'}${i===0?' · 本页最新':''}</p>
       <div class="evt-actions">${actions}</div>
     </div>`
   }).join('')
   return seasonsNav(r.id)+
     `<div class="evt-hero"><div><strong>国际赛出题与主办地 · ${esc(e.host)}</strong><p>${esc(d.summary)}</p>${outside([[year(r)==='2026'?'国内比赛通知':year(r)==='2027'?'国内赛事官网':'国内年度页',d.url],e.international,...latestLinks])}</div>${picture(r)}</div>
     <nav class="jump" aria-label="赛季目录">${blocks.map((t,i)=>`<button type="button" data-jump="${i}">${t}</button>`).join('')}</nav>`+
     section(0,`<p class="evt-note">${esc(d.notice)} 公告打不开时，可直接预览或下载组委会的 PDF。${Number(year(r))<2026?' 旧站使用 HTTP，部分浏览器可能限制访问。':''}</p><div class="evt-versions">${dates}</div>${outside(e.guides)}`)+
     section(1,'<p class="evt-note">风雅荷整理的 ABU 国际赛视频。先看动画理解场地与动作，再查国内版规则。</p>'+outside(e.videos))+
     section(2,(e.replays.length?outside(e.replays):'<p class="evt-note">本届赛事尚未举行，暂时没有比赛回放和图片直播。</p>')+
       (photo?`<div class="story-links">${inside(photo.id,photo.name)}${ext(photo.data.url,year(r)==='2026'?'直达直播相册':'打开赛场图集')}${saveButton(photo)}</div>`:'')+
       outside(e.gallery))+
     section(3,`<div class="evt-pair"><div><h3>国内主赛 · 竞技赛</h3><p>${esc(e.domestic)}</p>${outside(e.awards)}</div><div><h3>ABU 亚太赛</h3><p>${esc(e.world)}</p>${outside(e.results)}</div></div>`)+
     sectionTitle('继续查找')+outside(sources)+`<div class="story-links">${inside('robocon','ROBOCON 主赛')}${inside('rules','历届赛题')}${inside('photos','全部相册')}</div>`
 }
 function wheel(){
   return `<div class="evt-tool"><div><small>PATHFINDER　/　V2.1.0　·　电脑离线版</small><h2>Wheel Maker 底盘实验室</h2><p>给还在画第一版底盘的机械队员。填入整车质量、轮径、重心和目标工况，对比不同轮组的速度和逐轮扭矩需求。</p><p>麦克纳姆轮　·　三轮全向　·　四轮全向　·　四轮舵轮</p><a class="evt-download" download href="./wheel-maker-v2.1.0.zip">下载离线版　ZIP · 2.93 MB</a></div></div>
    <p class="evt-note">解压后，用电脑上的 Edge 或 Chrome 打开 Wheel-Maker-V2.1.0.html。选型、工况对比、三维演示、正逆解算和 CSV 导出均可离线使用。外部参考资料需联网。</p>`+
    sectionTitle('原作与参考')+
    `<div class="evt-pair"><div><h3>诺丁汉大学联队 · AIM</h3><p>四轮舵轮评估思路参考俣琦分享的 Wheel_Maker。原工程使用 MATLAB，原帖注明 CC BY-NC-SA 4.0。</p>${outside([['RM 论坛原帖','https://bbs.robomaster.com/article/1884011'],['GitHub 原工程','https://github.com/1647096059/Wheel_Maker']])}</div>
    <div><h3>可爱王一鸣 · 星舰课堂</h3><p>底盘解算的图示和动态讲解风格参考《运动控制 第二集 底盘解算》。想理解轮速如何分解，推荐看原视频。</p>${outside([['星舰课堂原视频','https://www.bilibili.com/video/BV1KD1BzQEkV/']])}</div></div>
    <p class="evt-note">这是我整理的离线版，用于底盘初步计算。实际轮地附着、温升和承载能力仍需实测。感谢原作者公开分享。如有侵权、署名或隐私问题，欢迎随时联系 <a href="mailto:${mailbox}">${mailbox}</a>，我会尽快核实处理。</p>`
 }
 return {overview,robomaster,robocon,seasonCard,page,wheel}
}
