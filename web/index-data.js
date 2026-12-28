// Navigation only. Library entries are kept separately from this directory.
export const sections=[
  ['learn','学习路线','book','入门 自学 推荐 课程 学习路径',[
    ['courses','推荐课程','视频 网课 公开课 B站 bilibili'],
    ['articles','推荐文章','精选文章 教程 博客 技术文章 机械教学'],
    ['thinking','工程思维与成长','思想 工程师 思维 学习计划 职业 就业 指导'],
    ['forums','论坛与社区','讨论 问答 交流'],
    ['wikis','开放知识库','飞书 wiki 个人知识库 文档'],
    ['journey','我的学习路径','个人经历 成长 时间线 笔记']
  ]],
  ['lessons','教学知识库','notebook','教学 讲义 机械设计',[
    ['basics','机械基础','机械原理 受力 力矩 扭矩 功率 转速 运动学'],
    ['transmission','机械传动','齿轮 齿条 减速器 同步带 链传动 丝杆'],
    ['shaft','轴系与支承','轴承 联轴器 支撑 导轨 滑块'],
    ['chassis','底盘设计','舵轮 四舵轮 麦轮 麦克纳姆 全向轮 轮组 底盘 轮足'],
    ['mechanisms','执行机构','机械臂 夹爪 手爪 龙门 升降 上台阶 抬升 吸盘 取放'],
    ['fluid','气动与液压','气缸 电磁阀 气路 气泵'],
    ['fabrication','加工与装配','公差 配合 加工工艺 数控 铣削 材料 CNC 3D打印 钣金']
  ]],
  ['race','竞赛开源','cup','比赛 大学生机器人 赛事 竞赛总览 开源 档案 中国青年工程师的摇篮 CURC 陆老师 题词',[
    ['robocon','ROBOCON 主赛','rc 主赛 r1 r2 br tr 双车 图纸 机械 整车 电控 开源 档案 亚太赛 CURC ABU 规则问答 风雅荷 CURC-RCer B站 陆老师'],
    ['rules','历届赛题与规则','rc robocon 主赛 赛题合集 规则 历届 真题 主题 赛规 版本 下载'],
    ['photos','图片直播与赛场图集','rc robocon 图片直播合集 图库 赛场 照片 车图 特写 相册'],
    ['special','ROBOCON 专项赛','rc 狗赛 四足 机器马术 轮足'],
    ['global','国际赛事','abu robocon 国际赛 海外'],
    ['robomaster','RoboMaster','rm 大疆 DJI RMUC 机甲大师 步兵 工程车 英雄 哨兵 论坛 华南虎'],
    ['teams','高校战队','学校 大学 队伍 车队']
  ]],
  ['parts','选型与参数','tune','零部件 选型台 参数库 选型库',[
    ['motor','电机选型','电机库 电机参数 减速电机 关节电机 伺服电机 motor m3508 m2006 3508 2006 gm6020 dm4340 大疆 达妙 c620 c610 扭矩 电调'],
    ['gearbox','减速器','减速箱 速比 行星'],
    ['rack','齿轮齿条','模数 齿数 压力角 齿轮 齿条'],
    ['belt','同步带','传动带 带轮 同步轮 带型 带宽 2gt htd'],
    ['bearing','轴承','滚珠 轴系 法兰'],
    ['air','气动元件','气缸 电磁阀 真空吸盘'],
    ['materials','材料参数','材料库 强度 铝合金 钢 密度 齿轮材料']
  ]],
  ['tools','设计工具','tool','计算工具 软件 工具箱',[
    ['wheel','Wheel Maker 底盘实验室','底盘计算 底盘初步计算 选型工具 离线版 下载 俣琦 诺丁汉大学联队 星舰课堂 可爱王一鸣 wheel maker wheel_maker 麦轮 全向轮 舵轮 四舵轮 麦克纳姆 运动学'],
    ['motortool','电机计算','电机选型 转速 扭矩 功率 负载 motor'],
    ['geartool','齿轮齿条计算','齿轮计算 齿数 模数 齿条 传动比'],
    ['belttool','同步带计算','带长 中心距 带轮 张紧 同步带选型'],
    ['engineering','通用工程工具','单位换算 查表']
  ]],
  ['resources','资源导航','folder','资源中心 下载',[
    ['models','模型库','三维模型 cad solidworks sw sldasm sldprt stp step 装配体 百度网盘 图纸'],
    ['making','加工与打样','加工厂 商家 CNC 报价 打样 螺纹孔'],
    ['manuals','技术手册','说明书 pdf 数据表 datasheet 厂商'],
    ['software','软件与插件','插件 工具 软件 cad'],
    ['sites','实用网站','网址 链接 导航']
  ]],
  ['work','个人作品集','case','个人 项目 展示 portfolio',[
    ['projects','项目记录','项目经历 设计历程'],
    ['designs','机械作品','机械设计 模型装配'],
    ['programs','软件作品','程序开发 独立工具'],
    ['experience','参赛经历','个人比赛经历 赛季']
  ]]
]
export const pages=[['about','关于本站','info','关于我 pathfinder wiki 补充 意见 建议 联系 邮箱 QQ 反馈 纠错 隐私 投稿 署名'],
 ['thanks','致谢','heart','贡献者 传承 开源 鸣谢 致谢 吃百家饭'],
 ['updates','更新记录','clock','更新日志 改动 版本 历史 更新记录 changelog 收藏夹 分组 备份']]
export const personal=[['','知识索引','home'],['saved','我的收藏','bookmark'],['history','最近浏览','clock']]
export const topics=[
  ['motor','电机与驱动',['basics','motor','gearbox','motortool','manuals']],
  ['chassis','移动底盘',['chassis','motor','wheel','robocon','robomaster']],
  ['belt','同步带传动',['transmission','belt','belttool','shaft']],
  ['rack','齿轮与齿条',['transmission','rack','materials','geartool']],
  ['arm','抓取与升降',['mechanisms','fluid','air','shaft','motor']],
  ['cad','建模与制造',['models','software','materials','fabrication','making']],
  ['rc','ROBOCON',['robocon','rules','photos','special','global','teams']],
  ['rm','RoboMaster',['robomaster','teams','forums']],
  ['discovery','开源与选型',['sites','forums','wikis','motor','robocon']],
  ['study','学习资源',['courses','articles','thinking','forums','wikis','journey']]
]
// Only explicit clicks send the search term to a third party.
export const destinations=[
  ['archive','RC 开源图鉴','https://hyx34.github.io/robocon-archive/','q'],
  ['rms','华南虎 RM Search','https://search.scutbot.cn/search','query'],
  ['github','GitHub','https://github.com/search','q']
]
export const portals={
  special:[['RC 专项赛索引','https://hyx34.github.io/robocon-archive/?track=专项']],
  global:[['RC 国际赛索引','https://hyx34.github.io/robocon-archive/?track=国际']],
  teams:[['RC 高校战队索引','https://hyx34.github.io/robocon-archive/?page=teams']],
  robomaster:[['华南虎 RM Search','https://search.scutbot.cn/'],['RoboMaster 论坛','https://bbs.robomaster.com/article']],
  work:[['GitHub 主页','https://github.com/hyx34']],
  about:[['PathFinder · GitHub','https://github.com/hyx34'],['网站源码','https://github.com/hyx34/hyx34.github.io']]
}

// A source lives in one catalogue only. Link back to it from relevant topics.
export const reading={
 basics:['hust','hit','heu','sues','design-logic'],
 transmission:['transmission','shaft','hit'],
 shaft:['shaft','bearing','transmission','heu'],
 chassis:['hust','sues','project'],
 mechanisms:['hust','hit','drive'],fluid:['drive','hust'],
 fabrication:['tools','gy-manual','gy-archive','gy','jlc','hit'],
 robocon:['rc-index','roma','hust'],special:['rc-index','loco','robowiki'],
 robomaster:['project','nottingham','sues'],
 teams:['hust','hit','heu','sues','nottingham','project'],
 motor:['drive','hit','robowiki','hust'],gearbox:['transmission','hust'],
 rack:['transmission','hit'],belt:['transmission','hit'],
 bearing:['bearing','shaft','hust'],air:['drive','hust'],
 materials:['lightweight','gy-manual'],manuals:['gy-manual','gy-archive'],
 models:['roma','rc-index'],software:['hit','heu','urdf']
}
