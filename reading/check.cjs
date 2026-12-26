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
assert.ok(main>=1 && notes.length>=main-3)
const post={title:'<b>HTML</b> & "搜索"',categories:['工程与工具'],href:'/demo/',date:'2026-01-04',description:'</script><b>test</b>'}
const data=organize([post,{...post,href:'/post2/',title:'新文章',categories:[]}])
assert.deepEqual(data.map(p=>p.topic),['研发与写作','未分类'])
const fixture=render([post],'https://example.org')
assert.ok(fixture.includes('&lt;/script&gt;')&&!fixture.includes('<b>test</b>'))
assert.ok(organize([{...post,title:'自动微分随笔'}]).length===1,'Missing parent must not hide short notes')
for(const f of ['config.yml','index.html']){
  assert.deepEqual(fs.readFileSync(path.join(root,'admin',f)),fs.readFileSync(path.join(__dirname,'..','source','admin',f)))
}
console.log({main,articlesLinked:notes.length,homeBytes:Buffer.byteLength(html),checkedLinks:links.size})

const slug='/2026-12-26-fts5-filter-order/'
const renamed={...post,href:'/2026/12/26'+slug,title:'改名后',sticky:true}
const pinned=render([renamed,{...post,title:'Graph-of-Skills: abc'}],'https://example.org')
assert.ok(pinned.split('<h1>')[1].startsWith('<a href="'+renamed.href+'">同样四份文档，'))
assert.ok(render([{...post,sticky:true}],'https://example.org').includes('>&lt;b&gt;HTML&lt;/b&gt;'))
if(process.argv.includes('--verify-release'))assert.ok(html.split('<h1>')[1].includes(renamed.href))
const {evaluate:calculate}=require('./experiments')
const evidence=require('./labs.json')
assert.match(calculate(evidence,'path',1,1)[1],/漏掉/)
assert.match(calculate(evidence,'path',1,0)[0],/返回 11 门/)
assert.match(calculate(evidence,'path',0,0)[0],/返回 3 门/)
assert.match(calculate(evidence,'latency',1,1)[0],/181.89 → 32.76/)
assert.match(calculate(evidence,'latency',1,0)[1],/增加/)
assert.match(calculate(evidence,'rank',2,2)[1],/17、23/)
for (const [i,n] of [19,20,22].entries()) assert.ok(calculate(evidence,'rank',i,2)[0].startsWith(n+' /'))
assert.equal(organize([{...post,categories:['后端与可靠性'],tags:['排障复盘']}])[0].kind,'排障复盘')
assert.equal((html.match(/class="lab"/g)||[]).length,3)
const inline=html.split('<script>')[1].split('</script>')[0]
new Function(inline)

for (const term of ['BM25','MPNet','RRF','图智能体','503','P95','P50']){
  assert.ok([...html.matchAll(/<article class="lab"[^>]*>[\s\S]*?<\/article>/g)].some(m=>m[0].includes(term)),term)
}
