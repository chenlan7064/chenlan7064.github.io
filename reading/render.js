'use strict'
const fs = require('node:fs')
const path = require('node:path')
const {experiments,markup,script}=require('./experiments')
const {topics,kinds,organize} = require('./catalog')
const read = name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const escape = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link = p=>escape(p.href)
function chart(){
  // Draw three connected neighbourhoods, with one path in warm ink.
  let seed=45
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const nodes=[], edges=[], dots=[]
  for (const [x,y,r,n] of [[100,193,87,32],[255,92,84,35],[392,183,95,40]]){
    const offset=nodes.length
    for(let i=0;i<n;i++){
      const a=i*2.4,d=Math.sqrt(i/n)*r*(.8+random()*.35)
      const xx=Math.round(x+d*Math.cos(a)), yy=Math.round(y+d*Math.sin(a))
      nodes.push([xx,yy])
      dots.push('<circle cx="'+xx+'" cy="'+yy+'" r="'+(i%6===0?3.7:1.9)+'"/>')
      const sorted=nodes.slice(offset,-1).sort(([x,y],[u,v])=>Math.hypot(x-xx,y-yy)-Math.hypot(u-xx,v-yy))
      for (const [x1,y1] of sorted.slice(0,3)) edges.push('M'+x1+' '+y1+'L'+xx+' '+yy)
    }
  }
  const walk=[[37,207],[100,193],[140,143],[198,151],[255,92],[295,108],[331,161],[392,183],[438,146]]
  return '<svg class="map" viewBox="0 0 500 290" aria-hidden="true"><defs><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".7" fill="#9bcdb3" opacity=".42"/></pattern></defs><rect width="500" height="290" fill="url(#grid)"/><path stroke="#83c7b3" opacity=".4" fill="none" d="'+edges.join('')+'M100 193L255 92L392 183L100 193M140 143L255 92L331 161"/><g fill="#bee1c8">'+dots.join('')+'</g><polyline fill="none" stroke="#ffbd79" stroke-width="2.5" points="'+walk.join(' ')+'"/>'+walk.map(([x,y],i)=>'<g transform="translate('+x+' '+y+')">'+([1,4,7].includes(i)?'<circle r="16" fill="#143f37" stroke="#ffbd79"/><circle r="26" fill="none" stroke="#ffbd79" opacity=".5"/>':'')+'<circle fill="#ffbd79" stroke="#153f37" stroke-width="2" r="'+(i%3===1?8:5)+'"/></g>').join('')+'</svg>'
}

module.exports = function render(posts,url) {
  const main=organize(posts)
  const all=[...experiments,...main]
  const formats='<select aria-label="按内容形式筛选"><option value="">全部形式</option>'+kinds.filter(k=>all.some(p=>p.kind===k)).map(k=>'<option>'+k+'</option>').join('')+'</select>'
  const menu=['全部',...topics,'未分类'].filter(t=>t==='全部'||all.some(p=>p.topic===t))
  const pinned=main.filter(p=>p.sticky).map(p=>p.series?p:{...p,series:p.topic,first:p.title})
  const features=[...pinned,...main.filter(p=>p.series&&!p.sticky)]
  const hero=features.map((p,i)=>'<section class="slide" '+(i?'hidden':'')+'><small>选读　/　'+p.series+'</small><h1><a href="'+link(p)+'">'+escape(p.first)+(p.second?'<br>'+escape(p.second):'')+'</a></h1><p>'+escape(p.summary)+'</p><a class="read" href="'+link(p)+'">阅读全文　↗</a></section>').join('')
  const picker=features.length>1?'<div class="pager"><button aria-label="上一篇选读">←</button><output aria-live="polite">01 / 0'+features.length+'</output><button aria-label="下一篇选读">→</button></div>':''
  const tabs=menu.map((t,i)=>'<button aria-pressed="'+!i+'" data-topic="'+t+'">'+t+'<span>'+all.filter(p=>!i||p.topic===t).length+'</span></button>').join('')
  const articles=experiments.map(markup).join('')+main.map(p=>'<article data-kind="'+p.kind+'" data-topic="'+p.topic+'" data-title="'+escape([p.title,...(p.tags||[]),...p.links.map(s=>s.title)].join(' '))+'"><div class="meta">'+p.topic+'<span>'+p.kind+'</span><time>'+p.date+'</time></div><div class="body"><h3><a href="'+link(p)+'">'+escape(p.label)+'</a></h3><p>'+escape(p.summary)+'</p>'+(!p.links.length?'':'<div class="refs">相关笔记　'+p.links.map(q=>'<a href="'+link(q)+'">'+q.label+' ↗</a>').join('　')+'</div>')+'</div></article>').join('')
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tensika 的博客小屋 · 后端、检索与智能体</title><meta name="description" content="后端服务、检索评测、智能体与图学习的交互实验、工程复盘和论文笔记。"><link rel="canonical" href="'+escape(url)+'/"><link rel="alternate" type="application/atom+xml" href="/atom.xml"><link rel="icon" href="data:,"><style>'+read('home.css')+'</style></head><body><header><a class="logo" href="/"><svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path d="M6 9L18 28L30 9Z" stroke="currentColor" fill="none" stroke-width="2"/><circle fill="currentColor" cx="6" cy="9" r="5"/><circle fill="currentColor" cx="18" cy="28" r="5"/><circle fill="#d87641" cx="30" cy="9" r="5"/></svg>Tensika<span>的博客小屋</span></a><nav><a href="#notes">专题</a><a href="/archives/">归档</a><a href="https://github.com/chenlan7064">GitHub ↗</a></nav></header><main>'+(hero?'<div class="hero">'+chart()+hero+picker+'</div>':'')+'<div class="section" id="notes"><h2>文章目录</h2><div class="controls">'+formats+'<label>⌕ <input type="search" aria-label="搜索文章" placeholder="搜索标题、摘要或关键词"></label></div></div><div class="layout"><aside aria-label="按主题筛选">'+tabs+'</aside><div class="results"><output id="status" aria-live="polite"></output>'+articles+'<p id="empty" hidden>没有匹配的文章。<button>清空筛选</button></p></div></div></main><footer><span>© Tensika　·　交互实验由 Codex 据本地记录整理</span><a href="/atom.xml">RSS 订阅</a><a href="#">回到顶部 ↑</a></footer><script>'+read('home.js')+'\n'+script+'</script></body></html>'
}
