// Run from a clean build. Check the pages a reader can actually reach.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const yaml=require('js-yaml')
const root=path.resolve(__dirname,'../public')
const read=href=>fs.readFileSync(path.join(root,decodeURIComponent(href),href.endsWith('/')?'index.html':''),'utf8')
const rows=html=>[...html.matchAll(/class="row" href="([^"]+)"/g)].map(m=>m[1])
const home=read('/'),all=rows(home)
const groups=['tools','notes','graphs','papers']
const topics=groups.flatMap(name=>rows(read('/'+name+'/')))
assert.ok(all.length>0);assert.equal(new Set(all).size,all.length)
assert.deepEqual(topics,all)
const folder=path.resolve(__dirname,'../source/_posts')
const originals=fs.readdirSync(folder).filter(f=>f.endsWith('.md')).map(f=>fs.readFileSync(path.join(folder,f),'utf8'))
const documents=originals.map(post=>yaml.load(post.split(/^---\s*$/m)[1]))
const publicDocs=documents.filter(p=>p.published!==false)
assert.equal(publicDocs.length,all.length)
for(const p of publicDocs)assert.ok(home.includes(p.title),p.title)
for (const href of ['/',...groups.map(n=>'/'+n+'/'),...all]){
 const page=read(href)
 assert.ok(page.includes('class="sky"'),href)
 for (const id of ['stardust','theme','spark']) assert.equal(page.split('id="'+id+'"').length,2,href)
 assert.ok(page.includes('prefers-reduced-motion')&&page.includes('visibilitychange'),href)
 assert.ok(!page.includes('/assets/cover.svg'),href)
 assert.doesNotMatch(page,/<h1[^>]*>[^<]*？|互动实验|首页选读|同样四份文档/)
 for(const [,raw] of page.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
  const file=decodeURIComponent(raw.split(/[?#]/)[0])
  assert.ok(fs.existsSync(path.join(root,file,file.endsWith('/')?'index.html':'')),file)
 }
 if (all.includes(href))assert.ok(page.includes('<div class="md">'),href)
}
const mainPath=rows(home.replace(/<details[^>]*>[\s\S]*?<\/details>/g,''))
for (const [i,href] of mainPath.entries()){
 const links=read(href).match(/<div class="chain">([\s\S]*?)<\/div>/)
 const actual=Array.from((links?.[1]||'').matchAll(/href="([^"]+)"/g),m=>m[1])
 assert.deepEqual(actual,[mainPath[i-1],mainPath[i+1]].filter(Boolean),href)
}
const cms=yaml.load(read('/admin/config.yml')).collections.find(c=>c.name==='posts')
assert.ok(cms.fields.find(f=>f.name==='published'&&f.widget==='boolean'))
assert.ok(cms.fields.some(f=>f.name==='position')&&cms.fields.some(f=>f.name==='supplement'))
console.log(all.length,'public posts,',documents.length-all.length,'unpublished. Index, groups, media and CMS verified.')
