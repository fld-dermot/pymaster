#!/usr/bin/env python3
"""本地预检：所有案例代码与闯关题参考答案必须能跑通，测试代码必须能判分。"""
import json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUR = json.load(open(os.path.join(ROOT, "data", "curriculum.json"), encoding="utf-8"))
QUIZ = json.load(open(os.path.join(ROOT, "data", "quizzes.json"), encoding="utf-8"))
PY = sys.executable

def run(code, stdin="", timeout=20):
    with tempfile.TemporaryDirectory() as td:
        try:
            p = subprocess.run([PY, "-I", "-c", code], input=stdin, capture_output=True, text=True,
                               timeout=timeout, cwd=td)
            return p.returncode, p.stdout, p.stderr
        except subprocess.TimeoutExpired:
            return -9, "", "TIMEOUT"

fails = []
n = 0
for ch in CUR["chapters"]:
    for l in ch["lessons"]:
        code = l["demo"]["code"]
        stdin = l["demo"].get("stdin", "")
        rc, out, err = run(code, stdin)
        n += 1
        if rc != 0:
            fails.append(("DEMO", l["id"], err.strip().splitlines()[-3:]))
print("demos tested:", n, "| fails:", len(fails))
for f in fails:
    print("  ", f[0], f[1], f[2])

qfails = []
m = 0
for cid, qs in QUIZ["chapters"].items():
    for q in qs:
        if q["type"] != "code":
            continue
        m += 1
        full = q["solution"] + "\n\n# ==== 测试 ====\n" + q["tests"] + "\nprint('__TESTS_PASSED__')\n"
        rc, out, err = run(full, q.get("stdin", ""))
        if rc != 0 or "__TESTS_PASSED__" not in out:
            qfails.append(("SOLUTION", q["id"], err.strip().splitlines()[-3:]))
        # starter must fail
        rc2, out2, err2 = run(q["starter"] + "\n\n# ==== 测试 ====\n" + q["tests"] + "\nprint('__TESTS_PASSED__')\n", q.get("stdin", ""))
        if rc2 == 0 and "__TESTS_PASSED__" in out2:
            qfails.append(("STARTER_SHOULD_FAIL", q["id"], [out2[-120:]]))
print("code quiz tested:", m, "| fails:", len(qfails))
for f in qfails:
    print("  ", f[0], f[1], f[2])

# choice 答案索引合法性
for cid, qs in QUIZ["chapters"].items():
    for q in qs:
        if q["type"] == "choice":
            assert 0 <= q["answer"] < len(q["options"]), q["id"]
print("choice questions OK")
sys.exit(1 if (fails or qfails) else 0)
