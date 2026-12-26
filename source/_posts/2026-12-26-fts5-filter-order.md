---
title: "SQLite FTS5 中的版本过滤与 BM25 排序"
date: 2026-12-26T16:38:01+08:00
updated: 2026-12-26T19:52:49+08:00
categories: 工具使用
supplement: true
published: true
---

在一组按版本检索的文档里，安装包清单排在第四，查询只取三条。把同版本的文档单独建成索引后，清单升到了第一。把样本缩到六行，仍能复现这个次序变化。

下面的例子只保留两个检索词。每行都是两个英文单词，匹配词各出现一次，排除了文档长度和词频的干扰。

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE VIRTUAL TABLE docs USING fts5(version UNINDEXED, body)")
db.executemany("INSERT INTO docs VALUES (?, ?)", [
    ("v2", "python install"),
    ("v2", "psycopg install"),
    ("v2", "python release"),
    ("v1", "psycopg old"),
    ("v1", "psycopg old"),
    ("v1", "psycopg old"),
])
db.execute("CREATE VIRTUAL TABLE subset USING fts5(body)")
db.execute("INSERT INTO subset SELECT body FROM docs WHERE version='v2'")

for table in ("docs", "subset"):
    where = " AND version='v2'" if table == "docs" else ""
    sql = f"""SELECT body, bm25({table}) FROM {table}
              WHERE {table} MATCH ? {where}
              ORDER BY 2, rowid"""
    print(table, db.execute(sql, ("python OR psycopg",)).fetchall())
```

Python 3.13.9，SQLite 3.51.0，分数保留六位小数。FTS5 的 [bm25()](https://www.sqlite.org/fts5.html#the_bm25_function) 按升序排列，数值越小越靠前。

| 文档 | 全库中筛 v2 | 仅索引 v2 |
|---|---:|---:|
| python install | −0.587787 | −0.000001 |
| psycopg install | −0.000001 | −0.510826 |
| python release | −0.587787 | −0.000001 |

全库六行，四行有 `psycopg`，两行有 `python`。到了 v2，前者只剩一行，后者仍有两行。稀有词换了，排在前面的文档也跟着换了。`WHERE` 限制了返回的行，计算词权重时用的仍是整张索引的统计量。

回到最初的四份文档，我倾向于把第四份也交给后续核验。为四份材料另建索引，多出的维护成本很难抵过少读一份清单的收益。
