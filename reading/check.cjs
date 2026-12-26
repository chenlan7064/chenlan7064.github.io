// Run after hexo generate. No additional dependencies.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {organize} = require('./catalog')
const render = require('./render')
const root=path.join(__dirname,'..','public')
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
assert.match(html,/文章目录/)
assert.doesNotMatch(html,/<script[^>]+src=|<img |@import |rel="stylesheet"/i)
const links=new Set([...html.matchAll(/href="(\/[^"]*)"/g)].map(m=>decodeURIComponent(m[1])))
for(const link of links) {
  const file=path.join(root,link,link.endsWith('/')?'index.html':'')
  assert.ok(fs.existsSync(file),link)
}
const main=html.match(/<article /g).length
const notes=[...links].filter(s=>/^\/\d{4}\/\d\d\/\d\d\//.test(s))
assert.ok(main>=1 && notes.length>=main)
const post={title:'<b>HTML</b> & "搜索"',categories:['工程与工具'],href:'/demo/',date:'2026-01-04',description:'</script><b>test</b>'}
const data=organize([post,{...post,href:'/post2/',title:'新文章',categories:[]}])
assert.deepEqual(data.map(p=>p.topic),['工程与工具','未分类'])
const fixture=render([post],'https://example.org')
assert.ok(fixture.includes('&lt;/script&gt;')&&!fixture.includes('<b>test</b>'))
assert.ok(organize([{...post,title:'自动微分随笔'}]).length===1,'Missing parent must not hide short notes')
for(const f of ['config.yml','index.html']){
  assert.deepEqual(fs.readFileSync(path.join(root,'admin',f)),fs.readFileSync(path.join(__dirname,'..','source','admin',f)))
}
console.log({main,articlesLinked:notes.length,homeBytes:Buffer.byteLength(html),checkedLinks:links.size})
