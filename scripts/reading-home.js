'use strict'
const path=require('node:path')
const fs=require('node:fs')
const dir=path.join(hexo.base_dir,'reading')
const {groups,list,article}=require(path.join(dir,'render.js'))
hexo.extend.filter.register('after_generate',function(){
 const css=fs.readFileSync(path.join(dir,'home.css'),'utf8')
 const base=this.config.url.replace(/\/$/,'')
 const posts=this.locals.get('posts').toArray().filter(p=>p.published!==false).map(p=>{
  const calendar=p.raw?.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1]
  const cats=p.categories.toArray().map(c=>c.name)
  return {title:p.title,href:'/'+p.path.replace(/^\/+/,''),date:calendar||p.date.clone().utcOffset(480).format('YYYY-MM-DD'),
   group:groups.find(([,name])=>cats.includes(name))?.[0]||'notes',
   publishedAt:p.date.valueOf(),series:typeof p.series==='string'?p.series.trim():'',
   supplement:p.supplement===true,position:Number(p.position)||10000,
   content:p.content,description:p.description||'',sticky:p.sticky===true}
 }).sort((a,b)=>Number(a.supplement)-Number(b.supplement)||Number(b.sticky)-Number(a.sticky)||a.position-b.position||b.date.localeCompare(a.date)||a.href.localeCompare(b.href,'en'))
 const tracks=new Map()
 for(const [key] of groups)for(const p of posts){
  if(p.group!==key||!p.series||p.supplement)continue
  if(!tracks.has(p.series))tracks.set(p.series,[])
  tracks.get(p.series).push(p)
 }
 const link=p=>p&&({title:p.title,href:p.href})
 for(const ordered of tracks.values())for(const [index,p] of ordered.entries()){
  p.previous=link(ordered[index-1])
  p.next=link(ordered[index+1])
 }
 for(const [key] of [[''],...groups])this.route.set((key?key+'/':'')+'index.html',list(posts,key,css,base))
 for(const p of posts){
  const html=this.execFilterSync('after_render:html',article(p,css,base),{context:this,args:[{}]})
  this.route.set(p.href.slice(1)+'index.html',html)
 }
 const math=path.dirname(require.resolve('katex'))
 this.route.set('math/katex.min.css',()=>fs.createReadStream(path.join(math,'katex.min.css')))
 for(const f of fs.readdirSync(path.join(math,'fonts')))if(f.endsWith('.woff2'))this.route.set('math/fonts/'+f,()=>fs.createReadStream(path.join(math,'fonts',f)))
 for(const name of this.route.list()){
   if(/^(archives?|tags?|categor(?:ies|y)|page)\//.test(name)&&name.endsWith('.html')){
    this.route.set(name,'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/"><title>Tensika</title><a href="/">Tensika 的博客小屋</a></html>')
   }
 }
},100)
