#!/usr/bin/env python3
"""每个小节的「案例操作」：可直接运行的示例代码（全部在 Pyodide 中验证）。"""
import textwrap

def d(code):
    return textwrap.dedent(code).strip("\n")


DEMOS = {
# ============ 第 1 章 Python 速览 ============
"intro:using-python-as-a-calculator": {
    "title": "把 Python 当作计算器",
    "code": d(r"""
        # 算术运算：+ - * / 以及括号
        print(2 + 2)
        print(50 - 5 * 6)
        print((50 - 5 * 6) / 4)   # 真除法：结果总是浮点数

        # 整数除法：// 向下取整，% 取余，** 求幂
        print(17 // 3, 17 % 3, 2 ** 10)
        print(8 / 5, type(8 / 5).__name__)

        # 字符串与列表也能用 + 和 *
        print("Python" * 3 + "!")
        print([1, 2] + [3, 4], ["py"] * 3)
    """),
    "note": "把 2 ** 10 改成 2 ** 100，看看 Python 的大整数有多强。",
},
"intro:first-steps-towards-programming": {
    "title": "变量、赋值与第一段程序",
    "code": d(r"""
        width = 20
        height = 5 * 9
        print("宽 × 高 =", width * height)

        # 变量不需要声明类型，赋值即创建
        name = "易童"
        age = 5
        print(name, "今年", age, "岁")

        # 同一行写多条语句（分号，了解即可，不推荐）
        a = 1; b = 2; print("a + b =", a + b)

        # 括号内可以自由换行
        total = (1 + 2 +
                 3 + 4)
        print("total =", total)
    """),
    "note": "试试把 height 改成 10 * 9，观察输出变化。",
},

# ============ 第 2 章 控制流工具 ============
"controlflow:if-statements": {
    "title": "if / elif / else 判断成绩等级",
    "code": d(r"""
        scores = [95, 82, 58]
        for score in scores:
            if score >= 90:
                level = "优秀"
            elif score >= 75:
                level = "良好"
            elif score >= 60:
                level = "及格"
            else:
                level = "待努力"
            print(f"{score} 分 -> {level}")
    """),
    "note": "缩进（通常是 4 个空格）决定代码块归属，是 Python 语法的核心。",
},
"controlflow:for-statements": {
    "title": "for 遍历列表与字典",
    "code": d(r"""
        words = ["cat", "window", "defenestrate"]
        for w in words:
            print(w, len(w))

        # 遍历字典的键值对
        knights = {"gallahad": "the pure", "robin": "the brave"}
        for k, v in knights.items():
            print(k, "->", v)

        # 遍历字符串
        for ch in "Py":
            print(ch, end=" ")
        print()
    """),
    "note": "for 可以遍历任何可迭代对象：列表、字符串、字典、range……",
},
"controlflow:the-range-function": {
    "title": "range() 生成数字序列",
    "code": d(r"""
        print(list(range(5)))            # 0 1 2 3 4
        print(list(range(2, 10, 3)))     # 起点 2，步长 3
        print(list(range(10, 0, -2)))    # 倒序

        for i in range(4):
            print(i, end=" ")
        print()

        # 经典用法：1 到 100 求和
        print("1+2+...+100 =", sum(range(1, 101)))
    """),
    "note": "range 产生的是「惰性序列」，不会一次性占用内存。",
},
"controlflow:break-and-continue-statements": {
    "title": "break 与 continue",
    "code": d(r"""
        # 找到 51~100 中第一个能被 7 整除的数
        for n in range(51, 100):
            if n % 7 != 0:
                continue        # 跳过本轮，进入下一次循环
            print("找到了：", n)
            break               # 直接结束整个循环

        # 只打印奇数
        for i in range(1, 10):
            if i % 2 == 0:
                continue
            print(i, end=" ")
        print()
    """),
    "note": "break 结束整个循环，continue 只跳过当前这一轮。",
},
"controlflow:else-clauses-on-loops": {
    "title": "循环的 else：用筛法找质数",
    "code": d(r"""
        for n in range(2, 20):
            for x in range(2, n):
                if n % x == 0:
                    print(n, "=", x, "*", n // x)
                    break
            else:
                # 内层循环没有被 break 打断时执行
                print(n, "是质数")
    """),
    "note": "else 属于循环而不是 if：只有循环正常结束（没被 break）才执行。",
},
"controlflow:pass-statements": {
    "title": "pass 占位语句",
    "code": d(r"""
        def init_logging():
            pass          # 先占个位置，以后再实现

        class Empty:
            pass

        for i in range(3):
            if i == 1:
                pass      # 什么也不做，保持结构完整
            else:
                print("i =", i)

        print("pass 演示结束")
    """),
    "note": "pass 是空操作，用于语法上必须写点什么的场合。",
},
"controlflow:match-statements": {
    "title": "match 模式匹配",
    "code": d(r"""
        def http_error(status):
            match status:
                case 400:
                    return "Bad request"
                case 404:
                    return "Not found"
                case 418:
                    return "I'm a teapot"
                case _:
                    return "Something's wrong with the internet"

        for code in (400, 404, 418, 500):
            print(code, "->", http_error(code))

        # 解包 + 模式匹配
        point = (1, 0)
        match point:
            case (0, 0):
                print("原点")
            case (x, 0):
                print("在 X 轴上，x =", x)
            case (0, y):
                print("在 Y 轴上，y =", y)
            case _:
                print("其他位置")
    """),
    "note": "match 是 Python 3.10 引入的结构化模式匹配，_ 是通配符。",
},
"controlflow:defining-functions": {
    "title": "定义函数：斐波那契数列",
    "code": d(r"""
        def fib(n):
            '''打印小于 n 的斐波那契数列。'''
            a, b = 0, 1
            while a < n:
                print(a, end=" ")
                a, b = b, a + b
            print()

        fib(100)
        print("文档字符串：", fib.__doc__)

        # 函数可以返回值
        def add(a, b):
            return a + b

        print("add(3, 4) =", add(3, 4))
    """),
    "note": "def 定义函数，三引号字符串是文档字符串，可用 __doc__ 查看。",
},
"controlflow:more-on-defining-functions": {
    "title": "默认参数与 input() 交互",
    "code": d(r"""
        def ask_ok(prompt, retries=4, reminder="请重试！"):
            while True:
                ok = input(prompt)
                if ok in ("y", "ye", "yes"):
                    return True
                if ok in ("n", "no", "nope"):
                    return False
                retries = retries - 1
                if retries < 0:
                    raise ValueError("无效的回答")
                print(reminder)

        print("结果：", ask_ok("继续吗？(y/n) "))
    """),
    "stdin": "maybe\ny\n",
    "note": "本例在下方「输入」框中预填了两行：第一行 maybe 触发重试，第二行 y 表示同意。也可以改成自己输入。",
},
"controlflow:intermezzo-coding-style": {
    "title": "PEP 8 编码风格速览",
    "code": d(r"""
        # 好风格：缩进 4 空格、运算符两侧留空格、命名见名知意
        def compute_total(prices, discount=0.9):
            total = sum(prices)
            return total * discount

        prices = [19.9, 29.5, 8.8]
        print("折后总价：", round(compute_total(prices), 2))

        # 常量用全大写
        MAX_RETRY = 3
        print("最多重试次数：", MAX_RETRY)

        # 每行不宜过长，逻辑复杂时拆成多个变量
        lines = ["第一行", "第二行"]
        joined = "\n".join(lines)
        print(joined)
    """),
    "note": "风格不决定代码能否运行，但决定别人（和未来的你）读起来累不累。",
},

# ============ 第 3 章 数据结构 ============
"datastructures:more-on-lists": {
    "title": "列表常用操作与列表推导式",
    "code": d(r"""
        fruits = ["orange", "apple", "pear", "banana", "kiwi"]
        fruits.append("grape")          # 末尾追加
        fruits.insert(0, "mango")       # 指定位置插入
        fruits.remove("pear")           # 按值删除
        last = fruits.pop()             # 弹出末尾元素
        print(fruits, "| 弹出:", last)

        fruits.sort(reverse=True)       # 原地排序
        print("降序：", fruits)

        # 列表推导式
        squares = [x ** 2 for x in range(6)]
        print("平方：", squares)

        # 切片：左闭右开
        nums = list(range(10))
        print(nums[2:5], nums[:3], nums[-2:], nums[::2])

        # 用列表当栈（后进先出）
        stack = [3, 4, 5]
        stack.append(6)
        print("出栈：", stack.pop())
    """),
    "note": "记住 append / extend / insert / remove / pop / sort 的区别。",
},
"datastructures:the-del-statement": {
    "title": "del 删除语句",
    "code": d(r"""
        a = [-1, 1, 66.25, 333, 333, 1234.5]
        del a[0]          # 删除指定下标
        print(a)
        del a[2:4]        # 删除切片
        print(a)
        del a[:]          # 清空列表
        print(a)

        # del 也能删除变量本身
        x = 10
        del x
        print("删除后再访问 x 会报错：NameError")
    """),
    "note": "del 按位置删除；remove 按值删除；pop 删除并返回该元素。",
},
"datastructures:tuples-and-sequences": {
    "title": "元组：打包与解包",
    "code": d(r"""
        t = 12345, 54321, "hello!"    # 元组打包
        x, y, z = t                    # 序列解包
        print(x, y, z, "| 类型：", type(t).__name__)

        # 单元素元组必须带逗号
        print(len(("hello",)), len(("hello")))

        # 索引与切片
        print(t[0], t[-1], t[1:3])

        # 常见用法：多变量交换、函数返回多个值
        a, b = 1, 2
        a, b = b, a
        print("交换后：", a, b)

        def min_max(nums):
            return min(nums), max(nums)
        low, high = min_max([7, 2, 9, 4])
        print("最小/最大：", low, high)
    """),
    "note": "元组不可变；需要「不可修改的有序集合」时就用它。",
},
"datastructures:sets": {
    "title": "集合与集合运算",
    "code": d(r"""
        # 自动去重
        basket = {"apple", "orange", "apple", "pear", "orange", "banana"}
        print("去重后：", sorted(basket))

        a = set("abracadabra")
        b = set("alacazam")
        print("a =", sorted(a))
        print("b =", sorted(b))
        print("并集 a|b：", sorted(a | b))
        print("交集 a&b：", sorted(a & b))
        print("差集 a-b：", sorted(a - b))
        print("对称差 a^b：", sorted(a ^ b))
        print("成员判断 'z' in a：", "z" in a)
    """),
    "note": "集合无序、去重、查找快（O(1)），适合判重与集合运算。",
},
"datastructures:dictionaries": {
    "title": "字典：键值映射",
    "code": d(r"""
        tel = {"jack": 4098, "sape": 4139}
        tel["guido"] = 4127            # 新增键值
        print(tel)
        print("jack 的电话：", tel["jack"], "| 共", len(tel), "人")
        print("键列表：", list(tel))      # 保持插入顺序
        print("排序后的键：", sorted(tel))
        print("'guido' in tel：", "guido" in tel)
        print("不存在的键用 get 给默认值：", tel.get("irv", "未知"))

        # 字典推导式
        squares = {x: x ** 2 for x in range(5)}
        print(squares)
    """),
    "note": "用 d[key] 取不存在的键会 KeyError，不确定时用 d.get(key, 默认值)。",
},
"datastructures:looping-techniques": {
    "title": "循环技巧：enumerate / zip / reversed / sorted",
    "code": d(r"""
        # enumerate：同时拿到下标和值
        for i, v in enumerate(["tic", "tac", "toe"], start=1):
            print(i, v)

        # zip：并行遍历多个序列
        questions = ["name", "quest", "favorite color"]
        answers = ["lancelot", "the holy grail", "blue"]
        for q, a in zip(questions, answers):
            print(f"{q}: {a}")

        # reversed：反向遍历
        for i in reversed(range(1, 10, 2)):
            print(i, end=" ")
        print()

        # sorted(set(...))：排序 + 去重
        for f in sorted(set(["apple", "banana", "apple", "pear"])):
            print(f, end=" ")
        print()
    """),
    "note": "想修改列表边遍历时请遍历副本（如 for x in lst[:]）。",
},
"datastructures:more-on-conditions": {
    "title": "深入条件控制",
    "code": d(r"""
        s1, s2 = "Hello", "World"
        print("链式比较 0 < len(s1) < 10：", 0 < len(s1) < 10)
        print("成员运算：", "a" in "cat", "at" in "cat")

        # is 比较身份（是否同一对象），== 比较值
        a = [1, 2, 3]
        b = a
        print("a is b：", a is b, "| a == [1,2,3]：", a == [1, 2, 3])
        print("s1 is s2：", s1 is s2, "| s1 is not s2：", s1 is not s2)

        # and / or 短路求值并返回操作数本身
        print(3 and "ok：3 为真，返回后者", 0 or "fallback：0 为假，返回后者")
        print(not 0, not "hello", not [])
    """),
    "note": "判断是否为 None 用 x is None，不要用 x == None。",
},
"datastructures:comparing-sequences-and-other-types": {
    "title": "序列比较规则",
    "code": d(r"""
        print((1, 2, 3) < (1, 2, 4))          # True：逐元素比，第 3 个分胜负
        print([1, 2, 3] < [1, 2, 4])          # True
        print("ABC" < "abd")                  # True：按码点比较，大写在前
        print([1, 2, 3] == [1, 2, 3])         # True
        print((1, 2, ("aa", "ab")) < (1, 2, ("aa", "ac")))   # 嵌套也能比

        # 不同类型比较可能报错
        try:
            print([1, 2] < "abc")
        except TypeError as e:
            print("TypeError：", e)
    """),
    "note": "比较规则：先比第一个元素，相同再比下一个，直到分出大小或长度耗尽。",
},

# ============ 第 4 章 模块 ============
"modules:more-on-modules": {
    "title": "导入模块的几种写法",
    "code": d(r"""
        import math
        print("math.pi =", math.pi, "| sqrt(16) =", math.sqrt(16))

        from math import factorial
        print("5! =", factorial(5))

        import math as m
        print("floor(3.7) =", m.floor(3.7))

        # 以脚本方式直接运行时，__name__ 为 '__main__'
        print("当前模块名 __name__ =", __name__)
        if __name__ == "__main__":
            print("这段代码只在直接运行时执行")
    """),
    "note": "__name__ 判断是模块既能被导入、又能直接运行的惯用法。",
},
"modules:standard-modules": {
    "title": "标准模块：sys 与 os",
    "code": d(r"""
        import sys, os

        print("Python 版本：", sys.version.split()[0])
        print("运行平台：", sys.platform)
        print("当前目录存在：", os.path.exists("."))
        print("已导入的模块数：", len(sys.modules))
        print("其中几个模块：", sorted(sys.modules)[:8])
        print("sys.path 的前 2 项：", sys.path[:2])
    """),
    "note": "sys 负责解释器相关，os 负责操作系统接口，几乎每个项目都会用到。",
},
"modules:the-dir-function": {
    "title": "用 dir() 探索模块",
    "code": d(r"""
        import math

        names = dir(math)
        print("math 模块共有", len(names), "个名字")
        public = [n for n in names if not n.startswith("_")]
        print("公开名字前 12 个：", public[:12])

        # 查找和三角函数有关的名字
        print("三角函数：", [n for n in public if "sin" in n or "cos" in n])

        # 不带参数的 dir()：返回当前作用域中的名字
        x = 1
        y = "hi"
        print("当前作用域中的名字：", [n for n in dir() if not n.startswith("_")])
    """),
    "note": "dir() 配合 help() 是探索标准库最快的方式。",
},
"modules:packages": {
    "title": "包与子模块导入",
    "code": d(r"""
        # 包 = 带 __init__.py 的目录，用点号访问子模块
        import urllib.parse
        result = urllib.parse.urlparse("https://docs.python.org:443/zh-cn/3/")
        print("协议：", result.scheme, "| 主机：", result.hostname, "| 端口：", result.port)

        from email.utils import parseaddr
        print("解析邮箱：", parseaddr("张三 <zhangsan@example.com>"))

        import xml.etree.ElementTree as ET
        root = ET.fromstring("<book><title>Python 大师之路</title></book>")
        print("XML 标题：", root.find("title").text)
    """),
    "note": "import a.b.c 中的 a.b 必须是一个包，导入的是 a.b.c 子模块。",
},

# ============ 第 5 章 输入与输出 ============
"io:fancier-output-formatting": {
    "title": "三种格式化输出方式",
    "code": d(r"""
        name, age, score = "易童", 5, 98.5678

        # 1. 老式 % 格式化
        print("你好，%s！年龄 %d，得分 %.2f" % (name, age, score))
        # 2. str.format()
        print("你好，{}！年龄 {}，得分 {:.2f}".format(name, age, score))
        # 3. f-string（推荐）
        print(f"你好，{name}！年龄 {age}，得分 {score:.2f}")

        # !r 用 repr，对齐与填充
        print(f"{name!r} 的长度是 {len(name)}")
        for item in ["apple", "banana", "kiwi"]:
            print(f"{item:<8}|{len(item):>3}|{item:^10}|")

        # 百分比与千分位
        print(f"{0.756:.1%}", f"{1234567:,}")
        print(str(3.14159), "|", repr(3.14159))
    """),
    "note": "日常开发优先用 f-string：可读性最好、性能也最好。",
},
"io:reading-and-writing-files": {
    "title": "文件读写（with 自动关闭）",
    "code": d(r"""
        # 写文件：w 模式会覆盖已有内容
        with open("demo_io.txt", "w", encoding="utf-8") as f:
            f.write("第一行：你好，文件！\n")
            f.write("第二行：Python 读写测试\n")

        # 一次性读取全部内容
        with open("demo_io.txt", encoding="utf-8") as f:
            content = f.read()
        print("--- 全部内容 ---")
        print(content)

        # 逐行读取
        with open("demo_io.txt", encoding="utf-8") as f:
            for i, line in enumerate(f, 1):
                print(f"第 {i} 行：{line.rstrip()}")

        # 追加模式 a
        with open("demo_io.txt", "a", encoding="utf-8") as f:
            f.write("第三行：追加的内容\n")
        with open("demo_io.txt", encoding="utf-8") as f:
            print("总行数：", len(f.readlines()))

        # 清理临时文件
        import os
        os.remove("demo_io.txt")
        print("已清理临时文件，存在吗？", os.path.exists("demo_io.txt"))
    """),
    "note": "文本文件一定显式写 encoding='utf-8'，避免中文乱码。",
},

# ============ 第 6 章 错误和异常 ============
"errors:syntax-errors": {
    "title": "语法错误：编译阶段就会报错",
    "code": d(r"""
        # 用 compile 捕获一段有语法错误的代码
        bad_code = "for i in range(3)\n    print(i)"   # 少了冒号

        try:
            compile(bad_code, "demo.py", "exec")
        except SyntaxError as e:
            print("错误类型：", type(e).__name__)
            print("错误信息：", e.msg)
            print("出错行号：", e.lineno)
            print("出错代码：", repr(e.text))

        # 正确写法可以正常编译
        compile("for i in range(3):\n    print(i)", "ok.py", "exec")
        print("修正后编译通过")
    """),
    "note": "SyntaxError 在代码执行前就会发生，整段程序一行都不会运行。",
},
"errors:exceptions": {
    "title": "常见运行时异常",
    "code": d(r"""
        cases = [
            ("10 * (1/0)", lambda: 10 * (1 / 0)),
            ("'2' + 2", lambda: "2" + 2),
            ("undefined_name", lambda: undefined_name),
            ("[1,2,3][9]", lambda: [1, 2, 3][9]),
            ("int('abc')", lambda: int("abc")),
            ("{1: 'a'}['x']", lambda: {1: "a"}["x"]),
        ]
        for expr, fn in cases:
            try:
                fn()
            except Exception as e:
                print(f"{expr:<16} -> {type(e).__name__}: {e}")
    """),
    "note": "异常是对象：类型说明「哪类错误」，消息说明「具体哪里错了」。",
},
"errors:handling-exceptions": {
    "title": "try / except / else / finally 完整结构",
    "code": d(r"""
        def divide(a, b):
            try:
                result = a / b
            except ZeroDivisionError as e:
                print("除数不能为 0 ->", e)
                return None
            except TypeError as e:
                print("类型不匹配 ->", e)
                return None
            else:
                print("计算成功：", result)
                return result
            finally:
                print("finally：无论是否出错都会执行")

        divide(10, 2)
        print("---")
        divide(10, 0)
        print("---")
        divide("10", 2)

        # 多个异常类型写在一个元组里
        try:
            raise ValueError("自定义的值错误")
        except (ValueError, KeyError) as e:
            print("用元组一次捕获多种：", type(e).__name__, e)
    """),
    "note": "except 从具体到宽泛排列；不要什么都不写就裸 except。",
},
"errors:raising-exceptions": {
    "title": "raise 主动抛出异常",
    "code": d(r"""
        def validate_age(age):
            if not isinstance(age, int):
                raise TypeError(f"年龄必须是整数，而不是 {type(age).__name__}")
            if age < 0 or age > 150:
                raise ValueError(f"年龄不合法：{age}")
            return age

        for bad in (18, -5, "18"):
            try:
                print("校验通过：", validate_age(bad))
            except (ValueError, TypeError) as e:
                print(type(e).__name__, "->", e)

        # 不带表达式的 raise：原样重新抛出当前异常
        try:
            try:
                1 / 0
            except ZeroDivisionError:
                print("记录日志后继续上抛")
                raise
        except ZeroDivisionError as e:
            print("外层再次捕获：", e)
    """),
    "note": "尽早对非法输入 raise，比让错误在深处爆发更容易排查。",
},
"errors:exception-chaining": {
    "title": "异常链：raise ... from ...",
    "code": d(r"""
        class DatabaseError(Exception):
            pass

        def fetch_record(rid):
            try:
                data = {"1": {"name": "易童"}}[rid]
            except KeyError as exc:
                raise DatabaseError(f"查询记录 {rid} 失败") from exc
            return data

        try:
            fetch_record("999")
        except DatabaseError as e:
            print("捕获：", e)
            print("原始原因：", repr(e.__cause__))
            print("异常链：", type(e).__name__, "<-", type(e.__cause__).__name__)
    """),
    "note": "from exc 保留原始异常作为 __cause__，排查问题时能一路回溯。",
},
"errors:user-defined-exceptions": {
    "title": "自定义异常类",
    "code": d(r"""
        class AppError(Exception):
            '''应用异常基类'''
            def __init__(self, message, code=0):
                super().__init__(message)
                self.code = code

        class InputError(AppError):
            '''输入错误'''
            pass

        try:
            raise InputError("输入格式有误", code=400)
        except AppError as e:
            print(f"[{e.code}] {type(e).__name__}: {e}")

        # 自定义异常让调用方可以按业务类型分别处理
        def parse_level(text):
            if text not in ("青铜", "白银", "黄金"):
                raise InputError(f"未知等级：{text}", code=422)
            return text

        try:
            parse_level("钻石")
        except InputError as e:
            print("捕获业务异常：", e, "| 错误码：", e.code)
    """),
    "note": "继承 Exception 即可自定义异常；建议一个业务模块定义一个基类。",
},
"errors:defining-clean-up-actions": {
    "title": "finally：确保清理代码一定执行",
    "code": d(r"""
        def safe_divide(a, b):
            try:
                print("开始计算")
                result = a / b
                return result
            finally:
                print("清理：执行 finally（无论是否异常）")

        try:
            print("结果：", safe_divide(10, 0))
        except ZeroDivisionError as e:
            print("ZeroDivisionError:", e)

        print("---")
        print("结果：", safe_divide(10, 2))

        # with 语句是 try/finally 的优雅封装
        with open("tmp_cleanup.txt", "w", encoding="utf-8") as f:
            f.write("临时数据")
        print("with 块结束后文件已自动关闭：", f.closed)
        import os
        os.remove("tmp_cleanup.txt")
    """),
    "note": "finally 在 return 之前执行；with 用于文件、锁、数据库连接最合适。",
},
"errors:predefined-clean-up-actions": {
    "title": "with 预定义的清理操作",
    "code": d(r"""
        with open("demo_with.txt", "w", encoding="utf-8") as f:
            f.write("hello with")

        # 即使 with 块内抛异常，文件也会被自动关闭
        try:
            with open("demo_with.txt", encoding="utf-8") as f:
                print("读到：", f.read())
                raise RuntimeError("with 块内出错")
        except RuntimeError as e:
            print("捕获：", e)
            print("文件仍被正确关闭：", f.closed)

        import os
        os.remove("demo_with.txt")
    """),
    "note": "任何实现了 __enter__ / __exit__ 的对象都能用于 with。",
},
"errors:raising-and-handling-multiple-unrelated-exceptions": {
    "title": "ExceptionGroup 与 except*",
    "code": d(r"""
        def check_values(values):
            errors = []
            for v in values:
                try:
                    if v < 0:
                        raise ValueError(f"负数：{v}")
                    if v > 100:
                        raise OverflowError(f"超出范围：{v}")
                except (ValueError, OverflowError) as e:
                    errors.append(e)
            if errors:
                raise ExceptionGroup("数据校验失败", errors)

        try:
            check_values([50, -3, 120, 80, -1])
        except* ValueError as eg:
            for e in eg.exceptions:
                print("ValueError:", e)
        except* OverflowError as eg2:
            for e in eg2.exceptions:
                print("OverflowError:", e)
    """),
    "note": "Python 3.11+ 支持：except* 把一组异常按类型拆分处理。",
},
"errors:enriching-exceptions-with-notes": {
    "title": "用 add_note() 给异常添加注记",
    "code": d(r"""
        def parse_port(text):
            try:
                port = int(text)
            except ValueError as e:
                e.add_note("收到的原始输入：" + repr(text))
                e.add_note("提示：端口应为 1-65535 的整数")
                raise
            return port

        try:
            parse_port("abc")
        except ValueError as e:
            print(type(e).__name__, ":", e)
            for note in e.__notes__:
                print("  注记：", note)
    """),
    "note": "__notes__ 会随异常堆栈一起打印，适合补充上下文而不丢失原始错误。",
},

# ============ 第 7 章 类 ============
"classes:a-word-about-names-and-objects": {
    "title": "名称、对象与别名",
    "code": d(r"""
        a = [1, 2, 3]
        b = a                 # 别名：b 和 a 指向同一个对象
        b.append(4)
        print("a =", a, "| a is b:", a is b)

        c = a[:]              # 切片产生新列表（浅拷贝）
        c.append(5)
        print("a =", a, "| c =", c, "| a is c:", a is c)

        print("id 比较：", id(a) == id(b), id(a) == id(c))

        # 不可变对象赋值是安全的
        x = "hello"
        y = x
        y = y + " world"
        print("x =", x, "| y =", y)
    """),
    "note": "Python 里变量是对象的「引用/别名」，理解这一点才能避开很多坑。",
},
"classes:python-scopes-and-namespaces": {
    "title": "作用域与 global / nonlocal",
    "code": d(r"""
        x = "全局 x"

        def outer():
            x = "outer 的局部 x"
            def inner():
                nonlocal x
                x = "被 inner 修改后的 x"
            inner()
            return x

        def show_global():
            global x
            x = "被函数修改后的全局 x"

        print(outer())
        print("调用前：", x)
        show_global()
        print("调用后：", x)

        # LEGB：Local -> Enclosing -> Global -> Built-in
        def test_scope():
            local_var = 1
            print("locals：", {k: v for k, v in locals().items() if k == "local_var"})
        test_scope()
    """),
    "note": "函数内给变量赋值默认创建局部变量；要改外部变量先声明 global / nonlocal。",
},
"classes:a-first-look-at-classes": {
    "title": "第一个类：Dog",
    "code": d(r"""
        class Dog:
            kind = "犬科"                 # 类属性：所有实例共享

            def __init__(self, name, age):
                self.name = name          # 实例属性
                self.age = age

            def bark(self):
                return f"{self.name}：汪汪！我今年 {self.age} 岁"

            def __repr__(self):
                return f"Dog({self.name!r}, {self.age})"

        d = Dog("旺财", 3)
        print(d.bark())
        print("实例访问类属性：", d.kind, "| 类访问：", Dog.kind)
        print("打印对象：", d)
        print("实例属性字典：", d.__dict__)
    """),
    "note": "__init__ 负责初始化实例属性；__repr__ 决定 print(对象) 看到的文本。",
},
"classes:random-remarks": {
    "title": "类属性、运算符重载与内省",
    "code": d(r"""
        class Counter:
            count = 0
            def __init__(self):
                Counter.count += 1

        a, b, c = Counter(), Counter(), Counter()
        print("创建的实例数：", Counter.count)

        class Point:
            def __init__(self, x, y):
                self.x, self.y = x, y
            def __add__(self, other):
                return Point(self.x + other.x, self.y + other.y)
            def __repr__(self):
                return f"Point({self.x}, {self.y})"

        p = Point(1, 2) + Point(3, 4)
        print("向量相加：", p)
        print("hasattr：", hasattr(p, "x"), "| getattr 默认值：", getattr(p, "z", "无此属性"))
        setattr(p, "z", 9)
        print("setattr 之后：", p.z)
    """),
    "note": "特殊方法（__add__、__len__、__iter__ 等）让自定义对象用起来和内置类型一样自然。",
},
"classes:inheritance": {
    "title": "继承与 super()",
    "code": d(r"""
        class Animal:
            def __init__(self, name):
                self.name = name
            def speak(self):
                return "..."
            def intro(self):
                return f"我是 {self.name}，我会说：{self.speak()}"

        class Dog(Animal):
            def speak(self):
                return "汪汪"

        class Cat(Animal):
            def speak(self):
                return "喵喵"

        class Puppy(Dog):
            def speak(self):
                return super().speak() + "（奶声奶气）"
            def intro(self):
                return "【幼犬】" + super().intro()

        for a in (Dog("旺财"), Cat("咪咪"), Puppy("小七")):
            print(a.intro())

        print("isinstance：", isinstance(Puppy("小七"), Animal))
        print("issubclass：", issubclass(Cat, Animal), issubclass(Dog, Cat))
    """),
    "note": "子类重写方法后仍可用 super() 调用父类版本；Python 支持多继承（MRO 顺序查找）。",
},
"classes:private-variables": {
    "title": "私有变量与名称修饰",
    "code": d(r"""
        class Mapping:
            def __init__(self, iterable):
                self.items_list = []
                self.__update(iterable)

            def update(self, iterable):
                for item in iterable:
                    self.items_list.append(item)

            __update = update      # 私有副本：子类重写 update 不影响 __init__

        class MappingSubclass(Mapping):
            def update(self, keys, values):
                for item in zip(keys, values):
                    self.items_list.append(item)

        print("父类：", end=" ")
        m = Mapping([1, 2, 3])
        print(m.items_list)

        print("子类：", end=" ")
        s = MappingSubclass(["a", "b"])
        print(s.items_list)

        class Secret:
            def __init__(self):
                self._protected = "受保护（约定：不要直接访问）"
                self.__private = "私有属性"
            def reveal(self):
                return self.__private

        sec = Secret()
        print(sec._protected)
        print(sec.reveal())
        print("名称修饰后可访问：", sec._Secret__private)
    """),
    "note": "双下划线开头的属性会被改名为 _类名__属性；单下划线只是约定。",
},
"classes:odds-and-ends": {
    "title": "dataclass 与空类",
    "code": d(r"""
        from dataclasses import dataclass, field

        @dataclass
        class Point:
            x: int
            y: int
            z: int = 0
            tags: list = field(default_factory=list)

        p = Point(1, 2, 3)
        print(p)
        print("自动生成 __eq__：", p == Point(1, 2, 3))

        p2 = Point(4, 5, tags=["demo"])
        print(p2, p2.tags)

        # 没有共同行为的简单容器，可以用空类
        class Employee:
            pass

        e = Employee()
        e.name = "易童"
        e.age = 5
        print(e.name, e.age)
    """),
    "note": "dataclass 自动生成 __init__ / __repr__ / __eq__，非常适合数据载体类。",
},
"classes:iterators": {
    "title": "自定义迭代器：__iter__ 与 __next__",
    "code": d(r"""
        class Reverse:
            '''倒序迭代器'''
            def __init__(self, data):
                self.data = data
                self.index = len(data)

            def __iter__(self):
                return self

            def __next__(self):
                if self.index == 0:
                    raise StopIteration
                self.index -= 1
                return self.data[self.index]

        for ch in Reverse("Python"):
            print(ch, end=" ")
        print()

        rev = Reverse([1, 2, 3])
        print("next：", next(rev), next(rev), next(rev))
        try:
            next(rev)
        except StopIteration:
            print("迭代结束：StopIteration")
    """),
    "note": "实现了 __iter__ 和 __next__ 的对象就是迭代器，可以被 for 消费。",
},
"classes:generators": {
    "title": "生成器：yield 的魔法",
    "code": d(r"""
        def reverse(data):
            for index in range(len(data) - 1, -1, -1):
                yield data[index]

        for ch in reverse("Python"):
            print(ch, end=" ")
        print()

        # 生成器是惰性的：调用函数不执行，next() 才开始
        def countdown(n):
            print("开始倒计时")
            while n > 0:
                yield n
                n -= 1

        gen = countdown(3)
        print("创建生成器，但函数体尚未执行")
        print("next ->", next(gen))
        print("剩余全部：", list(gen))
    """),
    "note": "生成器写法比手写迭代器简洁得多，而且自动处理 StopIteration。",
},
"classes:generator-expressions": {
    "title": "生成器表达式",
    "code": d(r"""
        # 语法与列表推导式相同，把 [] 换成 ()
        print("平方和：", sum(i * i for i in range(5)))
        print("最长单词长度：", max(len(w) for w in ["apple", "banana", "kiwi"]))
        print("转大写：", list(w.upper() for w in "hello world".split()))

        # 惰性求值：每次 next 才算一个
        gen = (i * i for i in range(6))
        print(next(gen), next(gen), "| 剩余：", list(gen))

        # 过滤
        print("偶数和：", sum(n for n in range(10) if n % 2 == 0))

        # 生成器表达式作为函数唯一参数时，括号可以省略
        print("任意为真：", any(n > 8 for n in range(10)))
    """),
    "note": "数据量大又只需遍历一次时，用生成器表达式替代列表推导式更省内存。",
},

# ============ 第 8 章 标准库 ============
"stdlib:operating-system-interface": {
    "title": "os 与 shutil：目录操作",
    "code": d(r"""
        import os, shutil

        print("当前目录：", os.getcwd())
        print("目录列表前 5 项：", sorted(os.listdir("."))[:5])
        print("路径拼接：", os.path.join("demo_dir", "sub", "a.txt"))

        os.makedirs("demo_dir/sub", exist_ok=True)
        print("创建目录成功：", os.path.isdir("demo_dir/sub"))
        with open("demo_dir/sub/a.txt", "w", encoding="utf-8") as f:
            f.write("hi")
        print("目录内容：", os.listdir("demo_dir/sub"))

        shutil.rmtree("demo_dir")
        print("删除目录成功，还存在吗？", os.path.exists("demo_dir"))
    """),
    "note": "os.makedirs(..., exist_ok=True) 可避免目录已存在时报错；删除目录用 shutil.rmtree。",
},
"stdlib:file-wildcards": {
    "title": "glob：通配符查找文件",
    "code": d(r"""
        import glob, os, shutil

        os.makedirs("demo_glob", exist_ok=True)
        for name in ["a.txt", "b.txt", "c.py", "readme.md"]:
            open(os.path.join("demo_glob", name), "w").close()

        print("所有 txt：", sorted(glob.glob("demo_glob/*.txt")))
        print("所有文件：", sorted(glob.glob("demo_glob/*")))
        print("递归查找 py：", glob.glob("demo_glob/**/*.py", recursive=True))

        shutil.rmtree("demo_glob")
    """),
    "note": "glob 支持 *、?、[seq] 通配符；** 配合 recursive=True 可递归目录。",
},
"stdlib:command-line-arguments": {
    "title": "argparse：解析命令行参数",
    "code": d(r"""
        import argparse, sys

        print("sys.argv 长度：", len(sys.argv), "| 第 0 项：", repr(sys.argv[0]))

        parser = argparse.ArgumentParser(description="问候程序")
        parser.add_argument("name", help="你的名字")
        parser.add_argument("--times", type=int, default=1, help="重复次数")
        parser.add_argument("--loud", action="store_true", help="是否大声说")

        # 在真实脚本中这里写 parser.parse_args()，读取命令行参数；
        # 浏览器里我们用固定列表模拟：python greet.py 易童 --times 2 --loud
        args = parser.parse_args(["易童", "--times", "2", "--loud"])
        print("解析结果：", args)

        for _ in range(args.times):
            msg = f"你好，{args.name}！"
            print(msg.upper() if args.loud else msg)
    """),
    "note": "argparse 会自动生成 --help 帮助信息，是写命令行工具的标准方式。",
},
"stdlib:error-output-redirection-and-program-termination": {
    "title": "sys.stdout / stderr 与 sys.exit",
    "code": d(r"""
        import sys

        print("标准输出 stdout：普通信息")
        print("标准错误 stderr：警告信息", file=sys.stderr)
        print("通过 print 的 file 参数可以指定输出流")

        # sys.exit 会终止程序，这里捕获它看看退出码
        try:
            sys.exit("程序结束（退出信息）")
        except SystemExit as e:
            print("捕获到 SystemExit，退出信息：", e.code)

        # 用数字退出码
        try:
            sys.exit(2)
        except SystemExit as e:
            print("退出码：", e.code, "| 是否为 0：", e.code == 0)
    """),
    "note": "退出码 0 表示正常结束，非 0 表示异常结束；stderr 专用于错误/警告信息。",
},
"stdlib:string-pattern-matching": {
    "title": "re 正则表达式",
    "code": d(r"""
        import re

        text = "张三: 138-1234-5678；李四: 139-8888-9999"
        phones = re.findall(r"\d{3}-\d{4}-\d{4}", text)
        print("所有手机号：", phones)

        m = re.search(r"(\w+): (\d{3})", text)
        print("search 整体：", m.group(0), "| 分组 1：", m.group(1), "| 分组 2：", m.group(2))

        print("替换：", re.sub(r"\d", "*", text))
        print("切分：", re.split(r"[；;]", text))
        print("匹配开头：", bool(re.match(r"张", text)))
    """),
    "note": "常用函数：findall / search / match / sub / split；复杂正则建议加 re.VERBOSE 并写注释。",
},
"stdlib:mathematics": {
    "title": "math、random、statistics",
    "code": d(r"""
        import math, random, statistics

        print("sqrt(16) =", math.sqrt(16), "| pi =", round(math.pi, 4))
        print("exp(0) =", math.exp(0), "| log10(100) =", math.log10(100), "| log2(8) =", math.log2(8))
        print("floor(2.9) =", math.floor(2.9), "| ceil(2.1) =", math.ceil(2.1))
        print("组合数 C(5,2) =", math.comb(5, 2), "| 最大公约数 =", math.gcd(48, 18))

        random.seed(42)                       # 固定种子，结果可复现
        print("随机整数：", random.randint(1, 100))
        print("随机抽样：", random.sample(range(10), 3))
        print("随机选择：", random.choice(["石头", "剪刀", "布"]))

        data = [2, 4, 4, 4, 5, 5, 7, 9]
        print("均值：", statistics.mean(data), "| 中位数：", statistics.median(data))
        print("方差：", round(statistics.variance(data), 2), "| 标准差：", round(statistics.stdev(data), 2))
    """),
    "note": "round() 是四舍六入五成双；需要严格四舍五入时用 decimal 模块。",
},
"stdlib:internet-access": {
    "title": "urllib 与 JSON（离线演示）",
    "code": d(r"""
        # 浏览器版解释器默认不能直接访问外网，
        # 这里演示 URL 编码与 JSON 解析；到本地 Python 中可取消注释发起真实请求。
        from urllib.request import urlopen
        from urllib.parse import urlencode, quote
        import json

        params = urlencode({"q": "Python 教程", "lang": "zh"})
        print("编码查询串：", params)
        print("URL 编码：", quote("中文 空格"))

        url = "https://docs.python.org/zh-cn/3/tutorial/index.html"
        print("目标地址：", url)
        # 本地 Python 中可执行：
        # html = urlopen(url, timeout=10).read().decode("utf-8")

        raw = json.dumps({"status": "ok", "items": ["速览", "控制流", "数据结构"]}, ensure_ascii=False)
        print("JSON 字符串：", raw)
        data = json.loads(raw)
        print("解析后取值：", data["items"][0], "| 状态：", data["status"])
    """),
    "note": "真实联网示例请在电脑的 Python 里运行；网页端受安全策略限制不发起跨域请求。",
},
"stdlib:dates-and-times": {
    "title": "datetime 日期与时间",
    "code": d(r"""
        from datetime import date, time, datetime, timedelta

        now = datetime(2026, 12, 24, 9, 30, 0)     # 固定时间，便于复现
        print("当前时间：", now)
        print("格式化：", now.strftime("%Y-%m-%d %H:%M:%S"))
        print("中文格式：", f"{now.year}年{now.month}月{now.day}日 {now.hour}时{now.minute}分")

        after = now + timedelta(days=10, hours=3)
        print("10 天 3 小时后：", after.strftime("%Y-%m-%d %H:%M"))

        birthday = date(2026, 1, 1)
        print("距元旦已过：", (now.date() - birthday).days, "天")

        parsed = datetime.strptime("2026-10-01 08:00", "%Y-%m-%d %H:%M")
        print("解析字符串：", parsed, "| 星期（0=周一）：", parsed.weekday())
    """),
    "note": "格式化用 strftime，解析用 strptime；时间差用 timedelta。",
},
"stdlib:data-compression": {
    "title": "zlib 与 gzip 压缩",
    "code": d(r"""
        import zlib, gzip, io

        text = "Python 数据压缩演示，" * 20
        raw = text.encode("utf-8")

        compressed = zlib.compress(raw)
        print("原始大小：", len(raw), "字节")
        print("zlib 压缩后：", len(compressed), "字节")
        print("解压还原一致：", zlib.decompress(compressed) == raw)

        buf = io.BytesIO()
        with gzip.GzipFile(fileobj=buf, mode="wb") as f:
            f.write(raw)
        gz_data = buf.getvalue()
        print("gzip 压缩后：", len(gz_data), "字节")
        print("gzip 解压还原：", gzip.decompress(gz_data).decode("utf-8")[:12], "...")
    """),
    "note": "重复度越高的文本压缩率越高；压缩产生的是 bytes，不是 str。",
},
"stdlib:performance-measurement": {
    "title": "timeit 与 time.perf_counter 计时",
    "code": d(r"""
        from timeit import timeit
        import time

        t1 = timeit("sum(range(1000))", number=1000)
        t2 = timeit("[x * x for x in range(1000) if x % 2 == 0]", number=1000)
        print(f"sum(range(1000)) ×1000：{t1:.4f} 秒")
        print(f"列表推导 ×1000：{t2:.4f} 秒")

        start = time.perf_counter()
        total = 0
        for i in range(200000):
            total += i
        cost = time.perf_counter() - start
        print(f"循环 20 万次耗时：{cost:.4f} 秒，总和：{total}")
    """),
    "note": "优化前先测量：timeit 适合比较小段代码，perf_counter 适合给程序分段计时。",
},
"stdlib:quality-control": {
    "title": "assert 与 unittest 单元测试",
    "code": d(r"""
        def add(a, b):
            '''返回两个数之和。'''
            return a + b

        # 轻量断言
        assert add(2, 3) == 5
        assert add(-1, 1) == 0
        print("assert 断言全部通过")

        import unittest

        class TestAdd(unittest.TestCase):
            def test_int(self):
                self.assertEqual(add(2, 3), 5)
            def test_negative(self):
                self.assertEqual(add(-1, 1), 0)
            def test_float(self):
                self.assertAlmostEqual(add(0.1, 0.2), 0.3, places=7)

        suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestAdd)
        result = unittest.TextTestRunner(verbosity=2).run(suite)
        print("全部通过：", result.wasSuccessful())
    """),
    "note": "unittest 的详细输出写到 stderr，在本应用中会显示在输出区末尾。",
},
"stdlib:batteries-included": {
    "title": "标准库「内置电池」速览",
    "code": d(r"""
        import json, csv, io, pathlib, collections, itertools, hashlib

        print("JSON:", json.dumps({"lang": "Python", "level": "大师"}, ensure_ascii=False))

        rows = [["名称", "分数"], ["易童", 95], ["小艾", 88]]
        buf = io.StringIO()
        csv.writer(buf).writerows(rows)
        print("CSV:\n" + buf.getvalue().strip())

        print("词频前 3：", collections.Counter("abracadabra").most_common(3))
        print("排列前 3：", list(itertools.permutations("ABC", 2))[:3])
        print("SHA256 前 16 位：", hashlib.sha256(b"python").hexdigest()[:16])

        p = pathlib.Path("demo_battery.txt")
        p.write_text("pathlib 也很方便", encoding="utf-8")
        print("Path 读写：", p.name, "->", p.read_text(encoding="utf-8"))
        p.unlink()
    """),
    "note": "这些模块无需安装、开箱即用；熟悉它们能省下大量重复造轮子的时间。",
},

# ============ 第 8 章（续）标准库第二部分 ============
"stdlib:output-formatting": {
    "title": "str()、repr() 与 __str__/__repr__",
    "code": d(r"""
        import math
        print(str(3.14), "|", repr(3.14))
        print(str("python"), "|", repr("python"))
        print(f"{'text'!r:>12}")          # !r 表示使用 repr
        print(f"{math.pi:.3f}")

        # 自定义类：__str__ 面向用户，__repr__ 面向开发者（调试）
        class User:
            def __init__(self, name):
                self.name = name
            def __str__(self):
                return f"用户：{self.name}"
            def __repr__(self):
                return f"User({self.name!r})"

        u = User("易童")
        print(str(u), "|", repr(u))
        print("列表里默认展示 repr：", [u])
    """),
    "note": "规则：__repr__ 尽量返回能重建对象的形式；没定义 __str__ 时会回退到 __repr__。",
},
"stdlib:templating": {
    "title": "string.Template 模板",
    "code": d(r"""
        from string import Template

        t = Template("你好，$name！你本月完成 $count 个任务。")
        print(t.substitute(name="易童", count=12))
        print(t.substitute({"name": "小艾", "count": 8}))

        # 价格里的 $ 写成 $$ 转义
        p = Template("价格：$$99，欢迎 $who")
        print(p.substitute(who="易总"))

        # safe_substitute：缺少占位符时不报错，原样保留
        print(t.safe_substitute(name="易童"))
    """),
    "note": "Template 安全性好、语法简单，适合配置文件或用户可控的文本模板。",
},
"stdlib:working-with-binary-data-record-layouts": {
    "title": "struct 二进制数据打包与解包",
    "code": d(r"""
        import struct, binascii

        # '>I2sH'：大端无符号整数(4字节) + 2字节字符串 + 无符号短整数(2字节)
        packed = struct.pack(">I2sH", 2026, b"py", 3)
        print("打包后字节：", packed)
        print("十六进制：", binascii.hexlify(packed).decode())
        print("占用字节数：", struct.calcsize(">I2sH"))

        year, tag, level = struct.unpack(">I2sH", packed)
        print("解包：", year, tag.decode(), level)

        # 常见格式符：b/B 字节、h/H 短整、i/I 整型、f 浮点、d 双精度、s 字符串
        print("float 打包：", struct.pack("<f", 3.5), "->", struct.unpack("<f", struct.pack("<f", 3.5))[0])
    """),
    "note": "处理文件头、网络协议等二进制格式时用 struct；注意字节序 < 小端 / > 大端。",
},
"stdlib:multi-threading": {
    "title": "queue 队列与线程协作模型",
    "code": d(r"""
        import queue, threading

        # 浏览器版 Pyodide 不支持真正的操作系统线程，
        # 这里用「队列 + 工作函数」演示生产者-消费者模型；
        # 在本地 Python 中可用下面的 Thread 写法并行处理。
        q = queue.Queue()
        for i in range(5):
            q.put(f"任务{i}")

        done = []
        def worker(name):
            while not q.empty():
                item = q.get()
                done.append(f"{name} 完成 {item.upper()}")
                q.task_done()

        worker("工人1")
        worker("工人2")
        print("处理结果：", done)
        print("队列已清空：", q.empty())

        # 本地 Python 真实线程写法：
        # threads = [threading.Thread(target=worker, args=(f"工人{i}",)) for i in range(1, 3)]
        # for t in threads: t.start()
        # for t in threads: t.join()
        print("当前线程名：", threading.current_thread().name)
    """),
    "note": "结论：网页端只能演示队列协作模型，多线程实验请在本地 Python 运行。",
},
"stdlib:logging": {
    "title": "logging 日志记录",
    "code": d(r"""
        import logging, io

        stream = io.StringIO()
        logging.basicConfig(
            level=logging.DEBUG,
            format="%(asctime)s [%(levelname)s] %(message)s",
            datefmt="%H:%M:%S",
            stream=stream,
            force=True,
        )
        logging.debug("调试信息：x = 1")
        logging.info("普通信息：开始处理")
        logging.warning("警告：磁盘空间不足")
        logging.error("错误：任务失败")
        logging.critical("严重：需要立即处理")
        print(stream.getvalue())

        # 日志器 + 处理器：一个模块一个 logger
        logger = logging.getLogger("demo.module")
        logger.setLevel(logging.INFO)
        handler = logging.StreamHandler()
        handler.setFormatter(logging.Formatter("%(name)s: %(message)s"))
        logger.addHandler(handler)
        logger.info("通过自定义 logger 输出的信息")
    """),
    "note": "用 print 调试适合临时查看，正式程序用 logging：可分级、可开关、可写文件。",
},
"stdlib:weak-references": {
    "title": "弱引用 weakref",
    "code": d(r"""
        import weakref, gc

        class ExpensiveObject:
            def __init__(self, name):
                self.name = name
            def __repr__(self):
                return f"ExpensiveObject({self.name!r})"

        obj = ExpensiveObject("训练数据")
        ref = weakref.ref(obj)                 # 弱引用：不阻止对象被回收
        print("通过弱引用拿到对象：", ref())

        ws = weakref.WeakSet()                 # 集合成员被回收后自动移除
        ws.add(obj)
        print("WeakSet 大小：", len(ws))

        del obj                                # 删除唯一的强引用
        gc.collect()
        print("删除原对象后弱引用返回：", ref())
        print("回收后 WeakSet 大小：", len(ws))
    """),
    "note": "弱引用常用于缓存、观察者列表等：对象还活着就能取到，不干预垃圾回收。",
},
"stdlib:tools-for-working-with-lists": {
    "title": "bisect、array 与 deque",
    "code": d(r"""
        import bisect
        from array import array
        from collections import deque

        data = [1, 3, 5, 7, 9]
        pos = bisect.bisect_left(data, 6)
        print("6 应插入的位置：", pos)
        bisect.insort(data, 6)
        print("插入后仍有序：", data)

        arr = array("d", [1.5, 2.5, 3.0])      # 双精度浮点数组
        print("array：", arr, "| 占用字节：", arr.itemsize * len(arr))

        dq = deque([1, 2, 3])
        dq.appendleft(0); dq.append(4)
        print("deque：", list(dq), "| 弹出右侧：", dq.pop(), "| 剩余：", list(dq))

        # maxlen：只保留最近 n 个元素（滑动窗口）
        recent = deque(maxlen=3)
        for i in range(6):
            recent.append(i)
        print("只保留最近 3 个：", list(recent))
    """),
    "note": "bisect 用于有序列表查找插入；deque 两端操作 O(1)；array 比 list 更省内存。",
},
"stdlib:decimal-floating-point-arithmetic": {
    "title": "decimal 精确小数运算",
    "code": d(r"""
        from decimal import Decimal, getcontext, ROUND_HALF_UP

        print("0.1 + 0.2 =", 0.1 + 0.2)        # 二进制浮点数有舍入误差
        print("Decimal：", Decimal("0.1") + Decimal("0.2"))
        print("Decimal 乘法：", Decimal("1.00") * Decimal("3.0"))

        getcontext().prec = 28
        print("1 / 3 =", Decimal(1) / Decimal(3))

        # 四舍五入到两位小数
        print("四舍五入：", Decimal("2.675").quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))

        # 从浮点数构造会带入误差，应始终从字符串构造
        print("Decimal(0.1) =", Decimal(0.1))
        print("Decimal('0.1') =", Decimal("0.1"))

        # 金额计算示例
        price = Decimal("19.99")
        print("3 件总价：", price * 3)
    """),
    "note": "涉及金额、财务、精确小数时用 decimal；默认精度 28 位，可按需修改上下文。",
},
}
