---
title: 用拓扑排序安排先修课
date: 2026-12-27T09:15:43+08:00
updated: 2026-12-30T07:19:43+08:00
categories: 图学习
series: 先修课查询
position: 7
permalink: 2026/12/27/2026-12-27-study-order/
published: true
---

[上篇](/2026/12/27/2026-12-27-course-bfs/)用广度优先搜索（BFS）查“知识图谱”的先修课。“数据结构”和“数据库原理”都只隔一步，可学数据库原理之前还得先学数据结构。光看层数排不出这个先后关系。

以 [StudyPath 的学习目录](https://github.com/chenlan7064/StudyPath/blob/c1e66b8fb8504ab645dc6435f4a88e0ea7316192/skills.json)为例。图上的消息传递（`gnn`）有两项直接先修要求，分别是 Python 和评测（`metrics`）。评测练习本身也要用 Python。

![从消息传递出发，Python 和评测都只隔一步。评测还依赖 Python，必须排在它之后。](/images/study-order.svg)

按目录顺序，BFS 依次取出 `gnn, python, metrics`。倒过来，评测就跑到了 Python 前面。交换两个邻居的顺序，倒序又碰巧对了。两次搜索找到的课程完全相同。

## 从没有先修要求的课开始

拓扑排序给每门课安排一个位置，让它的所有先修课都排在前面。这里第一步只能选 Python。学完后，评测的要求已经满足，消息传递还缺评测。这样就排出了三门课的顺序。

沿用[上篇的环境](/2026/12/27/2026-12-27-uv-windows/)，把下面的代码保存到 `ml-notes` 目录下的 `order.py`，在该目录运行 `uv run python order.py`。字典中每个键对应一门课，右边的列表装着它的直接先修课。

```python
from graphlib import TopologicalSorter

requires = {
    "gnn": ["python", "metrics"],
    "python": [],
    "metrics": ["python"],
}
order = list(TopologicalSorter(requires).static_order())
print(order)
```

```text
['python', 'metrics', 'gnn']
```

如果评测不再要求先学 Python，两门课就可以互换。我把下面的检查接在程序末尾。`done` 记录已学的课，`issuperset` 检查它是否包含当前课程的所有先修课。最后再核对有没有漏课。

```python
done = set()
for course in order:
    assert course not in done
    assert done.issuperset(requires[course]), course
    done.add(course)
assert len(order) == len(done) == len(requires)
```

把 `"metrics": ["python"]` 改成 `"metrics": []`，然后在 `print(order)` 前插入一行 `order = ["metrics", "python", "gnn"]`。运行后，这份把评测放在第一位的课表能通过检查。

只把评测的先修列表改回 `["python"]`，保留刚才手写的课表。再运行，同一份课表就会在第一门课报 `AssertionError: metrics`。

## 用上篇的五门课排一次

上篇打印的四条路径里找不到“数据库原理 → 数据结构”。搜索时，数据结构已经入队，没必要再走一遍。排课时如果也跳过这条边，数据库原理就可能被排在数据结构前面。

把下面的代码接到上篇的 `prereq.py` 末尾，运行 `uv run python prereq.py`。先取每条路径的终点，再回原表 `graph` 查每门课的直接先修要求。

```python
from graphlib import TopologicalSorter

target = "知识图谱"
courses = [target]
for route in prerequisites(target):
    courses.append(route[-1])

requires = {course: graph[course] for course in courses}
order = list(TopologicalSorter(requires).static_order())
print(" → ".join(order))
```

最后一行是“程序设计 → 离散数学 → 数据结构 → 数据库原理 → 知识图谱”。这里的箭头按学习顺序读。前两门课可以互换，后面三门的顺序已经由先修关系确定。

## 在项目里复现

下载 [StudyPath 本文配套版（c1e66b8）](https://codeload.github.com/chenlan7064/StudyPath/zip/c1e66b8fb8504ab645dc6435f4a88e0ea7316192)，解压到 `ml-notes` 下面，在含 `study.py` 的子目录打开终端。若已安装可直接调用的 Python 3.12 或 3.13，也可以省略命令开头的 `uv run`。

```powershell
uv run python study.py gnn
uv run python study.py --plan gnn
uv run python -m unittest -v
```

[第一版](https://github.com/chenlan7064/StudyPath/tree/33c7cb86217d8fdd7bf46277807f42892ef04734)只支持第一种查询，列出两门直接先修课。它们之间的依赖，要再查一次 `uv run python study.py metrics` 才能看到。

加上 `--plan` 后，程序把 Python 排在第一位，下面却写着 `gnn → python`。这行箭头说明学 Python 的理由，沿着它读是从目标回看基础。实际学习时按左边的序号走。

[项目测试](https://github.com/chenlan7064/StudyPath/blob/c1e66b8fb8504ab645dc6435f4a88e0ea7316192/test_plan.py)中的 `test_reversed_search_order_is_not_a_schedule` 用原课表同时检查学习顺序和到 Python 的最短路径。前面的手写课表则用来验证，去掉评测对 Python 的依赖后，两种顺序都能通过检查。

在 [study.py](https://github.com/chenlan7064/StudyPath/blob/c1e66b8fb8504ab645dc6435f4a88e0ea7316192/study.py) 的 `build_plan` 里可以看到，程序用搜索结果选课，再从目录读取每门课的先修列表。

本文配套版有 17 项测试。[列出首项练习的版本（998f6ca）](https://github.com/chenlan7064/StudyPath/tree/998f6ca4e8ec765f0dfd189c494af3b6f496e7f6)有 20 项。
