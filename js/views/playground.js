// 编程实验室：自由编写、运行 Python（Pyodide 本地解释器）+ 示例库
import { SNIPPETS, DEFAULT_SNIPPET, PYODIDE_VERSION } from "../defs.js";
import { runner } from "../runner.js";
import { Store } from "../store.js";
import { icon, esc, createEditor, showRunResult, toast } from "../ui.js";
import { toastTrophies } from "../celebrate.js";

let pending = null;
let statusUnsub = null;
const SESSION_KEY = "pymaster_playground_v1";

export function setPendingCode(code, stdin = "") {
  pending = { code, stdin };
}

function loadSession() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    if (raw && typeof raw.code === "string") return raw;
  } catch (e) { /* ignore */ }
  return null;
}
function saveSession(code, stdin) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code, stdin })); } catch (e) { /* ignore */ }
}

export function renderPlayground(root, ctx) {
  const sess = loadSession();
  let startCode = sess ? sess.code : DEFAULT_SNIPPET;
  let startStdin = sess ? sess.stdin : "";
  let activeSnippet = sess ? sess.snippet || "" : "";
  if (pending) {
    startCode = pending.code;
    startStdin = pending.stdin || "";
    activeSnippet = "";
    pending = null;
  }

  root.innerHTML = `<div class="page playground-page">
    <header class="page-head pg-head">
      <div>
        <span class="eyebrow">Playground · 编程实验室</span>
        <h1>自由编写，立即运行</h1>
        <p class="page-desc">内置真实的 CPython 解释器（Pyodide ${PYODIDE_VERSION} · WebAssembly），代码完全在浏览器本地执行，无需安装任何环境。支持 <code>input()</code>（在「输入」框中每行填一个值）、按 <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Enter</kbd> 运行；死循环超过 10 秒会自动中止并重启解释器。</p>
      </div>
      <div class="runtime-chip" id="runtimeChip" data-state="idle">
        <span class="rt-dot"></span><div><b>Python 解释器</b><span id="runtimeText">按需加载 · 点击运行即可启动</span></div>
      </div>
    </header>

    <div class="pg-layout">
      <aside class="pg-side card">
        <div class="pg-side-head"><h3>${icon("sparkles", 16)} 示例库</h3><span>${SNIPPETS.length} 个</span></div>
        <div class="snippet-list" id="snippetList">
          ${SNIPPETS.map((s) => `<button class="snippet-item ${activeSnippet === s.id ? "active" : ""}" data-sid="${s.id}">
            <span class="sn-title">${esc(s.title)}</span><span class="sn-desc">${esc(s.desc)}</span>
          </button>`).join("")}
        </div>
        <div class="pg-side-foot">
          <button class="btn btn-ghost btn-sm" id="btnBlank">${icon("rotate", 14)} 新建空白脚本</button>
        </div>
      </aside>

      <section class="pg-main">
        <div class="card pg-editor-card">
          <div class="pg-editor-head">
            <div><span class="card-kicker">在线编辑器</span><h3 id="pgTitle">${activeSnippet ? esc((SNIPPETS.find((s) => s.id === activeSnippet) || {}).title || "自由练习") : "自由练习"}</h3></div>
            <div class="pg-quick">
              <button class="btn btn-ghost btn-sm" id="btnClear">${icon("trash", 14)} 清空</button>
            </div>
          </div>
          <div id="editorSlot"></div>
        </div>
        <p class="pg-tip">${icon("lightbulb", 15)} 小技巧：学习课程时点击「运行案例」可以验证示例；想改造示例，直接复制到本页面自由发挥。代码会自动暂存，刷新页面也不会丢。</p>
      </section>
    </div>
  </div>`;

  const chip = root.querySelector("#runtimeChip");
  const rtText = root.querySelector("#runtimeText");
  const statusMap = {
    idle: ["idle", "按需加载 · 点击运行即可启动"],
    loading: ["loading", "正在加载解释器（首次约 15MB）…"],
    ready: ["ready", `Python 3.13 就绪 · 浏览器本地运行 · 已运行 ${Store.state.stats.runs || 0} 次`],
    error: ["error", "解释器加载失败 · 请检查网络后重试"],
  };
  const setChip = (status) => {
    const [cls, txt] = statusMap[status] || statusMap.idle;
    chip.dataset.state = cls;
    rtText.textContent = cls === "ready" ? `Python 3.13 就绪 · 浏览器本地运行 · 已运行 ${Store.state.stats.runs || 0} 次` : txt;
  };
  if (statusUnsub) statusUnsub();
  statusUnsub = runner.onStatus((status) => { if (document.body.contains(root)) setChip(status); });
  setChip(runner.ready ? "ready" : runner.status === "error" ? "error" : runner.status === "loading" ? "loading" : "idle");

  const editor = createEditor({ code: startCode, stdin: startStdin, runText: "运行代码", fileName: "main.py", minHeight: 340 });
  root.querySelector("#editorSlot").appendChild(editor.el);
  const titleEl = root.querySelector("#pgTitle");
  const ta = editor.textarea;

  const persist = () => saveSession(ta.value, editor.getStdin());
  ta.addEventListener("input", persist);
  editor.el.querySelector(".stdin-area").addEventListener("input", persist);

  const runBtn = editor.el.querySelector('[data-act="run"]');
  runBtn.addEventListener("click", async () => {
    if (runBtn.disabled) return;
    editor.setRunning(true);
    editor.setOutput({ state: "running", message: runner.ready ? "正在执行代码" : "首次运行需要加载 Python 解释器，请稍候" });
    try {
      const res = await runner.run(ta.value, { stdin: editor.getStdin() });
      showRunResult(editor, res);
      setChip(runner.ready ? "ready" : runner.status === "error" ? "error" : "idle");
      const { newTrophies } = Store.recordRun("playground");
      toastTrophies(newTrophies);
      if (runner.ready) rtText.textContent = `Python 3.13 就绪 · 浏览器本地运行 · 已运行 ${Store.state.stats.runs || 0} 次`;
      persist();
    } finally {
      editor.setRunning(false);
    }
  });

  // 示例库
  root.querySelector("#snippetList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sid]");
    if (!btn) return;
    const sn = SNIPPETS.find((s) => s.id === btn.dataset.sid);
    if (!sn) return;
    if (ta.value.trim() && ta.value !== sn.code && !confirm(`载入示例「${sn.title}」会替换当前编辑器中的代码，确定吗？`)) return;
    editor.setCode(sn.code);
    editor.el.querySelector(".stdin-area").value = sn.stdin || "";
    editor.resetOutput();
    editor.syncGutter();
    activeSnippet = sn.id;
    root.querySelectorAll(".snippet-item").forEach((b) => b.classList.toggle("active", b === btn));
    titleEl.textContent = sn.title;
    persist();
    toast(`已载入示例：${sn.title}`, "success", 1600);
  });
  root.querySelector("#btnBlank").addEventListener("click", () => {
    if (ta.value.trim() && !confirm("新建空白脚本会清空当前代码，确定吗？")) return;
    editor.setCode("# 新建空白脚本\n");
    editor.el.querySelector(".stdin-area").value = "";
    editor.resetOutput();
    editor.syncGutter();
    activeSnippet = "";
    root.querySelectorAll(".snippet-item").forEach((b) => b.classList.remove("active"));
    titleEl.textContent = "自由练习";
    persist();
    ta.focus();
  });
  root.querySelector("#btnClear").addEventListener("click", () => {
    if (btnClearConfirm()) {
      editor.setCode("");
      editor.resetOutput();
      editor.syncGutter();
      persist();
      ta.focus();
    }
  });
  function btnClearConfirm() { return ta.value.trim() === "" || confirm("确定清空编辑器中的代码吗？"); }
}
