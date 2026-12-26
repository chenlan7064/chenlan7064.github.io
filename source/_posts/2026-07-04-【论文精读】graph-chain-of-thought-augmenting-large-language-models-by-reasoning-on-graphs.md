---
title: "Graph Chain-of-Thought 中的共同作者查询"
date: 2026-07-03T10:11
updated: 2026-12-26T19:52:49+08:00
categories: 论文阅读
published: true
---

论文用 ResNet 和 MAE 的共同作者演示图查询。把例子里的操作单独抄出来，最值得保留的是两组作者编号求交集的那一步。

![](/images/GRAPH-COT%E6%89%A7%E8%A1%8C%E6%B5%81%E7%A8%8B.jpg)

下面是按图中调用顺序写的伪代码。取交集的地方显式写成了集合运算。

```text
resnet = RetrieveNode("ResNet")    # p-152
mae    = RetrieveNode("MAE")       # p-562
left   = NeighborCheck(resnet, "author")
right  = NeighborCheck(mae, "author")
common = set(left) & set(right)
names  = [NodeFeature(a, "name") for a in common]
```

图中交集得到作者节点 `a-75`，最后才读取姓名。若先取姓名再求交集，同名的两个人可能被当成同一个作者。保留编号直到最后，还可以沿着两条边检查结果。

这也留下一个前提。两篇论文的作者关系得指向同一套作者编号。若数据源把同一人拆成了两个节点，严格求交集照样会漏掉他。
