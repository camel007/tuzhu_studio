# 图铸 · Studio 开发版

本目录保存 Windows 源码版入口。开发版默认使用简体中文。“从示例开始”提供暴力风扇和手机支架。“我的项目”列出独立工程。

## 首次安装

Windows x64 需要 Git、Node.js、npm 和 uv。安装脚本会准备构建用的 Node.js、pnpm 和 Electron。首次下载需要联网。

```powershell
git clone --no-checkout --filter=blob:none https://github.com/camel007/tuzhu_studio.git
Set-Location tuzhu_studio
git config core.longpaths true
git sparse-checkout set --no-cone '/*' '!/.repos/'
git checkout main
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tuzhu\build.ps1 -Target All -Install
.\Start-Studio.cmd --check
.\Start-Studio.cmd
```

安装脚本会检出 `text-to-cad`。更新主应用后运行 `git submodule update --init --depth 1 -- text-to-cad`，再按改动范围重建。若在子模块内开发，先保存自己的改动。

## 开始使用

双击仓库根目录的 `Start-Studio.cmd`。首屏显示 Codex 已就绪后点“开始”。在首页的“从示例开始”选“手机支架”，等首次构建完成后，展开“方程式”，修改 `Width` 并按回车。工作区会在新项目副本里保存修改。初次载入 CAD 内核可能需要一两分钟。

| 用途                      | 位置                                                   |
| ------------------------- | ------------------------------------------------------ |
| 桌面、工作台、服务端      | `apps/desktop`、`apps/web`、`apps/server`              |
| 本地 CAD 引擎和浏览器组件 | `text-to-cad/` 子模块                                  |
| 品牌和示例                | `brand/`、`studio-sample/`                             |
| 默认项目目录              | `%USERPROFILE%\Documents\Tuzhu Studio`                 |
| 设置、缓存和启动日志      | `%LOCALAPPDATA%\TuzhuStudio`，启动日志为 `startup.log` |
| Electron 配置             | `%APPDATA%\tuzhu-studio`                               |
| 本地构建工具和验收副本    | `.local/`，不提交到 Git                                |

开发入口关闭应用自动更新和使用统计。AI 仍使用本机配置的服务，发送请求前请核对所选账号和项目内容。启动时无需运行旁边的 `studio`、`text-to-cad` 或旧版图铸。

## 语言和快捷键

在“设置 → 通用 → 显示 → 语言”切换简体中文和英语。Studio 工程界面的译文在 `apps/web/src/components/workbench/i18n/*Zh.ts`，CAD 编辑器术语在 `text-to-cad/packages/ui/src/renderers/xbf/edit/i18n/`。简体中文沿用 SOLIDWORKS 常用术语。用户命名、参数、脚本、外部错误详情和日志保留原文。

在 CAD 编辑区域内按 S 搜索中英文命令，F9 折叠或展开特征设计树。选中特征后按 F2 重命名。Ctrl+1 至 Ctrl+6 切换前、后、左、右、上、下视图，Ctrl+7 切换至等轴测，选中平面后按 Ctrl+8 正视于。输入框保留各自的键盘操作。图标源文件和生成方法见 [品牌说明](../brand/README.md)。

## 修改后重建

退出开发版，在仓库根目录打开 PowerShell。按修改范围执行其中一条。

```powershell
.\Start-Studio.cmd --check
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tuzhu\build.ps1 -Target Studio
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tuzhu\build.ps1 -Target Cad
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tuzhu\build.ps1 -Target All
```

`--check` 检查入口与 CAD 版本。`Studio` 重建界面、服务端和桌面端。`Cad` 重建 CAD 页面并保留现有插件目录。首次安装、缺少插件配置或显式执行 `.\Start-Studio.cmd --refresh` 时才生成插件。刷新前请先结束正在运行的任务并退出应用，避免 Windows 锁住插件工作目录。脚本根据 Windows 的 `.venv\Scripts\python.exe` 配置插件，使用上游 `scripts/studio-dev-plugin.py` 加入 Studio 的作业技能。

## 版本和示例

- 主应用以 [Studio 0.1.22](https://github.com/amywork777/studio/commit/7f1a8409049bb7ac7cc4c3c9a5650f5642022b02) 为基础。
- CAD 编辑器以 [text-to-cad 0.11.30](https://github.com/amywork777/text-to-cad-upstream/commit/2ee994351bf1990b502462f019ebfaf5281cabf7) 为基础。修改编辑器时先将改动提交到本仓库的 `codex/tuzhu-studio-base`，再在 `main` 更新子模块引用。
- [暴力风扇](../studio-sample/turbo-fan-p1s/README.md)的 A 版总装可调整叶尖半径及握柄壁厚。[手机支架](../studio-sample/phone-stand/README.md)提供单件、装配、图纸和打印资料。
- 项目文件保存在用户选择的目录，项目索引默认保存在 `%USERPROFILE%\studio-projects`。示例副本与内置示例分别保存。
