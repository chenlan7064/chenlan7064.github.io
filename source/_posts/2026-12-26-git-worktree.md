---
title: 用 git worktree 对照上次提交，保留未提交的改动
date: 2026-12-26T19:52:50+08:00
categories: 工具使用
supplement: true
published: true
---

改博客时，同一个文件可能有三份内容。上次提交里是 `published`，暂存区里是 `staged`，编辑器保存后又多了一版 `draft`。用第二个工作区预览上次提交的整套文件，能保留后两份的区别。

下面用 Windows PowerShell 和 Git for Windows 在空目录中复现。先创建一个本地仓库，提交时指定的示例署名只在本条命令生效。

```powershell
git init -b main draft
Set-Location .\draft
Set-Content .\post.txt published -Encoding Ascii
git add post.txt
git -c user.name=Demo -c user.email=demo@example.invalid commit -m publish

Set-Content .\post.txt staged -Encoding Ascii
git add post.txt
Set-Content .\post.txt draft -Encoding Ascii
Set-Content .\notes.txt 'local notes' -Encoding Ascii
git status --short
```

```text
MM post.txt
?? notes.txt
```

这里的[两个 M](https://git-scm.com/docs/git-status#_short_format) 正好对应两次修改。第一个表示暂存区比上次提交多了改动，第二个表示磁盘上的文件又比暂存区多了改动。`notes.txt` 还没交给 Git 跟踪。

## 单独检出 HEAD

以下命令的当前目录一直是 `draft`。

```powershell
git worktree add --detach ..\preview HEAD
git worktree list

Get-Content .\post.txt
git show :post.txt
Get-Content ..\preview\post.txt
Test-Path ..\preview\notes.txt
```

最后四行依次输出 `draft`、`staged`、`published`、`False`。`git show :post.txt` 里的冒号前面留空，读到的就是暂存区那一份。

`git worktree list` 里两个目录的提交号相同，后面分别跟着 `[main]` 和 `(detached HEAD)`。两个工作区[共享提交对象和本地分支，各有自己的 HEAD、暂存区和工作文件](https://git-scm.com/docs/git-worktree#_description)。`--detach` 让 `preview` 停在创建时的那次提交。以后 `main` 有新提交，预览目录还留在原处。

## 移除预览目录

`preview` 也能写文件。加一个未跟踪文件后，下面的移除命令会失败。

```powershell
Set-Content ..\preview\check.txt 'line 8' -Encoding Ascii
git worktree remove ..\preview
$LASTEXITCODE
git -C ..\preview status --short --ignored --untracked-files=all
```

```text
fatal: '..\preview' contains modified or untracked files, use --force to delete it
128
?? check.txt
```

`post.txt` 一字没动，仅有一个未跟踪文件也会让 [Git 拒绝移除工作区](https://git-scm.com/docs/git-worktree#_commands)。批注需要保留，因此先移到仓库外。`-C` 指定检查 `preview`。`--ignored` 还能列出平时隐藏的忽略项，标记是 `!!`。

```powershell
Move-Item -LiteralPath ..\preview\check.txt -Destination ..\check.txt
git -C ..\preview status --short --ignored --untracked-files=all
```

确认上一条没有输出，再移除预览目录。

```powershell
git worktree remove ..\preview
git worktree list
Get-Content ..\check.txt
git status --short
git show :post.txt
Get-Content .\post.txt
```

这时工作区列表只剩 `draft`。批注在它的上一级，内容是 `line 8`。原来的 `MM post.txt`、`?? notes.txt` 都还在，暂存区里是 `staged`，打开文件看到的是 `draft`。

实测环境为 Windows PowerShell 5.1 和 Git for Windows 2.54.0。
