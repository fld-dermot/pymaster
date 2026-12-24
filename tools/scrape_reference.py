#!/usr/bin/env python3
"""生成「Python 语法查询库」数据：内置函数、语言参考、标准库模块索引 + 精编速查表。"""
import json, os, re, time, urllib.request
from bs4 import BeautifulSoup

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw", "ref")
os.makedirs(RAW, exist_ok=True)
ROOT = "https://docs.python.org/zh-cn/3/"
PAGES = {
    "functions": "library/functions.html",
    "modindex": "py-modindex.html",
    "lexical": "reference/lexical_analysis.html",
    "datamodel": "reference/datamodel.html",
    "execmodel": "reference/executionmodel.html",
    "expressions": "reference/expressions.html",
    "simple_stmts": "reference/simple_stmts.html",
    "compound_stmts": "reference/compound_stmts.html",
    "import": "reference/import.html",
    "toplevel": "reference/toplevel_components.html",
}


def fetch(key, path):
    fp = os.path.join(RAW, path.replace("/", "_"))
    if os.path.exists(fp) and os.path.getsize(fp) > 1000:
        return open(fp, encoding="utf-8").read()
    req = urllib.request.Request(ROOT + path, headers={"User-Agent": "Mozilla/5.0 (learning-app-builder)"})
    html = urllib.request.urlopen(req, timeout=40).read().decode("utf-8")
    open(fp, "w", encoding="utf-8").write(html)
    return html


def clean_text(s):
    return re.sub(r"\s+", " ", s).strip()


def strip_prompts(code):
    """把交互式 >>> 示例转为可直接运行的脚本（去掉输出行）。"""
    lines = code.splitlines()
    out, i, in_block = [], 0, False
    while i < len(lines):
        ln = lines[i]
        if ln.startswith(">>> "):
            out.append(ln[4:]); in_block = True
        elif ln.startswith("... "):
            out.append(ln[4:])
        elif ln.strip() == "..." and in_block:
            out.append("")
        elif ln.startswith(">>>"):
            out.append(ln[3:].lstrip()); in_block = True
        else:
            # 输出行：丢弃
            pass
        i += 1
    return "\n".join(out).strip("\n")


BUILTIN_EXAMPLE_OVERRIDE = {
    "input": ('name = input("请输入你的名字：")\nprint("你好，", name + "！")', "易童\n"),
    "iter": ("nums = [1, 2, 3]\nit = iter(nums)\nprint(next(it), next(it), next(it))", ""),
    "open": ('with open("demo_open.txt", "w", encoding="utf-8") as f:\n    f.write("你好，open")\n\nwith open("demo_open.txt", encoding="utf-8") as f:\n    print(f.read())\n\nimport os\nos.remove("demo_open.txt")', ""),
    "sentinel": ('sentinel = object()\nclass MyClass:\n    pass\n\nobj = MyClass()\nprint(obj is sentinel, obj is not sentinel)', ""),
    "super": ('class A:\n    def greet(self):\n        return "A"\n\nclass B(A):\n    def greet(self):\n        return super().greet() + " -> B"\n\nprint(B().greet())', ""),
    "__import__": ('math = __import__("math")\nprint(math.sqrt(16))', ""),
}


def build_builtins(soup):
    out = []
    for dl in soup.select("dl.py"):
        dt = dl.find("dt")
        if not dt or not dt.get("id"):
            continue
        name_el = dt.select_one(".sig-name")
        name = clean_text(name_el.get_text()) if name_el else dt.get("id")
        sig = clean_text(dt.get_text()).replace("¶", "").strip()
        dd = dl.find("dd")
        if not dd:
            continue
        # 摘要：第一个 p（不含嵌套 dl）
        p = next((x for x in dd.find_all("p") if x.find_parent("dl") is dl), None)
        desc = clean_text(p.get_text()) if p else ""
        if len(desc) > 460:
            desc = desc[:460].rstrip() + "…"
        example = ""
        pre = next((x for x in dd.find_all("pre") if x.find_parent("dl") is dl), None)
        if pre:
            code = pre.get_text()
            example = strip_prompts(code) if ">>>" in code else code.strip()
            if len(example) > 500:
                example = example[:500].rstrip() + "\n…"
        out.append({
            "id": "builtin-" + dt["id"], "cat": "builtin", "title": name,
            "sig": sig, "desc": desc, "example": example,
            "url": ROOT + "library/functions.html#" + dt["id"],
        })
        if name in BUILTIN_EXAMPLE_OVERRIDE:
            code, stdin = BUILTIN_EXAMPLE_OVERRIDE[name]
            out[-1]["example"] = code
            if stdin:
                out[-1]["example_stdin"] = stdin
    return out


def build_syntax(key, path, soup):
    out = []
    body = soup.select_one("div.body[role=main]") or soup.select_one("div.body")
    if not body:
        return out
    page_url = ROOT + path
    for sec in body.find_all("section"):
        sid = sec.get("id")
        if not sid:
            continue
        # 只取带直接标题的子节
        h = None
        for ch in sec.find_all(recursive=False):
            if ch.name in ("h1", "h2", "h3", "h4"):
                h = ch
                break
        if h is None:
            continue
        for a in h.select("a.headerlink"):
            a.decompose()
        title = clean_text(h.get_text())
        if not title:
            continue
        # 摘要：直接子级段落
        paras = [clean_text(p.get_text()) for p in sec.find_all("p") if p.find_parent("section") is sec]
        summary = " ".join([p for p in paras if p])[:420]
        if len(summary) == 420:
            summary = summary.rstrip() + "…"
        # 语法片段：直接归属本节的 pre
        syn = []
        for pre in sec.find_all("pre"):
            if pre.find_parent("section") is not sec:
                continue
            code = clean_text(pre.get_text()) if False else pre.get_text().strip()
            code = re.sub(r"\n{3,}", "\n\n", code)
            if len(code) > 700:
                code = code[:700].rstrip() + "\n…"
            syn.append(code)
            if len(syn) >= 3:
                break
        out.append({
            "id": f"syntax-{key}-{sid}", "cat": "syntax", "group": key,
            "title": title, "desc": summary, "syntax": syn,
            "url": f"{page_url}#{sid}",
        })
    return out


def build_modules(soup, zh_map):
    out, seen = [], set()
    for tr in soup.select("table.indextable tr"):
        tds = tr.find_all("td")
        if len(tds) < 3:
            continue
        a = tds[1].find("a")
        if not a:
            continue
        name = clean_text(a.get_text())
        href = a.get("href", "")
        desc_en = clean_text(tds[2].get_text())
        if name in seen or not href:
            continue
        seen.add(name)
        url = ROOT + href.lstrip("./")
        zh = zh_map.get(name, "")
        desc = zh if zh else desc_en
        if zh and desc_en:
            desc = zh + "（" + desc_en[:110] + "）" if len(desc_en) < 90 else zh + " · " + desc_en[:110]
        out.append({"id": "module-" + name, "cat": "module", "title": name,
                    "desc": desc or "标准库模块", "desc_en": desc_en, "url": url})
    return out


KEYWORDS = [
    ("False", "假值常量", "布尔类型假值，bool(False) 为 False。", "print(bool(False), 0 == 1)"),
    ("None", "空值常量", "表示「没有值」，常用于默认返回值和占位。", "x = None\nprint(x is None)"),
    ("True", "真值常量", "布尔类型真值。", "print(bool(True), 1 == 1)"),
    ("and", "逻辑与", "两边都为真时结果为真；否则返回第一个假值（短路求值）。", "print(True and 'ok', 0 and 'ok')"),
    ("as", "别名", "为导入的模块/对象起别名，或在 with/except 中绑定对象。", "import math as m\nprint(m.sqrt(9))"),
    ("assert", "断言", "条件为假时抛出 AssertionError，常用于调试与测试。", "score = 95\nassert score >= 60, '不及格'\nprint('断言通过')"),
    ("async", "异步声明", "声明异步函数（协程）或在其中使用 async for / async with。", "import asyncio\n\nasync def main():\n    await asyncio.sleep(0)\n    return '异步完成'\n\nprint(asyncio.run(main()))"),
    ("await", "等待协程", "挂起当前协程，等待另一个协程完成并取得结果（只能在 async 函数内使用）。", "import asyncio\n\nasync def main():\n    await asyncio.sleep(0)\n    return 42\n\nprint(asyncio.run(main()))"),
    ("break", "跳出循环", "立即结束当前所在的 for / while 循环。", "for i in range(10):\n    if i == 3:\n        break\n    print(i, end=' ')"),
    ("class", "定义类", "创建一个新类（对象类型），类体包含属性和方法。", "class Dog:\n    def bark(self):\n        return '汪汪'\n\nprint(Dog().bark())"),
    ("continue", "继续下一轮", "跳过本次循环剩余语句，直接进入下一次迭代。", "for i in range(5):\n    if i % 2 == 0:\n        continue\n    print(i, end=' ')"),
    ("def", "定义函数", "定义一个可复用函数，函数体需缩进。", "def add(a, b):\n    return a + b\n\nprint(add(2, 3))"),
    ("del", "删除引用", "删除变量、列表元素或字典键。", "a = [1, 2, 3]\ndel a[1]\nprint(a)"),
    ("elif", "否则如果", "if 条件不成立时继续判断的分支。", "score = 80\nif score >= 90:\n    print('优')\nelif score >= 60:\n    print('及格')\nelse:\n    print('不及格')"),
    ("else", "否则", "if/for/while/try 的兜底分支；循环的 else 在未 break 时执行。", "for n in range(2, 6):\n    print(n, end=' ')\nelse:\n    print('循环正常结束')"),
    ("except", "捕获异常", "捕获并处理 try 块中抛出的指定类型异常。", "try:\n    1 / 0\nexcept ZeroDivisionError as e:\n    print('出错：', e)"),
    ("finally", "最终清理", "无论是否发生异常都会执行的代码块，常用于释放资源。", "try:\n    print('执行')\nfinally:\n    print('清理完成')"),
    ("for", "遍历循环", "遍历可迭代对象（列表、字符串、range、字典等）中的每个元素。", "for i, ch in enumerate('abc'):\n    print(i, ch)"),
    ("from", "从…导入", "从模块中导入指定名称，或与 import 连用形成 from ... import ...。", "from math import sqrt\nprint(sqrt(16))"),
    ("global", "全局声明", "在函数内部声明使用并修改模块级变量。", "count = 0\n\ndef inc():\n    global count\n    count += 1\n\ninc()\nprint(count)"),
    ("if", "条件判断", "条件为真时执行对应代码块。", "age = 20\nif age >= 18:\n    print('成年')"),
    ("import", "导入模块", "导入模块或包，使其中功能可用。", "import random\nprint(random.randint(1, 10))"),
    ("in", "成员判断", "判断元素是否在序列/集合/字典中；也用于 for 循环。", "print('py' in 'python', 3 in [1, 2, 3])"),
    ("is", "身份判断", "判断两个变量是否引用同一个对象（比较 id）。", "a = [1]\nb = a\nprint(a is b, a == [1])"),
    ("lambda", "匿名函数", "创建只有单个表达式的匿名函数。", "square = lambda x: x * x\nprint(square(6))"),
    ("nonlocal", "非局部声明", "在嵌套函数中声明使用并修改外层函数的变量。", "def outer():\n    x = 0\n    def inner():\n        nonlocal x\n        x += 1\n    inner()\n    return x\n\nprint(outer())"),
    ("not", "逻辑非", "取反布尔值。", "print(not True, not 0)"),
    ("or", "逻辑或", "任一为真即真；返回第一个为真的值（短路求值）。", "print(False or 'default', 'a' or 'b')"),
    ("pass", "空语句", "占位语句，什么也不做，保持语法完整。", "def todo():\n    pass\n\nprint('占位函数已定义')"),
    ("raise", "抛出异常", "主动抛出一个异常实例或异常类。", "try:\n    raise ValueError('参数不合法')\nexcept ValueError as e:\n    print(e)"),
    ("return", "返回", "结束函数并把结果返回给调用者；无返回值时为 None。", "def hello(name):\n    return f'你好，{name}'\n\nprint(hello('易童'))"),
    ("try", "异常尝试", "包裹可能出错的代码，配合 except / else / finally 使用。", "try:\n    n = int('42')\nexcept ValueError:\n    n = 0\nprint(n)"),
    ("while", "条件循环", "只要条件为真就反复执行循环体。", "n = 3\nwhile n > 0:\n    print(n, end=' ')\n    n -= 1"),
    ("with", "上下文管理", "进入上下文自动获取资源、退出时自动清理（如自动关闭文件）。", "with open('kw_demo.txt', 'w', encoding='utf-8') as f:\n    f.write('hello')\nprint('文件已关闭', f.closed)\nimport os; os.remove('kw_demo.txt')"),
    ("yield", "产出值", "在生成器函数中产出一个值并暂停执行，下次迭代继续。", "def count(n):\n    for i in range(n):\n        yield i\n\nprint(list(count(4)))"),
    ("match", "模式匹配", "根据值/结构匹配多个模式（Python 3.10+）。", "def http(status):\n    match status:\n        case 200:\n            return 'OK'\n        case 404:\n            return 'Not Found'\n        case _:\n            return 'Other'\n\nprint(http(200), http(500))"),
    ("case", "匹配分支", "match 语句中的一个模式分支，可用 _ 作通配兜底。", "point = (0, 5)\nmatch point:\n    case (0, 0):\n        print('原点')\n    case (0, y):\n        print('Y 轴', y)"),
]

CHEATS = [
    ("变量与赋值", "name = value", "无需声明类型；支持链式赋值 a = b = 1、解包 a, b = 1, 2、交换 a, b = b, a。", "a, b = 1, 2\na, b = b, a\nprint(a, b)"),
    ("数字运算", "+  -  *  /  //  %  **", "/ 返回浮点数；// 向下取整；% 取余；** 幂运算；支持大整数。", "print(17 // 3, 17 % 3, 2 ** 10, 8 / 5)"),
    ("比较与链式比较", "a < b <= c", "返回布尔值；支持链式写法 0 <= x < 100。", "x = 75\nprint(0 <= x < 100)"),
    ("字符串常用方法", "s.strip()  s.split()  s.join(iterable)  s.replace(a, b)  s.find(x)", "字符串不可变，方法返回新字符串。", "s = '  hello python  '\nprint(s.strip().upper())\nprint('-'.join(['a', 'b', 'c']))\nprint('hello'.replace('l', 'L'))"),
    ("f-string 格式化", "f\"{value:.2f}\"  f\"{name!r}\"  f\"{n:>5}\"", "{} 内可写表达式；:.2f 保留两位小数；!r 用 repr；:>5 右对齐；{x=} 调试输出。", "price, qty = 12.5, 3\nprint(f'总价：{price * qty:.2f} 元')\nprint(f'{qty=}')\nprint(f'{\"hi\":>6}|')"),
    ("列表操作", "lst.append(x)  lst.extend(it)  lst.insert(i, x)  lst.pop()  lst.sort()", "列表可变；append 追加单个元素，extend 合并可迭代对象的元素；sort 原地排序。", "nums = [3, 1, 2]\nnums.append(4)\nnums.sort()\nprint(nums, nums[::-1])"),
    ("列表推导式", "[表达式 for x in 可迭代对象 if 条件]", "一行生成列表；也可写嵌套 for；字典/集合同理。", "squares = [x * x for x in range(6) if x % 2 == 0]\nprint(squares)"),
    ("字典操作", "d[key]  d.get(key, default)  d.items()  d.keys()  d.values()  d.update()", "键必须可哈希；get 取值不报错；items() 便于同时遍历键值；Python 3.7+ 保持插入顺序。", "d = {'a': 1, 'b': 2}\nprint(d.get('c', 0), list(d.items()))\nd.update({'c': 3})\nprint(d)"),
    ("集合运算", "set(iterable)  a | b  a & b  a - b  a ^ b", "无序、不重复；支持并、交、差、对称差。", "a, b = {1, 2, 3}, {2, 3, 4}\nprint(a | b, a & b, a - b, a ^ b)"),
    ("切片", "seq[start:stop:step]", "左闭右开；省略表示到端点；step 为负可倒序。", "s = 'Python'\nprint(s[1:4], s[::-1], s[::2])"),
    ("条件表达式", "x if 条件 else y", "单行三元表达式，适合简单二选一。", "score = 58\nprint('及格' if score >= 60 else '不及格')"),
    ("for 循环", "for 变量 in 可迭代对象:", "遍历元素；range(start, stop, step) 生成整数序列；enumerate 同时取索引。", "for i, v in enumerate(['a', 'b', 'c']):\n    print(i, v)"),
    ("while 循环", "while 条件:", "条件为真时重复执行，记得在循环体内更新条件变量，避免死循环。", "n = 0\nwhile n < 3:\n    print(n, end=' ')\n    n += 1"),
    ("函数定义与默认参数", "def func(a, b=10, *args, **kwargs):", "默认参数不要用可变对象；*args 收集位置参数为元组，**kwargs 收集关键字参数为字典。", "def greet(name, greeting='你好', *tags, **info):\n    print(greeting, name, tags, info)\n\ngreet('易童', '早上好', 'VIP', city='武汉')"),
    ("lambda 与高阶函数", "lambda 参数: 表达式", "适合传给 sorted / map / filter / max 等函数的短小匿名函数。", "data = [('小明', 88), ('小红', 95)]\nprint(sorted(data, key=lambda x: x[1], reverse=True))\nprint(list(map(lambda x: x * 2, [1, 2, 3])))"),
    ("推导式全家桶", "{k: v for ...}   {x for ...}   (x for ...)", "列表 / 字典 / 集合 / 生成器推导式，写法一致。", "d = {x: x * x for x in range(4)}\ns = {x % 3 for x in range(10)}\nprint(d, s)"),
    ("类定义", "class 类名:\n    def __init__(self, ...):\n    def 方法(self, ...):", "__init__ 初始化实例属性；实例方法的第一个参数是 self；__str__/__repr__ 控制显示。", "class Point:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __str__(self):\n        return f'({self.x}, {self.y})'\n\nprint(Point(3, 4))"),
    ("继承与 super", "class 子类(父类):  super().__init__(...)", "子类复用父类属性与方法，可重写方法并通过 super() 调用父类实现。", "class Animal:\n    def speak(self):\n        return '...'\n\nclass Dog(Animal):\n    def speak(self):\n        return '汪汪'\n\nprint(Dog().speak())"),
    ("异常处理", "try / except / else / finally", "except 按类型捕获；else 在无异常时执行；finally 总会执行；raise 主动抛出。", "try:\n    n = int('abc')\nexcept ValueError as e:\n    print('转换失败：', e)\nelse:\n    print('成功：', n)\nfinally:\n    print('结束')"),
    ("with 上下文管理", "with open(path, mode, encoding='utf-8') as f:", "离开代码块自动关闭文件/释放资源，即使发生异常也安全。", "with open('cheat_demo.txt', 'w', encoding='utf-8') as f:\n    f.write('你好，with')\n\nwith open('cheat_demo.txt', encoding='utf-8') as f:\n    print(f.read())\nimport os; os.remove('cheat_demo.txt')"),
    ("文件读写", "open(path, 'r'|'w'|'a'|'rb'|'wb', encoding='utf-8')", "r 读、w 覆盖写、a 追加、b 二进制；文本模式建议显式指定 encoding='utf-8'。", "with open('cheat_rw.txt', 'w', encoding='utf-8') as f:\n    f.write('第一行\\n第二行\\n')\nwith open('cheat_rw.txt', encoding='utf-8') as f:\n    print(f.readlines())\nimport os; os.remove('cheat_rw.txt')"),
    ("模块导入", "import 模块   /   from 模块 import 名称   /   import 模块 as 别名", "模块 = .py 文件；包 = 含 __init__.py 的目录；可用 dir() 查看模块内容。", "import math\nfrom math import sqrt\nprint(math.pi, sqrt(16))"),
    ("生成器", "yield", "函数中出现 yield 即成为生成器，惰性产出值，节省内存。", "def even(n):\n    for i in range(n):\n        if i % 2 == 0:\n            yield i\n\nprint(list(even(10)))"),
    ("装饰器", "@装饰器函数", "装饰器接收函数并返回新函数，用于在不修改原函数代码的前提下增加功能。", "def log(func):\n    def wrapper(*args, **kwargs):\n        print('调用', func.__name__)\n        return func(*args, **kwargs)\n    return wrapper\n\n@log\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))"),
    ("常用内置函数", "len  range  enumerate  zip  sorted  sum  min  max  any  all  isinstance  type", "高频内置函数，几乎所有 Python 代码都会用到。", "nums = [3, 1, 4, 1, 5]\nprint(len(nums), sum(nums), max(nums), sorted(set(nums)))\nprint(any(x > 4 for x in nums), all(x > 0 for x in nums))"),
]

MODULE_ZH = {
    "math": "数学函数（开方、三角、对数、常数等）",
    "cmath": "复数数学函数",
    "random": "伪随机数生成器（randint、choice、shuffle 等）",
    "statistics": "数理统计函数（均值、中位数、方差等）",
    "datetime": "日期和时间类型 date、time、datetime、timedelta",
    "time": "时间访问与转换（time、sleep、strftime）",
    "calendar": "日历相关函数",
    "re": "正则表达式操作（match、search、findall、sub）",
    "json": "JSON 编码与解码",
    "csv": "读写 CSV 表格文件",
    "os": "操作系统接口（文件、目录、环境变量）",
    "os.path": "常用路径操作（join、exists、basename）",
    "sys": "解释器相关（argv、path、version、stdin/stdout/stderr）",
    "pathlib": "面向对象的文件系统路径",
    "shutil": "高级文件操作（复制、移动、删除目录）",
    "glob": "Unix 风格通配符文件匹配",
    "tempfile": "创建临时文件和临时目录",
    "io": "处理流的核心工具（StringIO、BytesIO）",
    "collections": "容器数据类型（Counter、defaultdict、deque、namedtuple）",
    "itertools": "高效迭代器工具（chain、product、permutations、cycle）",
    "functools": "高阶函数工具（lru_cache、reduce、partial、wraps）",
    "operator": "标准运算符的函数形式",
    "string": "字符串常量与 Template 模板",
    "textwrap": "文本自动换行与缩进",
    "struct": "按 C 结构体格式打包与解包二进制数据",
    "zlib": "zlib 压缩与解压",
    "gzip": "gzip 文件读写",
    "bz2": "bzip2 压缩",
    "lzma": "LZMA 压缩",
    "hashlib": "安全哈希与消息摘要（md5、sha256 等）",
    "hmac": "基于密钥的消息认证",
    "base64": "Base64 等编码",
    "binascii": "二进制与 ASCII 编码转换",
    "bisect": "有序列表二分查找与插入",
    "array": "紧凑的定长类型数组",
    "queue": "线程安全的队列（Queue、LifoQueue）",
    "heapq": "堆队列算法（优先队列）",
    "threading": "基于线程的并行",
    "multiprocessing": "基于进程的并行",
    "concurrent.futures": "并发任务的高级接口（ThreadPoolExecutor、ProcessPoolExecutor）",
    "asyncio": "异步 I/O 与协程",
    "logging": "灵活的日志记录系统",
    "weakref": "弱引用（不阻止对象被垃圾回收）",
    "decimal": "十进制浮点运算（精确小数）",
    "fractions": "有理数分数运算",
    "unittest": "单元测试框架",
    "doctest": "测试文档字符串中的示例",
    "timeit": "小段代码的耗时测量",
    "argparse": "命令行参数解析",
    "sys.argv": "命令行参数列表",
    "urllib": "URL 处理与网络请求",
    "urllib.request": "打开 URL 读取网络资源",
    "urllib.parse": "解析与构造 URL",
    "http": "HTTP 相关模块",
    "email": "邮件消息解析与构造",
    "socket": "底层网络接口",
    "sqlite3": "SQLite 轻量数据库接口",
    "pickle": "Python 对象序列化",
    "copy": "浅拷贝与深拷贝",
    "types": "动态创建和查看类型",
    "typing": "类型注解支持",
    "dataclasses": "自动生成 __init__、__repr__ 等的数据类装饰器",
    "enum": "枚举类型支持",
    "abc": "抽象基类",
    "contextlib": "上下文管理器工具",
    "subprocess": "子进程管理",
    "warnings": "警告控制",
    "traceback": "打印与格式化异常堆栈",
    "pprint": "美观打印数据结构",
    "secrets": "生成安全随机数",
    "uuid": "生成 UUID 唯一标识",
    "codecs": "编解码器注册与基类",
    "unicodedata": "Unicode 字符数据库",
    "platform": "获取运行平台信息",
    "getpass": "不显示回显地输入密码",
    "importlib": "import 语句的实现",
    "builtins": "内置命名空间（所有内置函数与异常）",
    "numbers": "数值抽象基类",
    "cmath": "复数数学函数",
    "graphlib": "图结构拓扑排序",
    "zoneinfo": "IANA 时区支持",
    "tomllib": "解析 TOML 文件",
    "venv": "创建虚拟环境",
    "ensurepip": "安装 pip",
    "zipfile": "读写 ZIP 压缩包",
    "tarfile": "读写 tar 归档",
    "shelve": "持久化字典",
    "dbm": "简单键值数据库",
    "configparser": "INI 配置文件解析",
    "xml": "XML 处理",
    "html": "HTML 处理工具",
    "webbrowser": "打开浏览器窗口",
    "turtle": "海龟绘图（教学绘图）",
    "tkinter": "Tk GUI 界面库",
    "gettext": "多语言国际化支持",
    "locale": "地区文化设置",
    "difflib": "文件与序列差异比较",
    "filecmp": "文件与目录比较",
    "fnmatch": "文件名通配符匹配",
    "linecache": "随机访问文件的指定行",
    "shlex": "类 shell 语法词法分析",
    "signal": "异步信号处理",
    "mmap": "内存映射文件",
    "ctypes": "调用 C 动态链接库",
    "gc": "垃圾回收器接口",
    "inspect": "检查对象的内部信息",
    "atexit": "程序退出时执行清理",
    "faulthandler": "异常时打印 Python 堆栈",
    "tracemalloc": "跟踪内存分配",
    "random": "伪随机数生成器",
}


def main():
    soups = {k: BeautifulSoup(fetch(k, p), "html.parser") for k, p in PAGES.items()}
    entries = []
    # 1. builtins
    entries += build_builtins(soups["functions"])
    # 2. syntax
    for key in ["lexical", "datamodel", "execmodel", "expressions", "simple_stmts", "compound_stmts", "import", "toplevel"]:
        entries += build_syntax(key, PAGES[key], soups[key])
    # 3. modules
    entries += build_modules(soups["modindex"], MODULE_ZH)
    # 4. keywords
    for name, cat_label, desc, example in KEYWORDS:
        entries.append({"id": "keyword-" + name, "cat": "keyword", "title": name, "tag": cat_label,
                        "desc": desc, "example": example,
                        "url": ROOT + "reference/lexical_analysis.html#keywords"})
    # 5. cheatsheet
    for title, syntax, desc, example in CHEATS:
        entries.append({"id": "cheat-" + re.sub(r"\W+", "-", title), "cat": "cheatsheet", "title": title,
                        "syntax": [syntax], "desc": desc, "example": example,
                        "url": ROOT + "tutorial/index.html"})
    data = {"generated_at": time.strftime("%Y-%m-%d"), "source": ROOT, "entries": entries}
    out = os.path.join(HERE, "..", "data", "reference.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    from collections import Counter
    print(Counter(e["cat"] for e in entries), "total", len(entries), "bytes", os.path.getsize(out))


if __name__ == "__main__":
    main()
