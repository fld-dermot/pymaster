# PyMaster · Python 大师之路

一款为自己学习 Python 打造的**纯静态学习应用**：以 [Python 3 官方中文教程](https://docs.python.org/zh-cn/3/tutorial/) 为课程库，内置可在浏览器里直接运行的 Python 解释器（Pyodide / WebAssembly 版 CPython 3.13），配合闯关、奖杯、每日进展看板与语法查询库，打开网页即可学、可练、可验证。

> 无需安装 Python、无需后端、无需构建步骤。全部课程、闯关题、语法库均为静态 JSON，部署到 GitHub Pages 即可随时随地访问。

---

## 功能一览

| 模块 | 说明 |
| --- | --- |
| **学习路径** | 8 章 66 节，按「Python 速览 → 控制流工具 → 数据结构 → 模块 → 输入和输出 → 错误和异常 → 类 → 标准库」由浅入深排列，严格复刻官方教程结构，每节配一个可运行案例 |
| **章节闯关** | 每章一个闯关点，5 道题（单选 + 编程题，编程题带自动判分测试），答对 4 题即通过；通过后点亮该章专属奖杯并解锁下一章 |
| **等级与奖杯** | 总任务 74 项（66 节课 + 8 次闯关）；7 级等级：青铜学徒 → 白银学徒 → 黄金码农 → 铂金工程师 → 钻石架构师 → 星耀大师 → 传奇 Python 大师；8 座章节奖杯 + 3 座特别奖杯（坚持之杯 / 演算之杯 / 大师之杯） |
| **在线解释器** | 全部案例、闯关题、查询示例都能在页面内直接运行；支持标准输入 `input()`、死循环 10 秒超时自动终止、出错时只展示「你的代码」相关报错 |
| **演练场** | 独立代码编辑器：行号、Tab 缩进、自动缩进、`Ctrl/⌘ + Enter` 运行、示例片段库、代码暂存 |
| **语法查询库** | 725 条：速查表 25 + 关键字 37 + 内置函数 69 + 语言参考 274 + 标准库模块 320；支持关键词搜索、分类筛选、分页；示例可一键复制或直接送到演练场运行 |
| **个人看板** | 上传本人照片（自动裁切压缩为 480px）、编辑姓名 / 座右铭 / 自我介绍；大师进度环、章节进度、近 14 天学习柱状图、今日 vs 昨日 / 本周 vs 上周对比、连续学习天数、奖杯陈列墙 |
| **数据持久化** | 学习进度、资料、照片全部存在浏览器本地（`localStorage`），刷新不丢；首页底部可二次确认后重置全部数据 |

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

> 首次运行任意代码会从 CDN 加载 Pyodide 运行时（约十几 MB，首次约 5 秒，之后走浏览器缓存）；加载期间页面会显示「解释器加载中」状态提示。
> 若更换了 Pyodide 版本，请同步修改 `js/defs.js` 中的 `PYODIDE_VERSION` 与 `PYODIDE_CDN`。

---

## 目录结构

```
.
├── index.html                # 应用外壳：顶栏、导航、移动端底部 tabbar、SVG favicon
├── css/
│   └── style.css             # 全部样式（设计 token、组件、响应式断点、动效）
├── js/
│   ├── app.js                # Hash 路由（#/、#/learn、#/learn/:cid/:anchor、#/checkpoint/:cid、#/reference、#/playground）
│   ├── defs.js               # 等级、特别奖杯、语法库分类、Pyodide 配置、演练场示例
│   ├── data.js               # 课程 / 闯关 / 语法库数据加载单例
│   ├── store.js              # 学习状态与本地持久化（进度、每日统计、奖杯、资料）
│   ├── runner.js             # 主线程运行器：Worker 生命周期、超时控制、状态订阅
│   ├── py-worker.js          # Web Worker：Pyodide 加载与代码执行（stdout/stderr/input/测试判分）
│   ├── ui.js                 # 图标、奖杯 SVG、编辑器组件、语法高亮、弹层提示、彩带
│   ├── celebrate.js          # 奖杯 / 升级庆祝弹层
│   └── views/                # 页面视图：dashboard / learn / lesson / checkpoint / reference / playground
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
    ├── test_content.py       # 本地 CPython 预检：全部案例可运行、编程题参考答案通过测试、起始代码不通过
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
3. 等待 1~2 分钟，访问 `https://<用户名>.github.io/<仓库名>/`。

应用使用 Hash 路由，无需任何 404 重写或额外配置。

---

## 后续可迭代方向

- 增加更多查询维度的语法库（如 `datetime`、`sqlite3` 等常用模块的实战片段）
- 闯关题按难度分组、错题本与重做
- 学习笔记 / 收藏语法条目
- 通过 GitHub API 同步学习进度（当前仅本地存储，换设备不同步）
- PWA 离线缓存（Service Worker 缓存 Pyodide 与数据）
