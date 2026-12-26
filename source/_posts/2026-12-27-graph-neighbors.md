---
title: 从邻接表到图上的消息传递
date: 2026-12-27T00:04:35+08:00
categories: 图学习
position: 10
permalink: 2026/12/27/2026-12-27-graph-neighbors/
published: true
---

鸢尾花分类里，每一行有四个特征。换成一张图，除了节点自己的特征，还多了一份信息，记录它和谁相连。

先画一条很短的无向链。括号里是每个节点的初始值。

```text
C (8) ─── A (2) ─── B (4) ─── D (10)
```

把每个节点直接相连的点列出来，就得到邻接表。例如 A 的邻居是 B 和 C。用一个简单的规则更新数值，每个节点收集邻居上一轮的值，取平均数作为自己的新值。这里先不把自己算进邻居。

| 节点 | 初始值 | 第一轮 | 第二轮 |
| --- | ---: | ---: | ---: |
| A | 2 | (4 + 8) / 2 = 6 | (6 + 2) / 2 = 4 |
| B | 4 | (2 + 10) / 2 = 6 | (6 + 4) / 2 = 5 |
| C | 8 | 2 | 6 |
| D | 10 | 4 | 6 |

第一轮里，A 看不到 D。第二轮，D 的初始值已经通过 B 传到 A。沿一条边传一次叫一跳，A 到 D 要走两跳。

## 用 Python 核对

保存为 `neighbors.py`，在文件所在目录运行 `uv run python neighbors.py`。只用 Python 自带的字典就能算。

```python
neighbors = {"A": "BC", "B": "AD", "C": "A", "D": "B"}
x = {"A": 2, "B": 4, "C": 8, "D": 10}

def aggregate(values):
    return {
        node: sum(values[v] for v in adj) / len(adj)
        for node, adj in neighbors.items()
    }

first = aggregate(x)
second = aggregate(first)
print(first)
print(second)
```

这里特意让 `aggregate` 返回新字典。如果直接改原字典，先算完 A，再算 B，B 读到的 A 已经从 2 变成 6，第一轮就会算出 8。换个遍历顺序，结果还会变。

## 两跳以内的节点，权重并不相等

把 A 第二轮的计算展开，能看到一个容易漏掉的细节。

```text
A₂ = (B₁ + C₁) / 2
   = ((A₀ + D₀) / 2 + A₀) / 2
   = 3/4 × A₀ + 1/4 × D₀
```

A 没有把自己列为邻居，自己的初始值却绕着 A–B–A 和 A–C–A 两条路回来了。C 只有一个邻居，所以从它传回来的值完全来自 A。

这就是图上消息传递的一个简单例子。这里只有固定的平均操作，还没有可训练的参数。读图神经网络的公式时，我会先标出邻居集合、每条边的权重，以及节点自己的特征从哪一项进入下一层。

[PyTorch Geometric 的消息传递示例](https://pytorch-geometric.readthedocs.io/en/latest/tutorial/create_gnn.html)
