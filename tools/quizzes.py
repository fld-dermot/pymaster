#!/usr/bin/env python3
"""各章闯关测试题：单选 + 代码题（代码题用隐藏断言自动判分）。"""
import textwrap

def d(code):
    return textwrap.dedent(code).strip("\n")


def choice(question, options, answer, explain):
    return {"type": "choice", "question": question, "options": options, "answer": answer, "explain": explain}


def code(question, starter, tests, solution, hint="", stdin=""):
    return {"type": "code", "question": question, "starter": d(starter), "tests": d(tests),
            "solution": d(solution), "hint": hint, "stdin": stdin}


QUIZZES = {
# ---------------- 第 1 章 ----------------
"intro": [
    choice("表达式 17 // 3 和 17 % 3 的结果分别是？",
           ["5 和 2", "5.67 和 2", "6 和 -1", "5 和 0"], 0,
           "// 是整除（向下取整），% 取余数：17 = 3 × 5 + 2。"),
    choice("关于 / 和 // 两个运算符，下面说法正确的是？",
           ["/ 返回浮点数，// 返回向下取整的整数（或浮点数）", "两者结果完全一样",
            "/ 只能用于整数，// 只能用于浮点数", "// 表示取余数"], 0,
           "/ 是真除法，8 / 5 得到 1.6；// 是整除，8 // 5 得到 1。"),
    choice("表达式 \"py\" * 3 + \"!\" 的结果是？",
           ["pypypy!", "py3!", "py py py!", "pypy!"], 0,
           "字符串 * 整数表示重复，+ 表示拼接。"),
    code("100 天等于几周零几天？请用 // 和 % 计算，把结果分别赋值给 weeks 和 days。",
         """
         total_days = 100
         weeks = 0   # TODO: 用 // 计算周数
         days = 0    # TODO: 用 % 计算剩余天数
         print(weeks, "周零", days, "天")
         """,
         """
         assert weeks == 14, f"weeks 应为 14，实际为 {weeks!r}"
         assert days == 2, f"days 应为 2，实际为 {days!r}"
         """,
         """
         total_days = 100
         weeks = total_days // 7
         days = total_days % 7
         print(weeks, "周零", days, "天")
         """,
         "一周 7 天：周数用 // 7，余数用 % 7。"),
    code("用 f-string 生成字符串 msg，内容为：Python 3 学习打卡（利用已有变量 name 和 version）。",
         """
         name = "Python"
         version = 3
         msg = ""   # TODO: 用 f-string 生成 "Python 3 学习打卡"
         print(msg)
         """,
         """
         assert msg == "Python 3 学习打卡", f"实际得到：{msg!r}"
         """,
         """
         name = "Python"
         version = 3
         msg = f"{name} {version} 学习打卡"
         print(msg)
         """,
         "在字符串前加 f，用 {变量名} 嵌入变量。"),
],
# ---------------- 第 2 章 ----------------
"controlflow": [
    choice("下面代码的输出是？\nfor i in range(1, 10, 3):\n    print(i, end=\" \")",
           ["1 4 7", "1 4 7 10", "1 2 3", "0 3 6 9"], 0,
           "range(起点, 终点, 步长) 不含终点：1、4、7。"),
    choice("for / while 循环后面的 else 子句什么时候执行？",
           ["循环没有被 break 打断、正常结束时", "每次循环结束都执行", "循环体出错时", "只有 break 之后才执行"], 0,
           "循环 else 是「没被 break」才执行的收尾分支，常与 break 配合使用。"),
    choice("match 语句里的 case _ 表示？",
           ["通配符，匹配任何值，通常放在最后兜底", "匹配下划线这个字符串", "跳过本次匹配", "匹配数字 0"], 0,
           "_ 是通配模式，写法上必须是最后一个 case。"),
    code("用循环计算 1 到 100 之间所有偶数的和，存入变量 total 并打印。",
         """
         total = 0
         # TODO: 用 for 循环和 if 累加 1~100 中的偶数
         print("偶数之和：", total)
         """,
         """
         assert total == 2550, f"total 应为 2550，实际为 {total!r}"
         """,
         """
         total = 0
         for i in range(1, 101):
             if i % 2 == 0:
                 total += i
         print("偶数之和：", total)
         """,
         "for i in range(1, 101): 如果 i % 2 == 0 就 total += i。"),
    code("写一个函数 count_vowels(s)，返回字符串 s 中元音字母（a、e、i、o、u，不区分大小写）的个数。",
         """
         def count_vowels(s):
             # TODO: 统计元音字母数量并返回
             return 0

         print(count_vowels("Education"))
         """,
         """
         assert count_vowels("Python") == 1
         assert count_vowels("Education") == 5
         assert count_vowels("AEIOU aeiou") == 10
         assert count_vowels("") == 0
         assert count_vowels("rhythm") == 0
         """,
         """
         def count_vowels(s):
             count = 0
             for ch in s.lower():
                 if ch in "aeiou":
                     count += 1
             return count

         print(count_vowels("Education"))
         """,
         "先用 s.lower() 统一小写，再用 for 遍历，if ch in \"aeiou\" 计数。"),
],
# ---------------- 第 3 章 ----------------
"datastructures": [
    choice("下面哪种数据类型天然去重且无序？",
           ["集合 set", "列表 list", "元组 tuple", "字符串 str"], 0,
           "集合要求元素唯一且可哈希，没有顺序概念。"),
    choice("执行后 a 的值是？\na = [1, 2, 3]\nb = a\nb.append(4)",
           ["[1, 2, 3, 4]", "[1, 2, 3]", "[1, 2, 3, [4]]", "报错"], 0,
           "b = a 只是给同一个列表起了别名，通过 b 修改会影响 a；需要副本用 a[:] 或 a.copy()。"),
    choice("dict.get(\"x\", 0) 当键 \"x\" 不存在时？",
           ["返回 0，不报错", "抛出 KeyError", "返回 None", "自动插入键 \"x\""], 0,
           "get 的第二个参数是默认值；而 d[\"x\"] 在键不存在时会抛 KeyError。"),
    code("完成函数 unique_sorted(lst)：返回去重后升序排列的新列表（不修改原列表）。",
         """
         def unique_sorted(lst):
             # TODO: 去重 + 升序
             return []

         print(unique_sorted([3, 1, 2, 3, 1]))
         """,
         """
         src = [3, 1, 2, 3, 1]
         out = unique_sorted(src)
         assert out == [1, 2, 3], f"实际得到：{out!r}"
         assert src == [3, 1, 2, 3, 1], "不应修改原列表"
         assert unique_sorted([]) == []
         assert unique_sorted([5, 5, 5]) == [5]
         """,
         """
         def unique_sorted(lst):
             return sorted(set(lst))

         print(unique_sorted([3, 1, 2, 3, 1]))
         """,
         "sorted(set(lst)) 一行搞定，而且返回新列表。"),
    code("完成函数 word_count(text)：统计文本中每个单词出现的次数，返回字典。单词以空格分隔。",
         """
         def word_count(text):
             # TODO: 返回 {单词: 次数}
             return {}

         print(word_count("a b a"))
         """,
         """
         assert word_count("a b a") == {"a": 2, "b": 1}
         assert word_count("") == {}
         assert word_count("py") == {"py": 1}
         assert word_count("x y y y") == {"x": 1, "y": 3}
         """,
         """
         def word_count(text):
             counts = {}
             for word in text.split():
                 counts[word] = counts.get(word, 0) + 1
             return counts

         print(word_count("a b a"))
         """,
         "遍历 text.split()，用 counts.get(word, 0) + 1 累加。"),
],
# ---------------- 第 4 章 ----------------
"modules": [
    choice("if __name__ == \"__main__\": 这句代码的作用是？",
           ["只有当文件被直接运行时才执行其中的代码，被导入时不执行", "程序启动时必须写，否则报错",
            "判断当前文件是不是主模块文件，返回布尔值给系统", "让 Python 跳过下面的代码"], 0,
           "这是 Python 的标准惯用法：模块既能被导入复用，又能作为脚本直接运行。"),
    choice("要导入 math 模块里的 sqrt 函数，下面哪种写法正确？",
           ["from math import sqrt", "import math.sqrt", "import sqrt from math", "from math.sqrt import sqrt"], 0,
           "import 后面接模块名；from 模块 import 名字 才能取出其中的函数/类。"),
    choice("在 Python 中，一个「包（package）」的典型特征是？",
           ["一个包含 __init__.py 文件的目录，里面可以有多个模块和子包", "一个单独的 .py 文件",
            "一个压缩包 .zip", "一个名为 package 的变量"], 0,
           "包是用点号访问的模块命名空间，最典型的标志是目录里的 __init__.py。"),
    code("使用 math 模块，计算半径为 5 的圆的面积并赋值给 area（用 math.pi）。",
         """
         import math
         r = 5
         area = 0.0   # TODO: 用 math.pi 计算圆面积
         print(area)
         """,
         """
         assert round(area, 2) == 78.54, f"应约为 78.54，实际为 {area!r}"
         assert abs(area - 78.53981633974483) < 1e-6, "请使用 math.pi 精确计算"
         """,
         """
         import math
         r = 5
         area = math.pi * r ** 2
         print(area)
         """,
         "圆面积公式：π × r²。"),
    code("导入 datetime 模块中的 date 类，创建 d = date(2026, 12, 24)，并把 d.weekday() 的结果赋值给 weekday。",
         """
         from datetime import date
         d = date(2026, 12, 24)
         weekday = -1   # TODO: 调用 d.weekday()
         print(weekday)
         """,
         """
         from datetime import date as _date
         assert d == _date(2026, 12, 24), "d 应为 date(2026, 12, 24)"
         assert weekday == 3, f"2026-12-24 是周四（weekday 从 0 开始算周一），实际为 {weekday!r}"
         """,
         """
         from datetime import date
         d = date(2026, 12, 24)
         weekday = d.weekday()
         print(weekday)
         """,
         "date 对象的 weekday() 方法返回 0~6，0 表示周一。"),
],
# ---------------- 第 5 章 ----------------
"io": [
    choice("f\"{3.14159:.2f}\" 的结果是？",
           ["3.14", "3.14159", "3.142", "3.1"], 0,
           ":.2f 表示定点小数保留 2 位（会四舍五入）。"),
    choice("读写文件时使用 with open(...) as f 的主要好处是？",
           ["代码块结束时自动关闭文件，即使中途发生异常", "读写速度更快", "可以自动创建目录", "自动把文件内容转成列表"], 0,
           "with 是上下文管理器，离开代码块必然执行清理（关闭文件），不会忘记 close。"),
    choice("用 \"w\" 模式打开一个已存在的文件，会发生什么？",
           ["文件原有内容被清空，从开头重新写入", "在文件末尾追加内容", "打开失败报错", "文件内容只读不能修改"], 0,
           "w 是覆盖写；想追加请用 a 模式，想只读用 r（默认）。"),
    code("用 f-string 生成 text：把姓名和分数格式化为「易童: 92.46」（分数保留两位小数）。",
         """
         name = "易童"
         score = 92.456
         text = ""   # TODO: 用 f-string 生成 "易童: 92.46"
         print(text)
         """,
         """
         assert text == "易童: 92.46", f"实际得到：{text!r}"
         """,
         """
         name = "易童"
         score = 92.456
         text = f"{name}: {score:.2f}"
         print(text)
         """,
         "格式说明符 :.2f 写在变量后面的花括号里：{score:.2f}。"),
    code("把字符串 \"python大师\" 用 UTF-8 写入当前目录的 answer.txt，再读回来赋值给变量 content。",
         """
         content = ""   # TODO: 写文件 answer.txt 并读回
         print(content)
         """,
         """
         assert content == "python大师", f"content 实际为 {content!r}"
         import os
         assert os.path.exists("answer.txt"), "没有找到 answer.txt 文件"
         with open("answer.txt", encoding="utf-8") as _f:
             assert _f.read() == "python大师", "文件内容不正确"
         """,
         """
         with open("answer.txt", "w", encoding="utf-8") as f:
             f.write("python大师")
         with open("answer.txt", encoding="utf-8") as f:
             content = f.read()
         print(content)
         """,
         "两步：先 with open(..., \"w\", encoding=\"utf-8\") 写，再 with open(..., encoding=\"utf-8\") 读。"),
],
# ---------------- 第 6 章 ----------------
"errors": [
    choice("try / except / else / finally 结构中，finally 子句什么时候执行？",
           ["无论是否发生异常都会执行", "只有发生异常时执行", "只有没有异常时执行", "只有执行了 break 时执行"], 0,
           "finally 用于必须执行的清理工作；else 才是「没有异常时」执行。"),
    choice("下面哪段代码会触发 KeyError？",
           ["d = {}; d[\"a\"]", "int(\"abc\")", "1 / 0", "[1, 2][5]"], 0,
           "访问字典中不存在的键抛 KeyError；int(\"abc\") 抛 ValueError；1/0 抛 ZeroDivisionError；[1,2][5] 抛 IndexError。"),
    choice("raise NewError(\"失败\") from exc 的作用是？",
           ["抛出 NewError，并把原始异常 exc 记录为 __cause__，构成异常链", "忽略 exc 直接抛出新错误",
            "把 exc 改成 NewError 继续抛", "只是打印日志，不抛异常"], 0,
           "异常链能保留原始出错原因，便于排查。"),
    code("写函数 safe_int(s, default=0)：尝试用 int(s) 转换，若发生 ValueError 则返回 default，否则返回转换结果。",
         """
         def safe_int(s, default=0):
             # TODO: try / except ValueError
             return 0

         print(safe_int("42"), safe_int("abc"), safe_int("x", -1))
         """,
         """
         assert safe_int("42") == 42
         assert safe_int("abc") == 0
         assert safe_int("abc", -1) == -1
         assert safe_int("-7") == -7
         assert safe_int(3.9) == 3
         """,
         """
         def safe_int(s, default=0):
             try:
                 return int(s)
             except ValueError:
                 return default

         print(safe_int("42"), safe_int("abc"), safe_int("x", -1))
         """,
         "把 return int(s) 放在 try 里，except ValueError 里 return default。"),
    code("定义异常类 NegativeError（继承 ValueError）；写函数 check_positive(n)：n < 0 时 raise NegativeError(\"负数\")，否则返回 n。",
         """
         class NegativeError(ValueError):
             pass

         def check_positive(n):
             # TODO: n < 0 抛出 NegativeError("负数")，否则返回 n
             return n
         """,
         """
         assert check_positive(5) == 5
         try:
             check_positive(-1)
         except NegativeError as e:
             assert str(e) == "负数", f"异常信息应为 '负数'，实际为 {str(e)!r}"
         else:
             raise AssertionError("n < 0 时没有抛出 NegativeError")
         try:
             check_positive(-99)
         except ValueError:
             pass
         else:
             raise AssertionError("NegativeError 应继承自 ValueError")
         """,
         """
         class NegativeError(ValueError):
             pass

         def check_positive(n):
             if n < 0:
                 raise NegativeError("负数")
             return n
         """,
         "if n < 0: raise NegativeError(\"负数\")；然后 return n。"),
],
# ---------------- 第 7 章 ----------------
"classes": [
    choice("类中的 __init__ 方法的作用是？",
           ["创建实例后自动调用，用来初始化实例属性", "删除对象时自动调用", "把类转换成字典", "定义类的名称"], 0,
           "Dog(\"旺财\", 3) 创建实例时，会自动执行 __init__ 并传入 self 和参数。"),
    choice("class Puppy(Dog): 这种写法表示？",
           ["Puppy 继承自 Dog，拥有 Dog 的属性和方法，并可重写", "Dog 继承自 Puppy", "Puppy 是 Dog 的一个实例", "两者没有关系"], 0,
           "括号里写父类，子类可复用并可以重写父类方法（可用 super() 调用父类版本）。"),
    choice("关于类属性和实例属性，下面说法正确的是？",
           ["类属性被所有实例共享；给实例赋同名属性只影响该实例", "实例属性被所有实例共享",
            "类属性只能在 __init__ 中定义", "实例不能访问类属性"], 0,
           "通过 self.x = ... 赋值会在实例上创建/覆盖属性，不会改动类属性。"),
    code("定义类 Student：__init__(self, name, score) 保存属性；方法 grade() 按分数返回：>=90「优秀」、>=60「及格」、否则「不及格」。",
         """
         class Student:
             def __init__(self, name, score):
                 # TODO: 保存属性
                 pass

             def grade(self):
                 # TODO: 返回等级
                 return ""

         print(Student("易童", 95).grade())
         """,
         """
         s1, s2, s3 = Student("A", 95), Student("B", 60), Student("C", 59)
         assert s1.name == "A" and s1.score == 95
         assert s1.grade() == "优秀"
         assert Student("B", 90).grade() == "优秀"
         assert s2.grade() == "及格"
         assert s3.grade() == "不及格"
         """,
         """
         class Student:
             def __init__(self, name, score):
                 self.name = name
                 self.score = score

             def grade(self):
                 if self.score >= 90:
                     return "优秀"
                 elif self.score >= 60:
                     return "及格"
                 return "不及格"

         print(Student("易童", 95).grade())
         """,
         "在 __init__ 里写 self.name = name、self.score = score；grade 中用 if/elif 判断 self.score。"),
    code("定义类 Vector：__init__(self, x, y)；__add__ 返回两个向量相加的新 Vector；__repr__ 返回 \"Vector(x, y)\" 形式。",
         """
         class Vector:
             def __init__(self, x, y):
                 self.x = x
                 self.y = y

             def __add__(self, other):
                 # TODO: 返回新 Vector
                 pass

             def __repr__(self):
                 # TODO: 返回 "Vector(x, y)"
                 return ""

         v = Vector(1, 2) + Vector(2, 2)
         print(v)
         """,
         """
         assert isinstance(v, Vector), "__add__ 应返回 Vector 实例"
         assert (v.x, v.y) == (3, 4), f"相加结果应为 (3, 4)，实际为 {(v.x, v.y)}"
         assert repr(v) == "Vector(3, 4)", f"repr 应为 'Vector(3, 4)'，实际为 {repr(v)!r}"
         assert repr(Vector(0, -1)) == "Vector(0, -1)"
         """,
         """
         class Vector:
             def __init__(self, x, y):
                 self.x = x
                 self.y = y

             def __add__(self, other):
                 return Vector(self.x + other.x, self.y + other.y)

             def __repr__(self):
                 return f"Vector({self.x}, {self.y})"

         v = Vector(1, 2) + Vector(2, 2)
         print(v)
         """,
         "__add__ 里 return Vector(self.x + other.x, self.y + other.y)；__repr__ 用 f-string。"),
],
# ---------------- 第 8 章 ----------------
"stdlib": [
    choice("Python 标准库中用于正则表达式匹配的模块是？",
           ["re", "regex", "regexy", "strmatch"], 0,
           "re 模块提供 findall、search、sub、split 等正则函数。"),
    choice("关于 json.dumps 和 json.loads，说法正确的是？",
           ["dumps 把 Python 对象转为 JSON 字符串；loads 把 JSON 字符串解析为 Python 对象", "dumps 读文件；loads 写文件",
            "两者都只处理数字", "dumps 是压缩，loads 是解压"], 0,
           "dump/load 面向文件对象，dumps/loads 面向字符串。中文不转义可加 ensure_ascii=False。"),
    choice("计算两个日期之间相差的天数，最常用的是 datetime 中的哪个类型？",
           ["timedelta", "tzinfo", "timezone", "strftime"], 0,
           "两个 date/datetime 相减得到 timedelta，取 .days 即可。"),
    code("用 re.findall 从 text 中提取所有数字串（连续数字），把结果列表赋值给 nums。",
         """
         import re
         text = "订单A12共3件，订单B7共15件"
         nums = []   # TODO: re.findall 提取所有连续数字
         print(nums)
         """,
         """
         assert nums == ["12", "3", "7", "15"], f"实际得到：{nums!r}"
         assert all(isinstance(x, str) for x in nums), "findall 返回的是字符串列表"
         """,
         """
         import re
         text = "订单A12共3件，订单B7共15件"
         nums = re.findall(r"\\d+", text)
         print(nums)
         """,
         "正则 \\d+ 表示一个或多个数字；注意在普通字符串里写作 r\"\\d+\"。"),
    code("用 json 模块：把 data 转成 JSON 字符串 s（中文不转义），再解析回 Python 对象 back。",
         """
         import json
         data = {"name": "易童", "level": 3, "skills": ["Python", "数据分析"]}
         s = ""      # TODO: json.dumps(data, ensure_ascii=False)
         back = {}   # TODO: json.loads(s)
         print(s)
         """,
         """
         assert isinstance(s, str) and "易童" in s, "s 应为包含中文的 JSON 字符串（ensure_ascii=False）"
         assert back == data, f"解析结果应与 data 一致，实际为 {back!r}"
         assert json.loads(s) == data
         """,
         """
         import json
         data = {"name": "易童", "level": 3, "skills": ["Python", "数据分析"]}
         s = json.dumps(data, ensure_ascii=False)
         back = json.loads(s)
         print(s)
         """,
         "s = json.dumps(data, ensure_ascii=False)；back = json.loads(s)。"),
],
}
