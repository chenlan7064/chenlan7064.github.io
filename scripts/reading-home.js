'use strict'
const path = require('node:path')
const render = require(path.join(hexo.base_dir,'reading','render.js'))

hexo.extend.filter.register('after_generate',function(){
  const posts = this.locals.get('posts').toArray().map(p=>({
    title:p.title, sticky:p.sticky===true||p.sticky===1, date:p.date.format('YYYY-MM-DD'), href:'/'+p.path.replace(/^\/+/,''),
    tags:p.tags.toArray().map(t=>t.name), description:p.description || '', categories:p.categories.toArray().map(c=>c.name)
  }))
  if(posts.length) this.route.set('index.html',render(posts,this.config.url))
}, 100)
// Returning to a standalone document requires full navigation, even from a PJAX page.
hexo.extend.filter.register('after_render:html',function(html){
  if(!html.includes('id="container"'))return html
  const style = `<style>
    article .md{overflow-wrap:anywhere}
    article .md .katex{display:inline-block;max-width:100%;overflow-x:auto;overflow-y:hidden;vertical-align:middle;padding:.22em 0}
    article .md .katex-display{overflow-x:auto;overflow-y:hidden}
    article .md .katex-display>.katex{max-width:none;overflow:visible}
    article .md pre,article .md table{max-width:100%;overflow-x:auto}
    #brand h1{overflow-wrap:anywhere;text-wrap:balance;letter-spacing:.02em}
    @media (max-width:680px){
      #header,#brand{height:clamp(19rem,39vh,23rem)}
      #brand h1{font-size:clamp(1.1rem,5vw,1.4rem);line-height:1.35}
      #brand{padding:3rem 1rem 0}
    }
  </style>`
  return html.replace('</head>', style+'<script>document.addEventListener("click",function(e){const a=e.target.closest("a[href]");if(a&&a.origin===location.origin&&a.pathname==="/")e.stopImmediatePropagation()},true)</script></head>')
},100)
