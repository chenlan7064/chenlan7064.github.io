---
title: "GADBench 的模型对照与显存限制"
date: 2026-06-05T08:58:00
updated: 2026-12-26T19:52:49+08:00
categories: 论文阅读
published: true
---

我原本打算在本机的 RTX 5070 上跑 GADBench。那次没能把 Windows 下的 DGL 和 CUDA 环境配通，换到 WSL 后也没解决，最后改用了云端的 RTX 4090。

论文实验环境有 48 GB 显存，我用的卡只有 24 GB。HGT 在 TFinance 上显存不足，DGraph-Fin 和 T-Social 也因规模过大跳过了。这几格没有可比结果，计算平均值时得先对齐模型实际跑过的数据集。

## 默认参数下的全监督实验

GADBench 比较的是图上的异常检测。除了图神经网络，它还测了把邻居信息交给树模型的做法。读这组结果时，我更在意 XGB-Graph 和 RF-Graph。它们也用了图结构，不能直接归到“只看节点自身属性”一组。

| 指标 | 柱状图 | 箱线图 |
|---|---|---|
| Rec@K | [对照](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/fig_Rec%40K_barchart.png) | [分布](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/Rec%40K_boxplot.png) |
| AUROC | [对照](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/fig_AUROC_barchart.png) | [分布](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/AUROC_boxplot.png) |
| AUPRC | [对照](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/fig_AUPRC_barchart.png) | [分布](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/AUPRC_boxplot.png) |

[总耗时](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/Time_Total.png)

如果每天只够检查排名前 K 的节点，我会先看 Rec@K，也就是这些节点覆盖了多少真实异常。AUROC 衡量整个排序，无法直接给出这批工单里能找回多少异常。
