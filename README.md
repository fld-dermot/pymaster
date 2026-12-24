# Python Master · Python 大师成长计划

一款为自己学习 Python 打造的**纯静态学习应用**：以 [Python 3 官方中文教程](https://docs.python.org/zh-cn/3/tutorial/) 为课程库，内置可在浏览器里直接运行的 Python 解释器（Pyodide / WebAssembly 版 CPython 3.13），配合闯关、奖杯、每日进展看板与语法查询库，打开网页即可学、可练、可验证。

> 无需安装 Python、无需后端、无需构建步骤。全部课程、闯关题、语法库均为静态 JSON，部署到 GitHub Pages 即可随时随地访问。

---

## 界面与设计

深蓝星空科技风，左侧固定导航栏 + 右侧主内容区（桌面端）；移动端侧栏自动收起为抽屉，并保留底部快捷导航。

**左侧导航（8 项）**：首页看板 · 学习中心 · 编程实验室 · 语法查询库 · 闯关挑战 · 学习统计 · 个人中心 · 设置；侧栏底部为座右铭与版本号。

### 首页看板（核心页面）

| 区域 | 内容 |
| --- | --- |
| **Hero 横幅** | 圆形头像（点击更换照片）、`你好，{姓名}！`、金色等级徽章 `LV.x 段位名`、座右铭、自我介绍、右侧 Python 双蛇 Logo 与蓝色光环 |
| **4 个统计卡** | 连续学习天数（↑+1）、累计学习时长（今日增量）、已完成课程（今日新增）、获得奖杯 |
| **我的 Python 大师成长进度** | 环形进度百分比、当前等级 + LV 徽章、渐变进度条、距下一级还差百分之几、下一等级名称；右上「查看详情」进学习统计 |
| **今日学习** | 今日学习时长 / 今日完成任务 / 今日代码练习三行数据 + 「学习趋势（近 7 天）」柱状图（今日高亮） |
| **我的荣誉奖杯** | 5 座段位奖杯横向陈列：编程启蒙者（Lv.1）· Python 学徒（Lv.2）· 语法掌控者（Lv.3）· 模块工程师（Lv.4）· Python 大师（Lv.7），达成等级即点亮；「查看全部」进学习统计看 16 座奖杯 |
| **今日学习目标** | 默认 3 条随行为自动打勾（完成任意课程 / 运行一次代码 / 挑战一次闯关），右上「编辑目标」可改写、增加自定义目标（自定义条目点击即可手动打勾）；右下「开始学习」直达下一节待学课程 |
| **最近学习记录** | 完成课程、挑战闯关、代码练习的时间与内容，点击可跳回对应页面；「查看更多」进学习统计 |
| **向 Python 大师迈进！** | 火箭插画 CTA 卡片，「开始闯关」直达下一个待挑战闯关 |

### 其他页面

| 页面 | 路由 | 说明 |
| --- | --- | --- |
| 学习中心 | `#/learn`、`#/learn/:章节`、`#/learn/:章节/:小节` | 8 章 66 节官方教程正文 + 每节一个可运行案例 + 标记完成 + 章末进入闯关 |
| 编程实验室 | `#/playground` | 自由编辑器（行号 / 自动缩进 / `Ctrl/⌘+Enter` 运行 / 示例库 / 代码暂存） |
| 语法查询库 | `#/reference` | 725 条可检索条目，示例可复制或一键送入编程实验室运行 |
| 闯关挑战 | `#/challenges`、`#/checkpoint/:章节` | 8 个闯关点总览；每关 5 题（单选 + 编程题自动判分），答对 4 题通过 |
| 学习统计 | `#/stats` | 14 天完成任务柱状图、今天 vs 昨天 / 本周 vs 上周对比、16 座奖杯全部陈列（段位 5 + 章节 8 + 特别 3）、完整学习记录 |
| 个人中心 | `#/profile` | 头像上传（自动裁方 480px 压缩）、姓名 / 座右铭 / 自我介绍编辑、学习档案汇总 |
| 设置 | `#/settings` | 今日目标管理（增删改）、学习数据概览与重置（二次确认）、关于与数据来源 |

---

## 功能一览

| 模块 | 说明 |
| --- | --- |
| **学习路径** | 8 章 66 节，按「Python 速览 → 控制流工具 → 数据结构（穿插）→ 模块 → 输入和输出 → 错误和异常 → 类 → 标准库」由浅入深排列，严格复刻官方教程结构，每节配一个可运行案例 |
| **章节闯关** | 每章一个闯关点，5 道题（单选 + 编程题带自动判分测试），答对 4 题即通过；通过后点亮该章奖杯并解锁下一章 |
| **等级与奖杯** | 总任务 74 项（66 节课 + 8 次闯关）；7 级段位：编程启蒙者 → Python 学徒 → 语法掌控者 → 模块工程师 → 面向对象设计师 → 标准库大师 → Python 大师；16 座奖杯 = 5 座段位奖杯 + 8 座章节奖杯 + 3 座特别奖杯（坚持之杯 / 演算之杯 / 大师之杯） |
| **在线解释器** | 全部案例、闯关题、查询示例都能在页面内直接运行；支持标准输入 `input()`、死循环 10 秒超时自动终止并重启、出错时只展示「你的代码」相关报错 |
| **语法查询库** | 725 条：速查表 25 + 关键字 37 + 内置函数 69 + 语言参考 274 + 标准库模块 320；支持关键词搜索、分类筛选、分页 |
| **数据持久化** | 学习进度、资料、照片、目标、记录全部存在浏览器本地 `localStorage`（key `pymaster_state_v1`），刷新不丢；旧版数据自动兼容迁移 |

### 统计口径说明

- **学习时长**：停留在课程 / 章节 / 闯关 / 编程实验室页面且页面可见时，每 10 秒累计 10 秒；累计学习时长 ≥1 小时按小时（保留 1 位小数）、≥10 小时取整，否则按分钟。
- **连续学习天数**：当日在课程、闯关、代码运行或学习时长（≥60 秒）任一有记录即算活跃，连续计算到昨日。
- **最近学习记录**：记录完成课程（取消完成会同步移除）、每次闯关提交（含得分百分比）、每日首次运行代码；最多保留 40 条。
- **今日目标**：每天首次打开自动生成 3 条默认目标；文本框内改写保留自动判定类型，新增条目为自定义目标（点击切换完成状态），最多 8 条。

---

## 本地运行

项目是纯静态站点，任选一种方式在项目根目录启动本地服务即可（**不要直接双击 `index.html`**，浏览器会因 `file://` 限制无法加载模块与 JSON）：

```bash
# 方式一：Python 自带静态服务器
python3 -m http.server 8765

# 方式二：Node
npx serve -l 8765
```

浏览器打开 <http://127.0.0.1:8765>。

> 首次运行任意代码会从 CDN 加载 Pyodide 运行时（约十几 MB，首次约 5 秒，之后走浏览器缓存）。
> 若更换了 Pyodide 版本，请同步修改 `js/py-worker.js` 中的 `PYODIDE_VER` 与 `PYODIDE_CDN`。

---

## 桌面单机版（macOS）

除网页版外，项目还提供一个原生桌面应用形态：**`Python Master.app`**（Swift + WKWebView 外壳，内置本地静态服务与 Pyodide 解释器）。

- **安装位置**：`/Applications/Python Master.app`（可在启动台直接打开；本机已安装）
- **重新构建**：`bash desktop/build.sh` → 产出 `dist/Python Master.app`，再复制到 `/Applications` 即可
- **离线可用**：应用包内自带网页资源、课程数据与 Pyodide v0.28.3 核心文件（`pyodide.js`、`pyodide.asm.js`、`pyodide.asm.wasm`、`python_stdlib.zip`、`pyodide-lock.json`，共约 12MB），运行代码不再依赖外网
- **原生体验**：独立窗口（1400×900，深色标题栏）、系统菜单（编辑/显示/窗口，支持 ⌘C/⌘V/⌘R 与缩放）、头像上传走系统文件选择框、外部链接自动交给默认浏览器
- **工作原理**：应用启动时在 `127.0.0.1:17865`（被占用则顺延）起一个仅本机可访问的静态服务，WKWebView 加载其中的页面；`js/py-worker.js` 会优先探测同源 `pyodide/` 目录，命中则用内置解释器，否则回退 CDN（网页版仍是 CDN）
- **数据存储**：桌面版使用独立的 WebKit 本地存储（与浏览器网页版互不影响），窗口关闭即退出应用，学习数据自动保存

### 安装包（DMG / IPA）

| 平台 | 产物 | 生成方式 | 说明 |
|---|---|---|---|
| macOS | `dist/PythonMaster-1.0.0-macOS.dmg`（约 8 MB） | `bash desktop/build_dmg.sh` | 双击打开镜像，把 `Python Master.app` 拖进 `Applications` 即安装。应用为本机 ad-hoc 签名（未公证），从网络下载后首次打开需在「系统设置 → 隐私与安全性」点「仍要打开」一次 |
| iPad / iPhone | `dist/PythonMaster-iPadOS-1.0.0.ipa`（未签名，约 5.6 MB） | `bash ios/build_ipa.sh`（本地交叉编译，无需 Xcode） | iPadOS 15+，iPad / iPhone 通用。IPA 未签名，不能双击安装，需自签工具安装（AltStore / Sideloadly / 爱思助手 / TrollStore 等）；免费 Apple ID 自签 7 天有效，付费开发者账号 1 年 |

iPad 横屏布局：`css/style.css` 为 1000~1120px 宽横屏设备（iPad mini 5 / 9.7 / 10.2 等 1024~1112pt）单独设了一档：模块排布与比例和 macOS 桌面版完全一致（左侧 196px 导航 + 4 列统计卡 + 成长进度/今日学习 1:1 + 荣誉奖杯/今日目标、最近记录/CTA 均 1.28:1 + 奖杯 5 列），仅内部字号、图标、间距等比缩小；iPad Pro / Air 等 ≥1133px 宽横屏直接套用桌面版规则；竖屏（768px）仍是抽屉式移动布局。

iPadOS 版工程在 `ios/`：`main.m`（Objective-C：UIApplication + WKWebView + POSIX 本地 HTTP 服务 + PHPicker 选头像）、`Info.plist`、`AppIcon-1024.png`、`build_ipa.sh`。构建依赖开源的 theos `iPhoneOS16.5.sdk`（仅本机使用、不入库），首次构建前执行：

```bash
git clone --filter=blob:none --no-checkout --depth 1 git@github.com:theos/sdks.git /tmp/theos-sdks
cd /tmp/theos-sdks && git sparse-checkout init --no-cone
# 按 ios/README-SDK.txt 写入稀疏规则（只取所需框架头文件与 tbd 链接桩，约 53 MB）
git checkout master && cp -R iPhoneOS16.5.sdk "<项目>/ios/vendor/"
```

---


## 目录结构

```
.
├── index.html                # 应用外壳：左侧栏（8 项导航 + 座右铭 + 版本）、移动端顶栏、底部 tabbar
├── css/
│   └── style.css             # 深蓝科技风设计体系：外壳、组件、首页看板、各页面、响应式
├── js/
│   ├── app.js                # Hash 路由、侧栏高亮、移动端抽屉、学习时长计时器
│   ├── defs.js               # 等级段位、段位奖杯、特别奖杯、语法库分类、Pyodide 配置、示例
│   ├── data.js               # 课程 / 闯关 / 语法库数据加载单例
│   ├── store.js              # 学习状态：进度、等级、奖杯、每日统计、学习时长、今日目标、最近记录
│   ├── runner.js             # 主线程运行器：Worker 生命周期、超时控制、状态订阅
│   ├── py-worker.js          # Web Worker：Pyodide 加载与代码执行（stdout/stderr/input/测试判分）
│   ├── ui.js                 # 图标、Python Logo、奖杯 SVG、头像压缩、编辑器、语法高亮、提示与彩带
│   ├── celebrate.js          # 奖杯 / 升级庆祝弹层
│   └── views/                # 页面视图
│       ├── dashboard.js      # 首页看板
│       ├── learn.js          # 学习中心 & 章节页
│       ├── lesson.js         # 课程小节页
│       ├── checkpoint.js     # 闯关答题页
│       ├── challenges.js     # 闯关挑战总览
│       ├── stats.js          # 学习统计
│       ├── profile.js        # 个人中心
│       ├── settings.js       # 设置
│       ├── reference.js      # 语法查询库
│       └── playground.js     # 编程实验室
├── ios/                      # iPadOS / iPhone 版（iOS 15+）
│   ├── main.m                # 原生外壳（ObjC）：POSIX 本地 HTTP 服务 + WKWebView + PHPicker 头像选择
│   ├── Info.plist            # Bundle ID：cn.fld-dermot.pymaster.ios，iPad / iPhone 通用
│   ├── AppIcon-1024.png      # 1024 不透明图标（脚本缩放出各尺寸图标）
│   ├── build_ipa.sh          # 本地交叉编译 → ad-hoc 签名 → dist/PythonMaster-iPadOS-<版本>.ipa
│   └── vendor/iPhoneOS16.5.sdk/  # theos iPhoneOS SDK 最小子集（构建缓存，不入库）
├── desktop/                  # macOS 桌面单机版
│   ├── main.swift            # 原生外壳：本地 HTTP 服务 + WKWebView 窗口 + 菜单 + 文件选择
│   ├── Info.plist            # 应用包信息（Bundle ID：cn.fld-dermot.pymaster）
│   ├── AppIcon.icns          # 应用图标（深蓝底 + Python 双蛇）
│   ├── build.sh              # 一键打包：下载/复用 Pyodide → 组装 .app → 编译 Swift → 临时签名
│   ├── build_dmg.sh          # 生成安装镜像 dist/PythonMaster-<版本>-macOS.dmg（含 Applications 快捷方式）
│   └── vendor/pyodide/       # 内置解释器文件（构建产物，不入库）
├── data/
│   ├── curriculum.json       # 8 章 66 节课程正文（清洗后的官方教程 HTML）+ 可运行案例
│   ├── quizzes.json          # 8 章闯关题（单选 / 编程题及测试代码）
│   └── reference.json        # 725 条语法查询库
└── tools/                    # 数据生成与自检脚本（仅开发时使用，站点运行不依赖）
    ├── scrape_tutorial.py    # 抓取官方教程并拆分为小节 → curriculum_raw.json
    ├── scrape_reference.py   # 抓取语言参考 / 内置函数 / 标准库 → reference.json
    ├── demos.py              # 66 节课程的可运行案例
    ├── quizzes.py            # 40 道闯关题
    ├── build_data.py         # 合并生成 curriculum.json 与 quizzes.json（校验每节都有案例）
    ├── test_content.py       # 本地 CPython 预检：全部案例可运行、编程题参考答案通过测试
    └── raw/                  # 抓取的原始页面缓存
```

---

## 课程与数据来源

- **课程正文**：Python 3 官方中文文档「教程」部分（<https://docs.python.org/zh-cn/3/tutorial/>），抓取日期 2026-12-24，覆盖速览、控制流、数据结构、模块、输入和输出、错误和异常、类、标准库（一）（二）共 9 个页面，按官方 h2 小节切分为 66 节，保留原文顺序、提示框与代码示例；每节额外配套一个本应用原创的可运行案例。
- **语法查询库**：来自官方中文文档的「Python 语言参考」「内置函数」「内置类型」「标准库」等页面，并补充了 25 条速查表与 37 个关键字的中文说明与示例。
- **版权与许可**：教程正文与语言参考内容引自 Python 官方中文文档，版权归 Python Software Foundation 所有，按 PSF 许可协议使用（见 <https://docs.python.org/zh-cn/3/license.html>）。案例、闯关题、看板与全部前端代码为本项目原创。

### 重新生成数据（可选）

修改 `tools/` 下的抓取逻辑、案例或闯关题后，依次执行：

```bash
python3 tools/scrape_tutorial.py     # 需联网抓取教程
python3 tools/scrape_reference.py    # 需联网抓取语言参考（含 Python 3.13 文档页面）
python3 tools/build_data.py          # 合并数据并校验每个小节都配了案例
python3 tools/test_content.py        # 本地 CPython 预检全部案例与编程题（需本机有 python3）
```

> 依赖：`beautifulsoup4`（`python3 -m pip install --user beautifulsoup4`）。

---

## 部署到 GitHub Pages

1. 将仓库推送到 GitHub（`main` 分支）。
2. 仓库 **Settings → Pages**：Source 选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`，保存。
3. 等待 1~2 分钟，访问 `https://<用户名>.github.io/pymaster/`。

应用使用 Hash 路由，无需任何 404 重写或额外配置。

---

## 后续可迭代方向

- 增加更多查询维度的语法库（如 `datetime`、`sqlite3` 等常用模块的实战片段）
- 闯关题按难度分组、错题本与重做
- 学习笔记 / 收藏语法条目
- 通过 GitHub API 同步学习进度（当前仅本地存储，换设备不同步）
- PWA 离线缓存（Service Worker 缓存 Pyodide 与数据；桌面单机版已内置解释器可离线使用）
