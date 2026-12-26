---
title: GADBench 中随机森林的邻居特征
date: 2026-06-05T08:58:00
updated: 2026-12-27T00:58:07+08:00
categories: 论文阅读
published: true
---

[GADBench](https://proceedings.neurips.cc/paper_files/paper/2023/file/5eaafd67434a4cfb1cf829722c65f184-Paper-Datasets_and_Benchmarks.pdf) 研究静态图上的异常节点检测。给定一部分已知标签，模型要找出剩下的节点中哪些可能异常。论文用十个数据集比较了 29 种方法。

我把表里的 RF 和 RF-Graph 放在一起看。两者都用随机森林，区别在于每个节点交给模型的那一行数据。

RF 只看节点自身的属性。RF-Graph 沿着图上的边汇总邻居属性，再把每一轮的结果接在原始属性后面。论文默认做两轮，每轮取均值。

## 邻居的均值相同，差异可以很大

把[邻居聚合](/2026/12/27/2026-12-27-graph-neighbors/)简化到一个属性，只看第一轮，不加自环。两个中心节点的值都是 5。一个连着 2 和 8，另一个连着两个 5。

![两个中心节点的属性都是 5，邻居分别是 2 和 8、5 和 5。取一轮邻居均值后，随机森林看到的都是两个 5。](/images/gadbench.svg)

第一组里，两个邻居都和中心节点相差 3。第二组里，三个节点完全相同。只把自身属性和一轮邻居均值交给随机森林，两行输入都是 `[5, 5]`。再多的决策树也分不开它们。

另一篇做图欺诈检测的论文 [HUGE](https://arxiv.org/html/2502.13308v1) 也取了平均。它先用论文定义的距离 HALO 衡量每条边两端的属性差异，再对这些差异取平均。按论文式（2）和式（3）计算，第一组的均值大于零，第二组等于零。

[HUGE 的复现笔记](/2026/06/22/2026-06-22-【论文精读】a-label-free-heterophily-guided-approach-for-unsupervised-graph-fraud-detection/)里提到，模型用这些值的相对次序指导无监督训练。RF-Graph 用已标注的节点训练分类器。这个例子只说明两种计算顺序留下了哪些信息，不能据此判断哪种方法更擅长识别欺诈。

## 少跑两个数据集对均值的影响

我在云端用 24 GB 显存的 RTX 4090 跑默认参数的全监督实验时，因规模太大跳过了 DGraph-Fin 和 T-Social。下面用论文表 12 的数据重算。AUPRC 是精确率与召回率曲线下的面积，数值越高越好。

| 论文表 12 的 AUPRC | RF | RF-Graph |
| --- | ---: | ---: |
| DGraph-Fin | 2.5% | 2.0% |
| T-Social | 41.0% | 93.8% |
| 全部十个数据集的平均值 | 51.7% | 59.6% |

按作者报告的平均值，RF-Graph 比 RF 高 7.9 个百分点。仅 T-Social 一项就为这个均值差贡献了 5.28 个百分点。我从原表去掉这两个数据集，用剩下的八列重新算了一遍，两者的平均差距约为 3.4 个百分点。

仅仅少算两列，模型之间的平均分差就缩小了一半多。核对复现实验时，我会先逐列对照，再用双方都跑过的数据集算均值。

## 复现实验记录

我原本打算在本机的 RTX 5070 上跑 GADBench。那次没能把 Windows 下的 DGL 和 CUDA 环境配通，换到 WSL 后也没解决，最后改用了云端的 RTX 4090。 HGT 在 TFinance 上也遇到了显存不足。下表保留当时的图，和上面重算的论文数据分开。

| 指标 | 柱状图 | 箱线图 |
|---|---|---|
| Rec@K | [对照](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/fig_Rec%40K_barchart.png) | [分布](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/Rec%40K_boxplot.png) |
| AUROC | [对照](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/fig_AUROC_barchart.png) | [分布](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/AUROC_boxplot.png) |
| AUPRC | [对照](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/fig_AUPRC_barchart.png) | [分布](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/AUPRC_boxplot.png) |

[总耗时](https://raw.githubusercontent.com/chenlan7064/Picbed_PicGo/main/img/Time_Total.png)

Rec@K 表示排在前 K 位的节点覆盖了多少真实异常。论文把 K 设为测试集的异常总数。换到人工审核场景，我会把 K 改成一天能处理的工单数。
