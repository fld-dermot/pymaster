#!/usr/bin/env python3
"""合并抓取的官方教程正文与精编案例/闯关题，输出 data/curriculum.json 与 data/quizzes.json。"""
import json, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from demos import DEMOS
from quizzes import QUIZZES

ROOT = os.path.dirname(HERE)
RAW = json.load(open(os.path.join(ROOT, "data", "curriculum_raw.json"), encoding="utf-8"))

CHAPTER_META = [
    {"id": "intro", "order": 1, "title": "Python 速览", "eyebrow": "第 1 关 · 入门",
     "subtitle": "从计算器到第一段程序，认识数字、字符串、列表与变量。",
     "accent": "#3b82f6", "icon": "rocket",
     "trophy": {"id": "t_intro", "name": "破冰之杯", "desc": "完成「Python 速览」全部课程并通过闯关"}},
    {"id": "controlflow", "order": 2, "title": "控制流工具", "eyebrow": "第 2 关 · 逻辑",
     "subtitle": "if 分支、for / while 循环、函数定义与参数艺术。",
     "accent": "#8b5cf6", "icon": "branch",
     "trophy": {"id": "t_controlflow", "name": "控制之杯", "desc": "完成「控制流工具」全部课程并通过闯关"}},
    {"id": "datastructures", "order": 3, "title": "数据结构", "eyebrow": "第 3 关 · 穿插篇",
     "subtitle": "穿插学习：列表进阶、元组、集合、字典与循环技巧。",
     "accent": "#06b6d4", "icon": "layers", "tag": "穿插学习",
     "trophy": {"id": "t_datastructures", "name": "结构之杯", "desc": "完成「数据结构」全部课程并通过闯关"}},
    {"id": "modules", "order": 4, "title": "模块", "eyebrow": "第 4 关 · 组织",
     "subtitle": "用 import 复用代码：标准模块、dir() 探索与包结构。",
     "accent": "#10b981", "icon": "box",
     "trophy": {"id": "t_modules", "name": "模块之杯", "desc": "完成「模块」全部课程并通过闯关"}},
    {"id": "io", "order": 5, "title": "输入和输出", "eyebrow": "第 5 关 · 交互",
     "subtitle": "f-string 格式化艺术与文件的读写、追加、关闭。",
     "accent": "#f59e0b", "icon": "swap",
     "trophy": {"id": "t_io", "name": "流转之杯", "desc": "完成「输入和输出」全部课程并通过闯关"}},
    {"id": "errors", "order": 6, "title": "错误和异常", "eyebrow": "第 6 关 · 稳健",
     "subtitle": "读懂报错、捕获异常、主动抛出、异常链与 finally 清理。",
     "accent": "#ef4444", "icon": "shield",
     "trophy": {"id": "t_errors", "name": "守护之杯", "desc": "完成「错误和异常」全部课程并通过闯关"}},
    {"id": "classes", "order": 7, "title": "类", "eyebrow": "第 7 关 · 抽象",
     "subtitle": "作用域、类与实例、继承、迭代器、生成器与生成器表达式。",
     "accent": "#ec4899", "icon": "cube",
     "trophy": {"id": "t_classes", "name": "造物之杯", "desc": "完成「类」全部课程并通过闯关"}},
    {"id": "stdlib", "order": 8, "title": "标准库", "eyebrow": "第 8 关 · 武器库",
     "subtitle": "os、glob、正则、数学、日期、压缩、日志、并发与 decimal——内置电池一次点亮。",
     "accent": "#eab308", "icon": "library",
     "trophy": {"id": "t_stdlib", "name": "万象之杯", "desc": "完成「标准库」全部课程并通过闯关"}},
]

# 官方页面 id -> 章节 id 的归属
RAW_BY_ID = {c["id"]: c for c in RAW["chapters"]}
MERGE = {"intro": ["intro"], "controlflow": ["controlflow"], "datastructures": ["datastructures"],
         "modules": ["modules"], "io": ["io"], "errors": ["errors"], "classes": ["classes"],
         "stdlib": ["stdlib", "stdlib2"]}

missing = []
chapters = []
for meta in CHAPTER_META:
    cid = meta["id"]
    lessons = []
    for page_id in MERGE[cid]:
        page = RAW_BY_ID[page_id]
        for sec in page["sections"]:
            lid = f"{cid}:{sec['anchor']}"
            demo = DEMOS.get(lid)
            if not demo:
                missing.append(lid)
                demo = {"title": "运行本节示例", "code": "print('hello')"}
            lessons.append({
                "id": lid,
                "anchor": sec["anchor"],
                "title": sec["title"],
                "html": sec["html"],
                "source_url": page["url"] + "#" + sec["anchor"],
                "demo": demo,
                "code_blocks": sec["code_blocks"],
            })
    chapter = dict(meta)
    chapter["lessons"] = lessons
    chapter["lesson_count"] = len(lessons)
    quizzes = QUIZZES.get(cid, [])
    chapter["quiz_count"] = len(quizzes)
    chapters.append(chapter)
    print(f"{cid:<16} lessons={len(lessons):>2}  quiz={len(quizzes)}  trophy={meta['trophy']['name']}")

if missing:
    print("!! 缺少案例的小节：", missing)
    sys.exit(1)

common = {
    "app": "PyMaster · Python 大师之路",
    "doc_title": "Python 3 官方中文文档 · 教程",
    "source": "https://docs.python.org/zh-cn/3/tutorial/",
    "license": "教程正文引自 Python 官方中文文档（docs.python.org/zh-cn/3，PSF 许可协议），版权归 Python Software Foundation 所有；案例与闯关题为本应用原创。",
    "doc_version": "Python 3 官方中文文档（抓取日期 %s）" % RAW["generated_at"],
    "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
}
curriculum = {"meta": common, "chapters": chapters,
              "total_lessons": sum(c["lesson_count"] for c in chapters),
              "total_tasks": sum(c["lesson_count"] for c in chapters) + len(chapters)}
with open(os.path.join(ROOT, "data", "curriculum.json"), "w", encoding="utf-8") as f:
    json.dump(curriculum, f, ensure_ascii=False, separators=(",", ":"))

quizzes_out = {"chapters": {}}
for cid, items in QUIZZES.items():
    out = []
    for i, q in enumerate(items):
        qq = dict(q)
        qq["id"] = f"{cid}-q{i+1}"
        out.append(qq)
    quizzes_out["chapters"][cid] = out
with open(os.path.join(ROOT, "data", "quizzes.json"), "w", encoding="utf-8") as f:
    json.dump(quizzes_out, f, ensure_ascii=False, separators=(",", ":"))

print("total lessons:", curriculum["total_lessons"], "| total tasks:", curriculum["total_tasks"])
print("curriculum.json bytes:", os.path.getsize(os.path.join(ROOT, "data", "curriculum.json")),
      "| quizzes.json bytes:", os.path.getsize(os.path.join(ROOT, "data", "quizzes.json")))
