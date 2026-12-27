---
title: 用拓扑排序安排先修课
date: 2026-12-27T09:15:43+08:00
categories: 图学习
series: 先修课查询
position: 7
permalink: 2026/12/27/2026-12-27-study-order/
published: true
---

[上篇](/2026/12/27/2026-12-27-course-bfs/)用广度优先搜索（BFS）从一门课出发，逐层找出它的先修课。把结果倒过来，有时恰好能当课表用。一旦同层的两门课有先后要求，顺序就可能错了。

以 [StudyPath 的学习目录](https://github.com/chenlan7064/StudyPath/blob/c1e66b8fb8504ab645dc6435f4a88e0ea7316192/skills.json)为例。图上的消息传递（`gnn`）有两项直接先修要求，分别是 Python 和评测（`metrics`）。评测练习本身也要用 Python。

![从消息传递出发，Python 和评测都只隔一步。评测还依赖 Python，必须排在它之后。](/images/study-order.svg)

按目录顺序，BFS 依次取出 `gnn, python, metrics`。倒过来，评测就跑到了 Python 前面。交换两个邻居的顺序，倒序又碰巧对了。两次搜索找到的课程完全相同。

## 从没有先修要求的课开始

拓扑排序给每门课安排一个位置，让它的所有先修课都排在前面。这里第一步只能选 Python。学完后，评测的要求已经满足，消息传递还缺评测。这样就排出了三门课的顺序。

把下面的代码保存为 `order.py`，在同一目录用 Python 3.12 或 3.13 运行 `python order.py`。字典中每个键对应一门课，右边的列表装着它的直接先修课。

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

再把 `"metrics": ["python"]` 改成 `"metrics": []`。这时 Python 和评测谁先学都可以。我会把测试写成逐门检查先修条件，免得另一份合法课表被判错。

```python
done = set()
for course in order:
    assert course not in done
    assert done.issuperset(requires[course]), course
    done.add(course)
assert len(order) == len(done) == len(requires)
```

把检查代码接在原程序末尾。恢复评测对 Python 的依赖，在 `done = set()` 前插入 `order = ["metrics", "python", "gnn"]`，再次运行，第一门课就会报 `AssertionError: metrics`。

## 在项目里复现

下载 [StudyPath 命令行版](https://github.com/chenlan7064/StudyPath/archive/c1e66b8fb8504ab645dc6435f4a88e0ea7316192.zip)，解压后在有 `study.py` 的目录打开终端。

```powershell
python study.py gnn
python study.py --plan gnn
python -m unittest -v
```

[第一版](https://github.com/chenlan7064/StudyPath/tree/33c7cb86217d8fdd7bf46277807f42892ef04734)只支持第一种查询，列出两门直接先修课。它们之间的依赖，要再查一次 `python study.py metrics` 才能看到。

加上 `--plan` 后，程序把 Python 排在第一位，下面却写着 `gnn → python`。这行箭头说明学 Python 的理由，沿着它读是从目标回看基础。实际学习时按左边的序号走。

最后一条命令运行 17 项测试。上面手动排错的例子，在[测试文件](https://github.com/chenlan7064/StudyPath/blob/c1e66b8fb8504ab645dc6435f4a88e0ea7316192/test_plan.py)里对应 `test_reversed_search_order_is_not_a_schedule`。

[项目代码](https://github.com/chenlan7064/StudyPath/blob/c1e66b8fb8504ab645dc6435f4a88e0ea7316192/study.py)保留了两种结果。BFS 给出一条最短的依赖路径，拓扑排序考虑选中范围内的每一条依赖。
