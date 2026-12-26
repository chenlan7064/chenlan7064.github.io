'use strict'
// Inline the small checked snapshot. There is no API call in a visitor's browser.
const data = require('./labs.json')
const experiments = [
  {
    id:'rank', topic:'检索与评测', kind:'评测实验', project:'DocRoute',
    title:'检索前五名比前三名多找回了什么？',
    intro:'24 道题各对应 uv 文档的一节。试着找回第 17 题。',
    before:'BM25 按关键词打分，MPNet 比较语义向量，RRF 则合并两份排名。',
    selectors:[['方法',['BM25','MPNet','RRF'],2],['查看前几名',['1','2','3','4','5'],2]],
    after:'合并后，第 17 题的目标章节排在第五。若只统计前三名命中的题，22/24 就会变成 22/22，两次漏检也随之消失。'
  },
  {
    id:'path',topic:'智能体与工具调用',kind:'原型演进',project:'CourseGraphQA',
    title:'每条先修路径都对，为什么还会漏课？',
    intro:'模拟查询「图智能体」的先修课，看看删去一条路径后，哪项检查能发现遗漏。',
    before:'从目标课程逐层向前查，每门课保留一条最短路径。',
    selectors:[['范围',['直接先修','全部先修'],1],['返回方式',['正常','漏一条'],1]],
    after:'逐条核对只能确认每一步都有依据。要看有没有漏课，还得检查已找到的课程是否仍有先修课未列出。直接先修只查一层。'
  },
  {
    id:'latency',topic:'后端与可靠性',kind:'排障复盘',project:'VersionPath',
    title:'重试时先读已有结果，谁少等了？',
    intro:'同一请求重复到达时，旧版总要先拿 SQLite 写锁。新版先读已保存的结果，没找到才排队写入。',
    before:'P50 是一半请求能完成的时间，P95 是 95% 的请求能完成的时间。切换分位数，看看两者是否一起下降。',
    selectors:[['并发客户端',['1','8'],1],['延迟分位数',['P50','P95'],1]],
    after:'本机重复发送相同请求，每轮 96 次，取四轮分位数的中位数。另测新请求时，旧版四轮都出现了 503（服务暂不可用），这些请求未计入上面的结果。'
  }
]

function markup(x,i){
  const choices = x.selectors.map(([label,options,start],k)=>
    '<fieldset><legend>'+label+'</legend>'+options.map((name,j)=>
      '<button type="button" data-set="'+k+'" aria-pressed="'+(j===start)+'">'+name+'</button>'
    ).join('')+'</fieldset>').join('')
  return '<article class="lab" data-kind="'+x.kind+'" data-title="'+[x.project,...x.selectors.flat(2)].join(' ')+'" data-topic="'+x.topic+'">'+
    '<div class="meta">'+x.topic+'<span>'+x.kind+'</span></div><div class="body">'+
    '<div class="step">0'+(i+1)+'　/　'+x.project+'</div><h3>'+x.title+'</h3><p>'+x.intro+'</p>'+
    '<details id="'+x.id+'"><summary>动手对照</summary><p>'+x.before+'</p><div class="choices">'+choices+'</div>'+
    '<output aria-live="polite"></output><p>'+x.after+'</p></details></div></article>'
}

function evaluate(data,id,a,b) {
  if(id==='rank'){
    const table=data.ranks[['lexical','dense','rrf'][a]]
    const failures=Object.keys(table).sort().filter(k=>!table[k]||table[k]>b+1)
    return [Object.keys(table).length-failures.length+' / '+Object.keys(table).length+' 题命中',
      failures.length?'漏检题号　'+failures.join('、'):'所有标注章节均命中',
      '第 17 题　'+(table['17']?'第 '+table['17']+' 名':'前五名之外')]
  }
  if(id==='path'){
    const graph=data.graph,start='图智能体',queue=[[start]],seen=new Set([start]),paths=[]
    for(let i=0;i<queue.length;i++){
      const path=queue[i]
      for (const next of graph[path.at(-1)]){
        if(seen.has(next)) continue
        seen.add(next)
        const expanded=path.concat(next)
        paths.push(expanded)
        if(a) queue.push(expanded)
      }
    }
    if(b)paths.pop()
    const ends=new Set(paths.map(p=>p.at(-1)))
    const valid=paths.every(p=>p[0]===start&&p.slice(1).every((n,i)=>graph[p[i]].includes(n)))
    const required=new Set(graph[start])
    if(a)for(const x of ends)for(const n of graph[x])required.add(n)
    const missing=[...required].filter(n=>!ends.has(n))
    return ['返回 '+paths.length+' 门　·　逐边检查'+(valid?'通过':'失败'),
      missing.length?'完整性检查失败，漏掉'+missing.join('、'):'完整性检查通过',
      '路径示例　'+paths.at(-1).join(' → ')]
  }
  const pair=data.times[a?8:1], q=b?95:50
  const old=pair.A[q], current=pair.B[q]
  return [old.toFixed(2)+' → '+current.toFixed(2)+' 毫秒',
    '新版耗时'+(old>current?'减少':'增加')+' '+Math.abs(old-current).toFixed(2)+' 毫秒',
    b?'P95 反映排在较慢一端的请求。':'P50 反映处在中间位置的请求。']
}
function boot(data,evaluate){
  for(const el of document.querySelectorAll('.lab details')){
    const sets=[...el.querySelectorAll('fieldset')]
    const redraw=()=>{
      const args=sets.map(set=>[...set.querySelectorAll('button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'))
      el.querySelector('output').textContent=evaluate(data,el.id,...args).join('\n')
    }
    for(const group of sets)for(const b of group.querySelectorAll('button')){
      b.onclick=()=>{
        for(const btn of group.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(b===btn))
        redraw()
      }
    }
    redraw()
  }
}
const script=';('+boot.toString()+')('+JSON.stringify(data).replaceAll('<','\\u003c')+','+evaluate.toString()+');'
module.exports={experiments,markup,evaluate,script}
