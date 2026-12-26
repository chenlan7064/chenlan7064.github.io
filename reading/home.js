'use strict'
const slides=[...document.querySelectorAll('.slide')]
let at=0
document.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>{
  at=(at+(i?1:-1)+slides.length)%slides.length
  slides.forEach((s,n)=>s.hidden=n!==at)
  document.querySelector('.pager output').textContent='0'+(at+1)+' / 0'+slides.length
})
const buttons=[...document.querySelectorAll('aside button')]
const input=document.querySelector('input')
const articles=[...document.querySelectorAll('article')]
const statusText=document.getElementById('status')
const format=document.querySelector('.controls select')
let current=buttons[0]
function filter(){
  const words=input.value.trim().toLowerCase().split(/\s+/)
  let count=0
  for (const b of buttons)b.setAttribute('aria-pressed',String(current===b))
  for(const article of articles){
    const body=([article.dataset.topic,article.dataset.kind,article.dataset.title,article.querySelector('h3').textContent,Array.from(article.querySelectorAll('p'),el=>el.textContent).join(' '),article.querySelector('.refs')?.textContent||''].join(' ')).toLowerCase()
    article.hidden=(format.value!=="" && article.dataset.kind!==format.value)||(current!==buttons[0] && article.dataset.topic!==current.dataset.topic)||!words.every(word=>body.includes(word))
    if(!article.hidden)count++
  }
  statusText.textContent='找到 '+count+' 条内容'
  document.querySelector('#empty').hidden=count!==0
}
for(const b of buttons)b.onclick=()=>{current=b;filter()}
format.onchange=filter
input.oninput=filter
document.querySelector('#empty button').onclick=()=>{current=buttons[0];input.value='';format.value='';filter();input.focus()}
window.addEventListener('pageshow',filter)
