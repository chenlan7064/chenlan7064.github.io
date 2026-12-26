'use strict'
const escape = x => String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const groups = [['notes','技术笔记'],['tools','工具使用'],['papers','论文阅读']]
const art = '/images/58999babab09c921b5c73b2ffb87affb.jpg'
function page(title,content,active,css,url,description='',math=false){
 const nav = [['','全部'],...groups].map(([key,name])=>'<a '+(key===active?'aria-current="page" ':'')+'href="/'+(key?key+'/':'')+'">'+name+'</a>').join('')
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description||title)}">
<link rel="canonical" href="${escape(url)}">${math?'<link rel="stylesheet" href="/math/katex.min.css">':''}
<style>${css}</style></head><body id="top">
<aside class="sky"><img src="${art}" width="1358" height="1920" alt="" fetchpriority="high"><a class="site" href="/" aria-label="Tensika 的博客小屋"><span>Tensika</span><small>的博客小屋</small></a></aside>
<main><div class="wrap"><nav aria-label="文章分类">${nav}<a class="github" href="https://github.com/chenlan7064">GitHub ↗</a></nav>${content}
<footer><a href="/">Tensika 的博客小屋</a><a href="#top">回到顶部 ↑</a></footer></div></main>
</body></html>`
}
function list(posts,key,css,base){
 const sections=groups.filter(([slug])=>!key||slug===key).map(([slug,name])=>{
   const rows=posts.filter(p=>p.group===slug).map(p=>'<a class="row" href="'+escape(p.href)+'"><span>'+escape(p.title)+'</span><time datetime="'+p.date+'">'+p.date.replaceAll('-','.')+'</time></a>').join('')
   return rows?'<section class="group"><h2>'+name+'</h2>'+rows+'</section>':''
 }).join('')
 return page((key?groups.find(x=>x[0]===key)[1]+' · ':'')+'Tensika 的博客小屋',sections,key,css,base+'/'+(key?key+'/':''),'Tensika 的技术笔记、工具使用记录和论文阅读笔记。')
}
function article(p,css,base){
 const body='<article><h1>'+escape(p.title)+'</h1><time datetime="'+p.date+'">'+p.date.replaceAll('-','.')+'</time><div class="md">'+p.content.replace(/<img /g,'<img loading="lazy" decoding="async" ')+'</div></article>'
 return page(p.title+' · Tensika',body,p.group,css,base+p.href,p.description,p.content.includes('katex'))
}
module.exports={groups,list,article}
