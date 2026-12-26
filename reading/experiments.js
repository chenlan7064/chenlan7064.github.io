'use strict'
// Inline the small checked snapshot. There is no API call in a visitor's browser.
const data = require('./labs.json')
const experiments = [
  {
    id:'rank', topic:'检索与评测', kind:'评测实验', project:'DocRoute',
    title:'从前三名看到前五名，能找回哪些文档？',
    intro:'从关键词匹配到向量检索与排名融合，用同一批 24 道题比较命中与遗漏。',
    before:'每题只标一个 uv 文档章节。先固定只看前三名，切换三种检索方法，再调整统计截断位置。观察第 17 题何时命中。',
    selectors:[['方法',['BM25','MPNet','RRF'],2],['查看前几名',['1','2','3','4','5'],2]],
    after:'融合检索把第 17 题的目标章节排在第五。只把命中题纳入分母，前三名会变成 22/22，直接掩盖两次漏检。扩大候选集还会增加阅读量。这里只衡量章节命中，不评判生成答案。'
  },
  {
    id:'path',topic:'智能体与工具调用',kind:'原型演进',project:'CourseGraphQA',
    title:'每条路径都正确，回答为什么还会漏课？',
    intro:'先查一层，再沿图追到所有先修课。删掉一条合法路径，观察完整性检查。',
    before:'以「图智能体」这门模拟课程为例，直接指定查询范围，跳过语言理解。广度优先搜索为每门课只留一条最短路径。逐边校验能抓出不存在的关系，集合校验负责发现漏项。',
    selectors:[['范围',['直接先修','全部先修'],1],['返回方式',['正常','漏一条'],1]],
    after:'图查询正确也不能保证理解问法。在另一批独立编写的中文测试中，本地规则答对 7/18 道明确问题，误拒 11 道，24 道边界题均拒答。选项演示不能计入自然语言答对率。'
  },
  {
    id:'latency',topic:'后端与可靠性',kind:'排障复盘',project:'VersionPath',
    title:'给回放请求加一条只读路径，谁变快了？',
    intro:'SQLite 写锁会让请求排队。对照两种并发量下的典型耗时和尾部耗时。',
    before:'旧版每次回放都先拿写锁。新版先读已提交的结果，未命中再进写事务复查，同时让同进程写入排队。两处改动一起测，不能把差异全归给其中一处。',
    selectors:[['并发客户端',['1','8'],1],['延迟分位数',['P50','P95'],1]],
    after:'单机回环、固定规划器、同键回放。每种配置每轮 96 次，取四轮分位数的中位数。另测完整负载，旧版四轮都在新键阶段出现 503，新版四轮跑完。失败轮次不参与这里的纯回放比较。'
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
    '<output aria-live="polite"></output><p>'+x.after+'</p><p class="credit">基于本地项目记录，由 Codex 整理。仅供复验。</p></details></div></article>'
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
