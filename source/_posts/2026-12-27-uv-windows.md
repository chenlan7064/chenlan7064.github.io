---
title: Windows 上用 uv 搭建 Python 实验环境
date: 2026-12-27T00:07:38+08:00
categories: 工具使用
series: 鸢尾花分类
position: 10
permalink: 2026/12/27/2026-12-27-uv-windows/
published: true
---

同一台电脑上，两门课的代码可能需要不同版本的 Python 和实验库。用 uv 给每个项目建一个独立环境，就能分别管理这些版本。下面新建一个叫 `ml-notes` 的项目，用 Python 3.12 读取 scikit-learn 自带的鸢尾花数据。

## 安装 uv

在 Windows 开始菜单搜索并打开 PowerShell，输入下面的命令，按回车。

```powershell
winget install --id=astral-sh.uv -e
```

如果提示找不到 `winget`，先在 Microsoft Store 安装或更新[应用安装程序](https://learn.microsoft.com/zh-cn/windows/package-manager/winget/)，重新打开 PowerShell 再试。

安装完成后，关掉原来的终端窗口，重新打开 PowerShell。运行下面的命令，看到 `uv` 和版本号就可以继续。

```powershell
uv --version
```

## 创建项目，读取鸢尾花数据

下面的命令会在用户主目录 `$HOME` 下新建 `ml-notes` 文件夹。按顺序逐行执行。如果已经有同名文件夹，把文中的 `ml-notes` 统一换成一个新名字。

```powershell
Set-Location $HOME
uv init ml-notes --bare --python 3.12 --pin-python
Set-Location .\ml-notes
uv add scikit-learn
```

`--bare` 省去了示例代码。`--python 3.12` 在项目配置里写入最低版本 `>=3.12`，加上 `--pin-python` 才会把默认使用的版本 `3.12` 写进 `.python-version`。

`uv add` 会创建项目专用的虚拟环境 `.venv`，把 scikit-learn 和它依赖的库装进去。如果电脑上还没有 Python 3.12，uv 默认会自动下载。首次运行需要联网。

在同一个窗口执行下面两行。`uv run` 会选用项目里的 Python，省去了手动激活环境的步骤。

```powershell
uv run python --version
uv run python -c "from sklearn.datasets import load_iris; print(load_iris().data.shape)"
```

第一行应显示 `Python 3.12.x`，末尾的补丁号可能不同。第二行会打印数据表的行数和列数。

```text
(150, 4)
```

这张表有 150 个样本，每行记录一朵鸢尾花的四项测量值，分别是花萼长度、花萼宽度、花瓣长度和花瓣宽度。安装时用的包名是 `scikit-learn`，在 Python 里导入时写 `sklearn`。

## 再次运行和换电脑

下次打开 PowerShell，执行 `Set-Location "$HOME\ml-notes"` 回到项目目录，就能继续用 `uv run python` 运行代码。

换电脑时，把实验代码和下面三个文件放在同一个项目目录里，`.venv` 留在原电脑上即可。

- `pyproject.toml` 记录项目需要哪些库和允许的版本范围。
- `uv.lock` 记录 uv 解析出的具体依赖版本。
- `.python-version` 记录项目默认使用的 Python 版本。

在新电脑上装好 uv，进入这个目录，用下面的命令重建环境。

```powershell
uv sync --locked
```

`--locked` 要求锁文件与项目配置一致。如果提示需要更新锁文件，先检查 `pyproject.toml` 和 `uv.lock` 是否来自同一版项目。重建完成后，再运行上面的数据读取命令，检查输出是否仍为 `(150, 4)`。

官方文档 · [安装 uv](https://docs.astral.sh/uv/getting-started/installation/) · [创建精简项目](https://docs.astral.sh/uv/concepts/projects/init/#creating-a-minimal-project) · [锁定与同步](https://docs.astral.sh/uv/concepts/projects/sync/) · [load_iris](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html)
