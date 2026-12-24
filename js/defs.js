// 等级、奖杯、演练场示例等静态定义
export const LEVELS = [
  { lv: 1, name: "青铜学徒", min: 0, color: "#b0794f", soft: "#f6ece4", desc: "刚刚起步，保持好奇" },
  { lv: 2, name: "白银学徒", min: 10, color: "#7c8ba1", soft: "#eef1f6", desc: "已经写出第一段程序" },
  { lv: 3, name: "黄金码农", min: 25, color: "#d99a1e", soft: "#fdf4df", desc: "控制流与数据结构入门" },
  { lv: 4, name: "铂金工程师", min: 45, color: "#0e9f9a", soft: "#e2f6f5", desc: "模块化与异常处理得心应手" },
  { lv: 5, name: "钻石架构师", min: 65, color: "#3b82f6", soft: "#e6efff", desc: "面向对象与标准库融会贯通" },
  { lv: 6, name: "星耀大师", min: 85, color: "#8b5cf6", soft: "#f0eaff", desc: "只差最后一段冲刺" },
  { lv: 7, name: "传奇 Python 大师", min: 100, color: "#f97316", soft: "#fff0e3", desc: "全部课程与闯关通关，登顶！" },
];

export const SPECIAL_TROPHIES = [
  { id: "t_streak", name: "坚持之杯", icon: "🔥", color: "#f97316", desc: "连续学习满 3 天" },
  { id: "t_runner", name: "演算之杯", icon: "⚡", color: "#0ea5e9", desc: "累计运行代码 50 次" },
  { id: "t_master", name: "大师之杯", icon: "👑", color: "#eab308", desc: "总进度达到 100%，全部闯关通关" },
];

// 闯关通过线：5 题答对 4 题
export const PASS_LINE = 4;

export const REF_CATS = [
  { id: "all", name: "全部" },
  { id: "cheatsheet", name: "速查表" },
  { id: "keyword", name: "关键字" },
  { id: "builtin", name: "内置函数" },
  { id: "syntax", name: "语言参考" },
  { id: "module", name: "标准库模块" },
];

export const REF_GROUP_NAMES = {
  lexical: "词法分析",
  datamodel: "数据模型",
  execmodel: "执行模型",
  expressions: "表达式",
  simple_stmts: "简单语句",
  comp_stmts: "复合语句",
  compound_stmts: "复合语句",
  import: "导入系统",
  toplevel: "顶层组件",
};

export const PYODIDE_VERSION = "0.28.3";
export const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

export const SNIPPETS = [
  { id: "hello", title: "快速上手", desc: "变量、f-string 与输入输出", code: `# 快速上手：变量、f-string 与输入输出\nname = input("请输入你的名字：") or "易童"\nlevel = 3\nprint(f"你好，{name}！当前等级 Lv.{level}")\nfor i in range(1, 4):\n    print(f"第 {i} 天打卡：继续加油")\n`, stdin: "易总\n" },
  { id: "loop", title: "循环与判断", desc: "for / if / 累加器", code: `# 统计 1~100 中能被 3 整除的数\nnums = [i for i in range(1, 101) if i % 3 == 0]\nprint("个数：", len(nums))\nprint("前 10 个：", nums[:10])\nprint("总和：", sum(nums))\n` },
  { id: "func", title: "函数与默认参数", desc: "def / 默认值 / *args", code: `def average(*scores, precision=2):\n    """返回平均分，保留 precision 位小数。"""\n    if not scores:\n        return 0\n    return round(sum(scores) / len(scores), precision)\n\nprint(average(88, 95, 76))\nprint(average(100, 99, precision=1))\nprint(average())\n` },
  { id: "class", title: "类与继承", desc: "class / __init__ / super", code: `class Vehicle:\n    def __init__(self, name, speed):\n        self.name = name\n        self.speed = speed\n    def describe(self):\n        return f"{self.name} 最高时速 {self.speed} km/h"\n\nclass Car(Vehicle):\n    def __init__(self, name, speed, seats):\n        super().__init__(name, speed)\n        self.seats = seats\n    def describe(self):\n        return super().describe() + f"，{self.seats} 座"\n\nfor v in (Vehicle("自行车", 25), Car("小汽车", 180, 5)):\n    print(v.describe())\n` },
  { id: "file", title: "文件读写", desc: "with open / 逐行读取", code: `data = ["Python 大师之路", "第 1 行", "第 2 行", "第 3 行"]\nwith open("playground.txt", "w", encoding="utf-8") as f:\n    f.write("\\n".join(data))\n\nwith open("playground.txt", encoding="utf-8") as f:\n    for i, line in enumerate(f, 1):\n        print(i, line.rstrip())\n\nimport os\nos.remove("playground.txt")\nprint("已清理临时文件")\n` },
  { id: "error", title: "异常处理", desc: "try / except / finally", code: `def to_number(text):\n    try:\n        return float(text)\n    except ValueError:\n        print(f"无法转换：{text!r}")\n        return None\n    finally:\n        print("本次转换结束")\n\nfor item in ["3.14", "abc", "42"]:\n    print("->", to_number(item))\n` },
  { id: "regex", title: "正则表达式", desc: "re.findall / sub", code: `import re\ntext = "联系方式：138-1234-5678，备用 027-8888-6666"\nphones = re.findall(r"\\d{3}-\\d{4}-\\d{4}", text)\nprint("手机号：", phones)\nprint("隐藏数字：", re.sub(r"\\d", "*", text))\n` },
  { id: "json", title: "JSON 与字典", desc: "json.dumps / loads", code: `import json\ndata = {"name": "易童", "skills": ["Python", "数据分析"], "level": 3}\ns = json.dumps(data, ensure_ascii=False, indent=2)\nprint(s)\nback = json.loads(s)\nprint("技能数量：", len(back["skills"]))\n` },
  { id: "sort", title: "排序算法：冒泡排序", desc: "手写排序感受算法", code: `def bubble_sort(arr):\n    a = arr[:]\n    n = len(a)\n    for i in range(n - 1):\n        swapped = False\n        for j in range(n - 1 - i):\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n                swapped = True\n        if not swapped:\n            break\n    return a\n\nprint(bubble_sort([5, 2, 9, 1, 5, 6]))\n` },
  { id: "gen", title: "生成器", desc: "yield / 惰性求值", code: `def fib(n):\n    a, b = 0, 1\n    for _ in range(n):\n        yield a\n        a, b = b, a + b\n\nprint(list(fib(10)))\nprint(sum(fib(20)))\n` },
  { id: "datetime", title: "日期与时间", desc: "datetime / timedelta", code: `from datetime import datetime, timedelta\nnow = datetime(2026, 12, 24, 9, 0)\nprint("今天：", now.strftime("%Y-%m-%d %A"))\nprint("7 天后：", (now + timedelta(days=7)).strftime("%Y-%m-%d"))\nprint("今年第 %d 天" % now.timetuple().tm_yday)\n` },
];

export const DEFAULT_SNIPPET = `# 在下方编写你的 Python 代码，点击「运行」或按 Ctrl/⌘ + Enter 执行\nprint("Hello, Python 大师！")\n\nfor i in range(1, 6):\n    print("*" * i)\n`;
