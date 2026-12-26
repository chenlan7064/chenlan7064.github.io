'use strict'
// Match titles, never rewrite source filenames, which are also old permalinks.
const topics = ['后端与可靠性','检索与评测','智能体与工具调用','图学习与风控','算法与机器学习','研发与写作']
const mapping = [3,2,4,5,5]
const alias = {'工程与工具':5,'科研笔记':5,'图异常检测':3,'图与智能体':2,'机器学习':4}
const kinds = ['原型演进','评测实验','排障复盘','论文精读','原理推导','实用指南','技术短记']
const cards = [
  ['Graph-of-Skills:',1,'Graph-of-Skills · 如何检索有依赖关系的技能','从 STL 的调用流程出发，看相似度检索为什么会漏掉前置技能。','技能库越来越大，','智能体如何找对工具？','GRAPH-OF-SKILLS'],
  ['GADBench:',0,'GADBench · 图异常检测基准与复现取舍','对比传统模型与图模型，记录显存限制下未能跑完的实验。','图模型一定更好吗？','重读异常检测基准','GADBENCH'],
  ['Graph Chain-of-Thought:',1,'Graph Chain-of-Thought · 让语言模型沿图查证','通过 ResNet 和 MAE 的共同作者问题，跟踪每一步图查询。','两篇论文的共同作者，','怎样沿图一步步找？','GRAPH CHAIN-OF-THOUGHT'],
  ['Graph of States:',1,'Graph of States · 溯因推理中的状态管理','当新证据与原有解释冲突，推理过程怎样回到上一个状态？'],
  ['Deep graph anomaly',0,'图异常检测入门 · 什么算异常？','从邻居和社区的区别理解上下文异常与局部亲和力异常。'],
  ['Global attribute',0,'GAAP · 为什么不能直接对邻居取平均？','用年龄分箱的例子拆解属性与关联模式的聚合。'],
  ['A Label-Free',0,'HUGE · 没有标签，如何利用异质性？','对照小样本与完整数据上的复现差异，梳理影响结果的因素。'],
  ['Revisiting Graph Contrastive',0,'AD-GCL · 低度节点为什么容易被忽略？','讨论结构不平衡、邻居剪枝和尾部节点的视图构造。'],
  ['Temporal Motif-aware',0,'TEMG-TTA · 交易模式变化后的异常检测','用交易网络的时间模式理解分布漂移和测试时适应。'],
  ['torch基础',2,'PyTorch 张量操作速查','从张量创建、形状变换到基础运算。'],
  ['线性回归中',2,'线性回归为何使用均方误差？','从概率模型出发，把噪声假设和损失函数联系起来。'],
  ['WSL简略',3,'WSL 简略指南','在 Windows 中安装 Linux 子系统，切换终端并排查网络问题。'],
  ['Tron波场',3,'TRON 入门与 wallet-cli 构建笔记','从链上概念到 Windows 换行符引起的构建问题。'],
  ['Claude+deepseek',3,'Claude Code 与 DeepSeek 的配置记录','两种终端环境下的安装和模型配置，记录于 2026 年 5 月。'],
  ['Mermaid',3,'Mermaid 图表示例','收集流程图、时序图与多种结构图的示例。'],
  ['实用工具及网站',3,'科研工具索引','论文翻译、公式识别与绘图工具。'],
  ['BibTex',4,'BibTeX 文献引用入门','从条目类型到引用键，认识参考文献的组织方式。'],
  ['顶会顶刊',4,'会议与期刊阅读笔记','按研究方向梳理会议和期刊，保留初学时的阅读记录。']
]
const related = [
  ['自动微分随笔','torch基础','自动微分手绘图'],
  ['线性代数随笔','torch基础','线性代数随笔'],
  ['机器学习随笔','GADBench:','机器学习指标图'],
  ['推荐阅读书目','线性回归中','数理书目'],
  ['NotebookLM','实用工具及网站','NotebookLM 链接'],
  ['6.14随笔','WSL简略','Git 代理配置']
]
function organize(posts) {
  const used = new Set()
  function find(key) {
    const hits = posts.filter(p=>p.title.toLowerCase().includes(key.toLowerCase()))
    if(hits.length!==1) return null
    used.add(hits[0].href)
    return hits[0]
  }
  const main = []
  for (const [key,index,label,summary,first,second,series] of cards) {
    const p = find(key)
    if (p) main.push({...p,key,topic:topics.find(t=>p.categories.includes(t))||topics[mapping[index]],kind:kinds.find(k=>(p.tags||[]).includes(k))||(index<=1?"论文精读":key==="线性回归中"?"原理推导":key==="Tron波场"?"排障复盘":"实用指南"),label,summary:p.description||summary,first,second,series,links:[]})
  }
  for (const [key,parent,label] of related) {
    const owner = main.find(p=>p.key===parent)
    if(!owner) continue
    const ref=find(key)
    if(ref) owner.links.push({...ref,label})
  }
  for (const p of posts) {
    if (used.has(p.href) || ['Hello World','【生涯规划】硕士三年整体时间线规划'].includes(p.title)) continue
    const old = p.categories.find(t=>Object.hasOwn(alias,t))
    const topic = topics.find(t=>p.categories.includes(t)) || topics[alias[old]] || '未分类'
    const kind = kinds.find(t=>(p.tags||[]).includes(t)) || '技术短记'
    const featured=p.sticky && p.href.endsWith('/2026-12-26-fts5-filter-order/') ? {series:'SQLITE FTS5',first:'同样四份文档，',second:'为什么排序变了？'} : {}
    main.push({...p,topic,kind,label:p.title,summary:p.description,links:[],...featured})
  }
  return main.sort((a,b)=>b.date.localeCompare(a.date))
}
module.exports = {topics,kinds,organize}
