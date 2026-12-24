// Pyodide Web Worker：在浏览器本地运行真实的 CPython（WebAssembly）
// 收到 {id, code, stdin, tests?}，返回 {type:'result', id, status, stdout, stderr, ms, testsPassed?}
let pyodide = null;
let initPromise = null;

function post(msg) { self.postMessage(msg); }

// 解释器来源：桌面单机版随应用包内置 ../pyodide/（离线可用），网页版回退 CDN
const PYODIDE_VER = "v0.28.3";
const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/" + PYODIDE_VER + "/full/";
const PYODIDE_LOCAL = new URL("../pyodide/", self.location.href).href;

async function pickPyodideBase() {
  try {
    const r = await fetch(PYODIDE_LOCAL + "pyodide-lock.json", { method: "HEAD", cache: "no-store" });
    if (r.ok) return PYODIDE_LOCAL;
  } catch (e) {}
  return PYODIDE_CDN;
}

async function init() {
  const base = await pickPyodideBase();
  post({ type: "status", status: "loading", message: base === PYODIDE_LOCAL ? "正在启动内置 Python 解释器…" : "正在下载 Python 解释器（首次约 15MB，之后走浏览器缓存）…" });
  try {
    importScripts(base + "pyodide.js");
    pyodide = await loadPyodide({ indexURL: base });
  } catch (err) {
    if (base === PYODIDE_LOCAL) {
      // 内置解释器文件异常时仍尝试在线源，避免完全不可用
      importScripts(PYODIDE_CDN + "pyodide.js");
      pyodide = await loadPyodide({ indexURL: PYODIDE_CDN });
    } else {
      throw err;
    }
  }
  await pyodide.runPythonAsync(`
import sys, io, builtins, traceback, time

# 网页版以同步入口执行代码：给 asyncio.run 提供同步驱动垫片，
# 让 await asyncio.sleep(0) 这类「立即完成」的协程示例可以直接运行；
# 遇到真实等待（Future / 延时）时给出清晰提示。
import asyncio as _asyncio
def _sync_asyncio_run(coro, *, debug=None):
    try:
        y = coro.send(None)
        guard = 0
        while y is None:
            guard += 1
            if guard > 10000:
                raise RuntimeError("协程长时间未结束")
            y = coro.send(None)
    except StopIteration as e:
        return e.value
    try:
        coro.close()
    except Exception:
        pass
    raise RuntimeError("浏览器版解释器以同步方式执行代码，暂不支持需要事件循环等待的异步操作（如 asyncio.sleep(0.1)、网络请求等）。示例可改用 asyncio.sleep(0)，真实异步程序请在本地 Python 中运行。")
_asyncio.run = _sync_asyncio_run

class _Capture(io.TextIOBase):
    def __init__(self):
        self.parts = []
    def write(self, s):
        self.parts.append(str(s))
        return len(s)
    def flush(self):
        pass

def _format_error(e):
    try:
        te = traceback.TracebackException.from_exception(e)
        if te.stack:
            frames = [f for f in te.stack if f.filename == "<你的代码>"]
            if frames:
                te.stack = traceback.StackSummary.from_list(frames)
        return "".join(te.format())
    except Exception:
        return "".join(traceback.format_exception(type(e), e, e.__traceback__))

def _run_user(code, stdin_text, tests_code):
    out = _Capture()
    err = _Capture()
    old_out, old_err, old_in = sys.stdout, sys.stderr, builtins.input
    lines = iter((stdin_text or "").splitlines())

    def fake_input(prompt=""):
        if prompt:
            out.write(str(prompt))
        try:
            return next(lines)
        except StopIteration:
            raise EOFError("需要更多输入：请在「输入」框中补充数据（每行对应一次 input()）")

    sys.stdout = out
    sys.stderr = err
    builtins.input = fake_input
    ns = {"__name__": "__main__", "__builtins__": builtins}
    status = "ok"
    tests_passed = None
    start = time.perf_counter()
    try:
        compiled = compile(code, "<你的代码>", "exec")
    except SyntaxError as e:
        status = "error"
        err.write(_format_error(e))
        compiled = None
    except Exception as e:
        status = "error"
        err.write(_format_error(e))
        compiled = None
    if compiled is not None:
        try:
            exec(compiled, ns)
        except SystemExit as e:
            if isinstance(e.code, str) and e.code:
                err.write(e.code + "\\n")
            status = "ok"
        except BaseException as e:
            status = "error"
            err.write(_format_error(e))
        if tests_code:
            tests_passed = False
            if status == "ok":
                try:
                    exec(compile(tests_code, "<测试>", "exec"), ns)
                    tests_passed = True
                except BaseException as e:
                    status = "error"
                    err.write(_format_error(e))
    elapsed = int((time.perf_counter() - start) * 1000)
    sys.stdout = old_out
    sys.stderr = old_err
    builtins.input = old_in
    return [status, "".join(out.parts), "".join(err.parts), elapsed, tests_passed]
`);
  post({ type: "status", status: "ready", message: "Python 解释器就绪" });
}

initPromise = init().catch((err) => {
  post({ type: "status", status: "error", message: String((err && err.message) || err) });
  initPromise = null;
  throw err;
});

self.onmessage = async (event) => {
  const { id, code, stdin, tests } = event.data || {};
  const t0 = performance.now();
  try {
    if (!pyodide) { await initPromise; }
    const runner = pyodide.globals.get("_run_user");
    const res = runner(code, stdin || "", tests || "");
    const arr = res.toJs();
    res.destroy();
    runner.destroy();
    post({
      type: "result", id, status: arr[0], stdout: arr[1], stderr: arr[2],
      ms: arr[3], testsPassed: arr[4],
    });
  } catch (err) {
    post({
      type: "result", id, status: "error", stdout: "",
      stderr: "解释器内部错误：" + String((err && err.message) || err),
      ms: Math.round(performance.now() - t0), testsPassed: null,
    });
  }
};
