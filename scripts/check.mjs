import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {topics,portals,destinations} from '../web/index-data.js'
import {groups,leaves,byId,buildSearch,validateLibrary,initial,crossLinks} from '../web/search.js'

const files = readdirSync('web',{withFileTypes:true})
assert.deepEqual(files.map(f=>f.name).sort(),['app.js','index-data.js','index.html','library.json','search.js','styles.css','theme.css','theme.js'])
for(const f of files){
  assert(f.isFile(), 'Only public site files are allowed')
  const content=readFileSync('web/'+f.name,'utf8')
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

const row={id:'item-test',directory:'motor',title:'test',url:'https://example.org/',tags:[],public:true}
for(const bad of [{public:false},{directory:'parts'},{id:'motor'},{url:'javascript:void(0)'},{note:''}]){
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
const live=buildSearch(library)
for(const item of library)assert(live(item.title).some(x=>x.id===item.id))
console.log('Checked %d sections, %d directories, %d topics and %d public entries.',groups.length,leaves.length,topics.length,library.length)
