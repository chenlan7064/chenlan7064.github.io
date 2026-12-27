---
title: 用广度优先搜索查找全部先修课
date: 2026-12-27T00:53:09+08:00
categories: 图学习
series: 先修课查询
position: 5
permalink: 2026/12/27/2026-12-27-course-bfs/
published: true
---

把一门课的直接先修课写成列表，查一次就够了。要找出全部先修课，还得沿着列表往下查。麻烦在于，同一门课可能查到两次。

下面从 [CourseGraphQA 的模拟课程表](https://github.com/chenlan7064/CourseGraphQA/blob/ad0c339fc08736733697a16effe99ae34e627189/courses.json) 取出五门课。箭头从一门课指向它的先修课。

![知识图谱直接依赖数据结构，也能经数据库原理到达数据结构](/images/course-bfs.svg)

“知识图谱”直接依赖“数据结构”，经“数据库原理”也能走到“数据结构”。列课程清单时只需要写一次。如果还要附理由，我会保留较短的那条路径，读者少核对一层。

## 每次向外走一层

广度优先搜索（BFS）按边数从少到多访问节点。先把起点放进队列，每次从队首取出一条路径，再把新路径放到队尾。`deque` 是 Python 标准库里的双端队列，两头都能进出。

沿用 [uv 教程](/2026/12/27/2026-12-27-uv-windows/) 建好的 `ml-notes` 环境。把下面的代码保存为 `prereq.py`。

```python
from collections import deque

graph = {
    "知识图谱": ["数据结构", "数据库原理"],
    "数据库原理": ["数据结构"],
    "数据结构": ["程序设计", "离散数学"],
    "程序设计": [],
    "离散数学": [],
}

def prerequisites(start):
    queue = deque([[start]])
    seen = {start}
    while queue:
        path = queue.popleft()
        for course in graph[path[-1]]:
            if course in seen:
                continue
            seen.add(course)
            route = path + [course]
            queue.append(route)
            yield route

for route in prerequisites("知识图谱"):
    print(" → ".join(route))
```

在 PowerShell 里运行。

```powershell
Set-Location "$HOME\ml-notes"
uv run python prereq.py
```

```text
知识图谱 → 数据结构
知识图谱 → 数据库原理
知识图谱 → 数据结构 → 程序设计
知识图谱 → 数据结构 → 离散数学
```

关键在 `seen.add(course)` 的位置。第一轮把两门直接先修课放进队列时，就记下它们。即使把第一行列表里的两门课交换位置，先展开“数据库原理”，也会跳过已经入队的“数据结构”。

这里每条边都算一步，所以第一次发现某门课时，得到的就是一条最短路径。若有两条同样短的路，保留哪一条取决于列表顺序。

## 漏掉一门课

删掉输出的最后一行，前三条路径依然都能在图里找到。只检查相邻两门课有没有边，发现不了消失的“离散数学”。

[项目里的检索函数](https://github.com/chenlan7064/CourseGraphQA/blob/ad0c339fc08736733697a16effe99ae34e627189/engine.py)负责找路径。[完整性测试](https://github.com/chenlan7064/CourseGraphQA/blob/ad0c339fc08736733697a16effe99ae34e627189/test_verify.py)里的 `test_missing_path` 则故意从结果中拿掉一条，检查程序能否拒绝这份残缺的清单。这是我会给图查询多留的一项测试。

邻接表也能用来[做图上的消息传递](/2026/12/27/2026-12-27-graph-neighbors/)。那里关心邻居的值怎样传回来，同一节点沿不同路径传回的贡献都可能有用，不能直接照搬这里的去重规则。
