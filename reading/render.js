'use strict'
const night = require('./night')
const escape = x => String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const groups = [['tools','工具使用'],['notes','机器学习'],['graphs','图学习'],['papers','论文阅读']]
const art = '/images/blue-hour.png'
function page(title,content,active,css,url,description='',math=false){
 const nav = [['','目录'],...groups].map(([key,name])=>'<a '+(key===active?'aria-current="page" ':'')+'href="/'+(key?key+'/':'')+'">'+name+'</a>').join('')
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description||title)}">
<link rel="canonical" href="${escape(url)}">${math?'<link rel="stylesheet" href="/math/katex.min.css">':''}
<script>${night.init}</script><style>${css}</style></head><body id="top" data-sky="blue-hour">
${night.backdrop(art)}
<main><div class="wrap"><nav aria-label="文章分类">${nav}<a class="github" href="https://github.com/chenlan7064">GitHub ↗</a></nav>${content}
<footer><a href="/">Tensika 的博客小屋</a><a href="#top">回到顶部 ↑</a></footer></div></main>
<script>${night.lights}</script></body></html>`
}
function list(posts,key,css,base){
 const recent=key?null:posts.reduce((best,p)=>!best||p.publishedAt>best.publishedAt?p:best,null)
 const latest=recent?'<a class="latest" href="'+escape(recent.href)+'"><small>最新文章</small><span>'+escape(recent.title)+'</span><time datetime="'+recent.date+'">'+recent.date.replaceAll('-','.')+'</time></a>':''
 const sections=groups.filter(([slug])=>!key||slug===key).map(([slug,name])=>{
   const renderRows=items=>items.map(p=>'<a class="row" href="'+escape(p.href)+'"><span>'+escape(p.title)+'</span><time datetime="'+p.date+'">'+p.date.replaceAll('-','.')+'</time></a>').join('')
   const items=posts.filter(p=>p.group===slug)
   const more=items.filter(p=>p.supplement)
   const rows=renderRows(items.filter(p=>!p.supplement))+(more.length?'<details'+(key?' open':'')+'><summary>'+(slug==='tools'?'排错与进阶':slug==='notes'?'独立专题':'补充笔记')+' · '+more.length+'</summary>'+renderRows(more)+'</details>':'')
   return rows?'<section class="group" data-group="'+slug+'"><h2>'+night.icon(slug)+name+'</h2>'+rows+'</section>':''
 }).join('')
 return page((key?groups.find(x=>x[0]===key)[1]+' · ':'')+'Tensika 的博客小屋',latest+sections,key,css,base+'/'+(key?key+'/':''),'从实验环境、机器学习到图学习与论文阅读。')
}
function article(p,css,base){
 const body='<article><h1>'+escape(p.title)+'</h1><time datetime="'+p.date+'">'+p.date.replaceAll('-','.')+'</time><div class="md">'+p.content.replace(/<img /g,'<img loading="lazy" decoding="async" ')+'</div></article>'
 const neighbors=[['上一篇',p.previous],['下一篇',p.next]].filter(([,q])=>q)
 const chain=neighbors.map(([label,q])=>'<a href="'+escape(q.href)+'"><small>'+label+'</small>'+escape(q.title)+'</a>').join('')
 return page(p.title+' · Tensika',body+(chain?'<div class="chain">'+chain+'</div>':''),p.group,css,base+p.href,p.description,p.content.includes('katex'))
}
module.exports={groups,list,article}
