'use strict'
const icons = {
 graphs:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10.5 8 6.4 15M13.5 8l4.1 7M8 18h8"/>',
 notes:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
 tools:'<path d="M21 6.3a6 6 0 0 1-7.8 7.8l-6.6 6.6a2.4 2.4 0 0 1-3.4-3.4l6.6-6.6A6 6 0 0 1 17.7 3L14 6.7l3.3 3.3Z"/>',
 papers:'<path d="M12 6C9.5 4 6 3 2 4v15c4-1 7.5 0 10 2 2.5-2 6-3 10-2V4c-4-1-7.5 0-10 2v15"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20.5 14.2A9 9 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7Z"/>',
 stars:'<path d="M10 3q.7 8.3 8 9-7.3.7-8 9-.7-8.3-8-9 7.3-.7 8-9Zm9-1v6m-3-3h6m-3 12v4m-2-2h4"/>'
}
const icon=k=>'<svg aria-hidden="true" class="i-'+k+'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'
const orbit='<svg class="orbit" aria-hidden="true" viewBox="0 0 320 64" fill="none"><g stroke="currentColor" stroke-width=".8"><path d="M8 32H126M194 32H312M160 0V64M130 32H190" opacity=".55"/><circle cx="160" cy="32" r="19"/><circle cx="160" cy="32" r="25" stroke-dasharray="1 5"/><path d="m160 10 4 18 14 4-14 4-4 18-4-18-14-4 14-4Z" fill="currentColor"/><path d="m149 21 22 22m0-22-22 22"/><circle cx="119" cy="32" r="2"/><circle cx="201" cy="32" r="2"/></g></svg>'
function backdrop(art){
 return '<aside class="sky"><img src="'+art+'" width="554" height="1200" alt="" fetchpriority="high"><a class="site" href="/" aria-label="Tensika 的博客小屋">'+orbit+'<span>Tensika</span><small>学习笔记</small></a></aside>'+
 '<div id="stardust" aria-hidden="true"></div><div class="switches" hidden><button id="spark" type="button" aria-label="星屑动画">'+icon('stars')+'</button><button id="theme" type="button" aria-label="切换明暗">'+icon('sun')+icon('moon')+'</button></div>'
}
function init(){
 const html=document.documentElement
 try {
  if(localStorage.getItem('tensika-sky')==='day')html.dataset.light=''
 }catch{}
}
function lights(){
 const root=document.documentElement
 const toggle=document.getElementById('spark'),theme=document.getElementById('theme')
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
 const field=document.getElementById('stardust')
 const keep=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
 let choice=null
 try{choice=localStorage.getItem('tensika-stars')}catch{}
 function mode(){
  const lit=root.hasAttribute('data-light')
  theme.title=lit?'切换到星夜':'切换到白昼'
  theme.setAttribute('aria-label',theme.title)
 }
 function animate(){
  const enabled=choice===null?!reduce.matches:choice==='on'
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.title=enabled?'暂停星屑':'开启星屑'
  root.toggleAttribute('data-motion',enabled&&!document.hidden)
 }
 theme.onclick=()=>{
  const lit=root.toggleAttribute('data-light')
  keep('tensika-sky',lit?'day':'night')
  mode()
 }
 toggle.onclick=()=>{
  choice=toggle.getAttribute('aria-pressed')==='true'?'off':'on'
  keep('tensika-stars',choice)
  animate()
 }
 document.addEventListener('visibilitychange',animate)
 reduce.addEventListener?.('change',()=>{choice=null;animate()})
 const particles=document.createDocumentFragment()
 for(let n=0;n<58;n++){
  const s=document.createElement('i')
  s.className=n<3?'meteor':n%5===0?'glint':'grain'
  const time=n<3?16+n*3:12+(n*17%23)
  s.style.cssText='--x:'+((n*73.4+19)%104).toFixed(1)+'%;--d:'+time+'s;--lag:-'+(n<3?[1.15,9,15][n]:(time*((n*37+13)%101)/101).toFixed(2))+'s;--r:'+(n%4+1)+'px;--s:'+(n%3+3)+'s'
  particles.appendChild(s)
 }
 field.appendChild(particles)
 for(const code of document.querySelectorAll('.md pre > code[class*="language-"]')){
  const lang=code.className.match(/language-([a-z0-9]+)/i)?.[1]
  if(!['python','powershell','bash','sql','java','shell'].includes(lang)||!navigator.clipboard?.writeText)continue
  const block=document.createElement('div'),button=document.createElement('button')
  const label=document.createElement('small'),pre=code.parentElement
  block.className='sample'
  label.textContent=lang==='powershell'?'PowerShell':lang
  button.type='button'
  button.textContent='复制'
  button.setAttribute('aria-live','polite')
  let clear
  button.onclick=async()=>{
   try{await navigator.clipboard.writeText(code.textContent);button.textContent='已复制'}
   catch{button.textContent='请手动复制'}
   clearTimeout(clear)
   clear=setTimeout(()=>button.textContent='复制',1800)
  }
  pre.before(block)
  block.append(label,button,pre)
 }
 mode()
 animate()
 document.querySelector('.switches').hidden=false
}
module.exports={icon,backdrop,init:'('+init.toString()+')()',lights:'('+lights.toString()+')()'}
