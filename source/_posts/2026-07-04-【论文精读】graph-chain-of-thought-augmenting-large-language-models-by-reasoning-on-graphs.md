---
title: '【论文精读】Graph Chain-of-Thought: Augmenting Large Language Models by Reasoning on Graphs'
date: 2026-07-03T10:11
updated: ''
tags: [论文精读]
categories: '#论文精读'
cover: ''
description: '通过 ResNet 和 MAE 的共同作者问题，跟踪每一步图查询。'
sticky: false
math: false
mermaid: false
---

LLM主要存在两方面的问题，幻觉与知识截止。幻觉指LLM自信地做出错误的判断，知识截止则是LLM的知识仅限于模型训练时的输入数据。**检索增强生成（RAG，2020）**通过构建外部知识库，对prompt进行增强，摆脱了知识截止的限制，增强了模型在知识密集型任务场景下的生成能力

> 知识密集型任务，指对相关领域专业知识依赖度极高，仅靠模式识别或句法分析搞不定，必须调动大量先验知识的任务。

RAG的工作流程可以简单划分为四个部分，预处理阶段，收集相关领域的专业知识数据，并对收集到的数据进行清洗，去除噪声、重复项和无关信息，确保数据的质量和准确性。将清洗后的知识构建成**知识库**，这通常包括将文本切割成较小的片段（chunk），使用文本嵌入模型（如GLM）将这些片段转化为向量，并将这些向量存储在向量数据库（如FAISS、Milvus等）中。

> Sentence-BERT:

检索阶段，用户输入查询prompt时，首先通过**相同的文本嵌入模型**将问题也转化为向量，然后在向量数据库中检索与问题向量最相似的知识库片段（chunks），这通常通过计算向量间的相似度（如余弦相似度）实现。通过相似度得分，对检索结果进行排序，选择最相似的片段作为后续生成的输入

> 双塔模型（Dual-Encoder）核心是把两个输入（比如用户和物品）分别用两个独立的神经网络处理，最后算它们之间的相似度来决定匹配程度。RAG也应用了双塔模型的思想

增强阶段，将前面得到的chunks作为prompt的补充，增强用户输入的prompt，形成更丰富的上下文信息

生成阶段，使用大语言模型（如GLM）基于增强后的上下文生成回答

上述检索增强在单个文本单元中得到了良好表示，但忽略了多个文本单元间的相关性。现实场景中，文本单元有时会相互连接形成文本属性图，图的知识不仅包括在单个节点中，**也包括在图结构内**。如文献图通过引用链接相互关联，我们可以通过文献图的图结构来追溯研究来源。

![](/images/%E8%81%94%E6%83%B3%E6%88%AA%E5%9B%BE_20260703132915.jpg)

但是，检索增强不能直接应用于图来增强LLM，原因有以下两点：

1. Structure context：检索增强可以找出图中的单个文本单元并利用其包含的知识增强LLM，但是图结构中蕴含的知识无法被LLM所捕获并利用
2. Graph Size Explosion：即使可以将局部子图转换为文本描述作为LLM的输入上下文，但随着跳数的增加，局部子图的大小呈指数增长，导致上下文序列过长。

本研究首先构建了一个名为**GRBENCH**的benchmark数据集，用于支持图检索增强模型的评估。GRBENCH包括了10个真实世界图，可作为LLM的外部知识来源，其中每个样本都由人工设计的问题和答案组成，可直接通过参考图或从图中检索信息作为上下文来回答。为使数据集全面，还包含了不同难度级别的样本:简单问题(可在图上进行单跳推理回答)、中等难度问题(需在图上进行多跳推理)以及困难问题 (需要以图信息为上下文进行归纳推理)

本研究还提出了名为**图思维链（GRAPH-COT）**的简单而有效的框架。主要思想是让大语言模型逐步遍历图以找出所需的关键信息,而不是直接将整个子图作为上下文输入给大语言模型，这样就可以避免Graph Size Explosion的问题了。GRAPH-COT是一个迭代框架，每次迭代包含3个子步骤：

1. Reasoning：大语言模型基于当前信息提出可以得出的结论,以及从图中还需要获取哪些进一步信息
2. Interaction：大语言模型生成从图中获取信息所需的交互（查找节点、查找邻居等）
3. Execution：来自交互步骤的请求在图上执行，并返回相应信息

这个过程将迭代进行,直到 LLMs 在推理子步骤中得出最终答案。

本研究的贡献可以主要归纳为以下三点：

1. 提出了利用外部图来增强LLM的问题，并提出了GRBENCH作为图增强LLM的Benchmark
2. 提出了GRAPH-COT框架，鼓励大语言模型在图结构上进行迭代推理
3. 在GRBENCH上进行大量实验，证明了GRAPH-COT的有效性，分析其在不同演示设置、主干LLM和问题难度下的性能。此外，探讨了其失败案例,并概述了未来方向。

![](/images/GRAPH-COT%E6%89%A7%E8%A1%8C%E6%B5%81%E7%A8%8B.jpg)

如上所示为GRAPH-COT框架的执行流程，首先用户提出问题：谁同时为ResNet和MAE做出了贡献？然后框架开始了Reasoning->Interaction->-Execution>再Reasoning的循环，直到得到最终答案。最早的Reasoning阶段，LLM根据已有信息，推断首先需要从图中获取ResNet和MAE的相关节点，Interaction生成交互指令RetrieveNode(Resnet), RetrieveNode(MAE)，送到外部知识库中执行，得到相应的节点ID p-152 and p-562。第二轮循环，根据已知的节点id，开始查找对应的作者节点邻居（即找出对应的作者），生成指令Neighborcheck(p-152,author), Neighborcheck(p-562,author)。找出作者节点id a-75后，再通过NodeFeature(a-75,name)获取到这个节点的姓名信息。最后，输出姓名信息。

本实验预设了四种图函数：

1. RetrieveNode(Text): 使用语义搜索识别图中的相关节点。
2. NodeFeature(NodeID, FeatureName): 从图中提取特定节点的文本特征信息。
3. NeighborCheck(NodeID, NeighborType): 返回图中特定节点的邻居信息。
4. NodeDegree(NodeID, NeighborType): 返回图中指定节点在特定邻居类型下的度数。

本研究的baseline方法包括标准LLMs(基础LLMs),文本检索增强LLMs(文本RAG LLMs ),和图检索增强LLMs(图RAG LLMs)三种，每个baseline类别又分别采用了LLaMA-2-13b-chat、Mixtral-8x7b-Instruct、GPT-3.5-turbo三种LLM骨干。评估指标包括Rouge-L(基于规则，衡量回复与正确答案之间最长公共子序列的词语)和GPT-4score(GPT-4预测为“正确”的百分比)
