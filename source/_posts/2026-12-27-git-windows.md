---
title: 在 Windows 上安装 Git，管理实验代码的版本
date: 2026-12-27T00:04:54+08:00
categories: 工具使用
position: 20
permalink: 2026/12/27/2026-12-27-git-windows/
published: true
---

训练模型时，学习率会影响每一步更新的幅度。把它从 `0.001` 调到 `0.0001`，再保存文件，原来的值就看不见了。这次用 Git 给同一个文件保存两个版本，最后读出第一版，保留手上的改动。

## 在 PowerShell 里确认安装

按 Windows 键，搜索并打开 PowerShell，输入下面这行，按回车。

```powershell
git --version
```

看到 `git version` 和版本号就可以跳到下一节。如果提示找不到 `git`，从 [Git 的 Windows 安装页](https://git-scm.com/install/windows) 下载 **x64 Setup**，使用 ARM64 电脑则选 **ARM64 Setup**。运行安装程序，保留默认选项即可。

电脑上有 `winget` 的话，也可以直接在 PowerShell 里安装，选一种方式就行。

```powershell
winget install --id Git.Git -e --source winget
```

安装完成后，关掉原来的终端窗口，重新打开 PowerShell，再运行一次 `git --version`。

## 给第一次实验留个版本

在文件资源管理器里打开一个空文件夹，在地址栏输入 `powershell`，按回车。接下来的命令都在这个窗口里按顺序执行。先建一个叫 `git-lab` 的练习目录。

```powershell
New-Item -ItemType Directory -Path git-lab
```

如果提示目录已经存在，换个空文件夹重来。后面的 `Set-Content` 会覆盖同名文件。

```powershell
Set-Location git-lab
git init
git config --local user.name "Student"
git config --local user.email "student@example.com"
```

`git init` 把当前目录变成 Git 仓库，把版本记录保存在隐藏目录 `.git` 中。看到 `Initialized empty Git repository` 就说明成功了。关于默认分支名称的 `hint` 可以跳过。

后两行给提交记录署名，练习时可以照抄。`--local` 让这份设置只在当前仓库生效。整个练习都在本机完成，不用注册 GitHub。

新建一个只有一行的 Python 配置文件 `config.py`，再写一份忽略清单 `.gitignore`。这里仅编辑文本，不用安装 Python。

```powershell
Set-Content config.py 'learning_rate = 0.001' -Encoding ascii
Set-Content .gitignore 'data/', '.venv/' -Encoding ascii
git add config.py .gitignore
git status --short
```

`data/` 是放数据的目录，`.venv/` 是存放 Python 虚拟环境的目录。以后往这两个目录放文件，Git 默认会忽略它们。已经被 Git 跟踪的文件不受这份清单影响。

`git add` 把指定文件此刻的内容放进暂存区，供下一次提交使用。检查最后一条命令的输出，两个 `A` 表示准备新增这两个文件。

```text
A  .gitignore
A  config.py
```

确认后执行提交，把暂存区的内容保存为第一版。`-m` 后面是给这一版写的说明。

```powershell
git commit -m "初始学习率设为 0.001"
```

## 改一行，再读出旧值

把学习率改为原来的十分之一。在下一次 `git add` 之前，用 `git diff` 看看还没暂存的改动。`--no-pager` 让结果直接显示在终端里。

```powershell
Set-Content config.py 'learning_rate = 0.0001' -Encoding ascii
git --no-pager diff -- config.py
```

看输出的最后两行。减号标出原来的内容，加号标出改后的内容。

```diff
-learning_rate = 0.001
+learning_rate = 0.0001
```

确认只改了这一行，提交第二版，再列出最近两次提交。

```powershell
git add config.py
git commit -m "将学习率降到 0.0001"
git --no-pager log --oneline -2
```

最新的一条排在上面，行首那串字母和数字是提交编号。这里 `HEAD` 指向第二版，`HEAD~1` 指向它的上一版。先读上一版里的 `config.py`，再读硬盘上的同名文件。

```powershell
git --no-pager show HEAD~1:config.py
Get-Content config.py
```

```text
learning_rate = 0.001
learning_rate = 0.0001
```

`git show` 只显示旧内容，当前文件还保留着新值。以后提交多了，把 `HEAD~1` 换成想查看的提交编号，就能读到指定版本。

我会在实验结果表里多留一列，填上运行前的提交编号。前提是这次用到的代码和配置都已提交。这样即使两次实验的学习率相同，也能查清它们用的代码有没有差别。数据被 Git 忽略了，还得另记数据版本。仓库和数据都要单独备份。

参考 [《Pro Git》记录每次更新到仓库](https://git-scm.com/book/zh/v2/Git-基础-记录每次更新到仓库) · [忽略规则](https://git-scm.com/docs/gitignore) · [查看历史文件](https://git-scm.com/docs/git-show#_examples)
