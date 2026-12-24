// 课程小节页：官方正文 + 案例操作 + 完成勾选 + 上下节导航
import { Data, getChapter, getLesson } from "../data.js";
import { Store } from "../store.js";
import { runner } from "../runner.js";
import { icon, esc, createEditor, showRunResult, highlightPython, toast } from "../ui.js";
import { toastTrophies } from "../celebrate.js";

let statusUnsub = null;

export function renderLesson(root, ctx, cid, anchor) {
  const ch = getChapter(cid);
  const lesson = getLesson(cid, anchor);
  if (!ch || !lesson) {
    root.innerHTML = `<div class="page"><div class="empty-card card">未找到该课程。<a href="#/learn">返回学习中心</a></div></div>`;
    return;
  }
  if (!Store.isChapterUnlocked(cid)) {
    const prev = Data.chapters.find((c) => c.order === ch.order - 1);
    root.innerHTML = `<div class="page"><div class="empty-card card">
      <div class="empty-icon">${icon("lock", 30)}</div>
      <h2>本章尚未解锁</h2>
      <p>请先通过「${esc(prev ? prev.title : "上一关")}」的闯关测试，再来学习本章。</p>
      <a class="btn btn-primary" href="#/learn">${icon("arrowLeft", 16)} 返回学习中心</a>
    </div></div>`;
    return;
  }

  const idx = ch.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = ch.lessons[idx - 1] || null;
  const nextLesson = ch.lessons[idx + 1] || null;
  const done = Store.isLessonDone(lesson.id);
  const st = Store.chapterStats(cid);
  const pct = Math.round((st.done / st.total) * 100);

  const tocHTML = ch.lessons.map((l, i) => {
    const isDone = Store.isLessonDone(l.id);
    const active = l.id === lesson.id;
    return `<a class="toc-item ${active ? "active" : ""} ${isDone ? "done" : ""}" href="#/learn/${cid}/${l.anchor}" data-toc-id="${l.id}">
      <span class="toc-dot">${isDone ? icon("check", 12) : String(i + 1).padStart(2, "0")}</span>
      <span class="toc-text">${esc(l.title.replace(/^\d+(\.\d+)*\.\s*/, ""))}</span>
    </a>`;
  }).join("");

  const cp = Store.state.checkpoints[cid];
  const cpHTML = st.passed
    ? `<div class="side-cp passed"><span class="side-cp-title">${icon("trophy", 15)} 本章已通关</span><span class="side-cp-sub">最佳 ${cp ? cp.best : "—"}/${ch.quiz_count} · ${esc(ch.trophy.name)}</span><a class="btn btn-ghost btn-sm" href="#/checkpoint/${cid}">再战一次</a></div>`
    : `<div class="side-cp"><span class="side-cp-title">${icon("flag", 15)} 闯关点 · ${ch.quiz_count} 题</span><span class="side-cp-sub">完成全部课程后挑战，赢取「${esc(ch.trophy.name)}」</span><a class="btn ${st.allDone ? "btn-primary" : "btn-soft"} btn-sm" href="#/checkpoint/${cid}">${st.allDone ? "进入闯关" : `还差 ${st.total - st.done} 节`}</a></div>`;

  root.innerHTML = `<div class="page lesson-page" style="--accent:${ch.accent};--accent-soft:${ch.accent}1a">
    <div class="lesson-layout">
      <aside class="lesson-side">
        <div class="side-card card">
          <a class="side-back" href="#/learn">${icon("arrowLeft", 14)} 学习中心</a>
          <div class="side-ch">
            <span class="side-ch-icon">${icon(ch.icon, 20)}</span>
            <div><span class="eyebrow">${esc(ch.eyebrow)}</span><h2>${esc(ch.title)}</h2></div>
          </div>
          <div class="side-progress">
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%" id="sideBar"></div></div>
            <span id="sideCount">${st.done}/${st.total}</span>
          </div>
          <nav class="side-toc">${tocHTML}</nav>
          ${cpHTML}
        </div>
      </aside>

      <main class="lesson-main">
        <details class="mobile-toc card">
          <summary>${icon("menu", 16)} <span>本章目录 · ${esc(ch.title)}</span><b id="mTocCount">${st.done}/${st.total}</b>${icon("chevronDown", 16)}</summary>
          <div class="mobile-toc-body">${tocHTML}${cpHTML}</div>
        </details>

        <nav class="crumbs">
          <a href="#/learn">学习中心</a><span>${icon("chevronRight", 12)}</span>
          <a href="#/learn/${cid}">${esc(ch.title)}</a><span>${icon("chevronRight", 12)}</span>
          <span class="crumb-now">第 ${idx + 1} 节</span>
        </nav>

        <header class="lesson-head">
          <div class="lesson-tags">
            <span class="tag-accent">${esc(ch.eyebrow)} · 第 ${idx + 1}/${ch.lessons.length} 节</span>
            <span class="done-tag ${done ? "" : "hidden"}" id="doneTag">${icon("check", 12)} 已完成</span>
          </div>
          <h1>${esc(lesson.title)}</h1>
          <div class="lesson-meta">
            <a href="${esc(lesson.source_url)}" target="_blank" rel="noopener">${icon("external", 14)} 查看官方原文</a>
            <span>正文来源：Python 3 官方中文文档（docs.python.org）</span>
          </div>
        </header>

        <article class="card doc-content" id="docContent">${lesson.html}</article>

        <section class="card demo-card">
          <div class="demo-head">
            <div class="demo-title">
              <span class="demo-icon">${icon("terminal", 22)}</span>
              <div><span class="card-kicker">案例操作 · 边学边练</span><h3>${esc(lesson.demo.title)}</h3></div>
            </div>
            <span class="demo-badge">${icon("sparkles", 13)} 浏览器内真实运行</span>
          </div>
          <div class="demo-slot"></div>
          ${lesson.demo.note ? `<p class="demo-note">${icon("lightbulb", 16)} <span>${esc(lesson.demo.note)}</span></p>` : ""}
        </section>

        <div class="finish-banner hidden" id="finishBanner">
          <div>${icon("sparkles", 20)} <span>本章 ${ch.lessons.length} 节课程已全部完成！去闯关检验一下吧。</span></div>
          <a class="btn btn-primary btn-sm" href="#/checkpoint/${cid}">进入闯关 ${icon("arrowRight", 14)}</a>
        </div>

        <div class="lesson-nav">
          ${prevLesson ? `<button class="btn btn-ghost" data-go="#/learn/${cid}/${prevLesson.anchor}">${icon("arrowLeft", 15)} 上一节</button>` : `<button class="btn btn-ghost" data-go="#/learn/${cid}">${icon("arrowLeft", 15)} 章节首页</button>`}
          <button class="btn ${done ? "btn-success" : "btn-primary"}" id="btnComplete">${done ? `${icon("check", 16)} 已完成本节` : `${icon("checkCircle", 16)} 标记本节已完成`}</button>
          ${nextLesson ? `<button class="btn btn-ghost" data-go="#/learn/${cid}/${nextLesson.anchor}">下一节 ${icon("arrowRight", 15)}</button>` : `<button class="btn btn-ghost" data-go="#/checkpoint/${cid}">去闯关 ${icon("flag", 15)}</button>`}
        </div>
        <div class="lesson-source">${icon("info", 14)} 教程正文版权归 Python Software Foundation 所有（PSF 许可协议）；案例操作为本应用原创编写。</div>
      </main>
    </div>
  </div>`;

  // 正文代码高亮 + 外链新窗口打开
  const docEl = root.querySelector("#docContent");
  docEl.querySelectorAll("pre code").forEach((codeEl) => {
    if (codeEl.classList.contains("language-text")) return;
    codeEl.innerHTML = highlightPython(codeEl.textContent);
  });
  docEl.querySelectorAll("a[href]").forEach((a) => {
    if (/^https?:/.test(a.getAttribute("href"))) {
      a.target = "_blank";
      a.rel = "noopener";
    }
  });

  // 案例操作
  const editor = createEditor({
    code: lesson.demo.code,
    stdin: lesson.demo.stdin !== undefined ? lesson.demo.stdin : null,
    runText: "运行案例",
    fileName: "example.py",
  });
  root.querySelector(".demo-slot").appendChild(editor.el);
  const runBtn = editor.el.querySelector('[data-act="run"]');
  runBtn.addEventListener("click", async () => {
    if (runBtn.disabled) return;
    editor.setRunning(true);
    editor.setOutput({ state: "running", message: "正在加载 Python 解释器" });
    try {
      const res = await runner.run(editor.getCode(), { stdin: editor.getStdin() });
      showRunResult(editor, res);
      const { newTrophies } = Store.recordRun("lesson");
      toastTrophies(newTrophies);
    } finally {
      editor.setRunning(false);
    }
  });
  // 首次运行提示后隐藏 placeholder 文案变化
  if (statusUnsub) statusUnsub();
  statusUnsub = runner.onStatus((status) => {
    if (!document.body.contains(editor.el)) return;
    const pill = editor.el.querySelector("[data-pill]");
    if (editor.el.querySelector(".output-panel").dataset.state === "idle" && status === "loading") {
      pill.textContent = "解释器加载中…";
    }
  });

  // 标记完成
  const btnComplete = root.querySelector("#btnComplete");
  const updateProgressUI = () => {
    const s = Store.chapterStats(cid);
    const p = Math.round((s.done / s.total) * 100);
    const bar = root.querySelector("#sideBar");
    if (bar) bar.style.width = p + "%";
    const sc = root.querySelector("#sideCount");
    if (sc) sc.textContent = `${s.done}/${s.total}`;
    const mt = root.querySelector("#mTocCount");
    if (mt) mt.textContent = `${s.done}/${s.total}`;
    root.querySelectorAll(".mobile-toc-body .toc-item").forEach((a) => {
      if (a.dataset.tocId === lesson.id) a.classList.add("done");
    });
    const fb = root.querySelector("#finishBanner");
    if (fb && s.allDone && !s.passed) fb.classList.remove("hidden");
    return s;
  };
  btnComplete.addEventListener("click", () => {
    if (Store.isLessonDone(lesson.id)) {
      toast("本节已完成，继续下一节吧", "info");
      return;
    }
    const res = Store.setLessonDone(lesson.id, true);
    btnComplete.className = "btn btn-success";
    btnComplete.innerHTML = `${icon("check", 16)} 已完成本节`;
    root.querySelector("#doneTag").classList.remove("hidden");
    const tocItem = root.querySelector(`.toc-item[data-toc-id="${lesson.id}"]`);
    if (tocItem) {
      tocItem.classList.add("done");
      const dot = tocItem.querySelector(".toc-dot");
      if (dot) dot.innerHTML = icon("check", 12);
    }
    const s = updateProgressUI();
    if (res.newTrophies && res.newTrophies.length) {
      toastTrophies(res.newTrophies);
    } else if (s.allDone) {
      toast("太棒了！本章课程全部完成，可以进入闯关挑战了", "success", 3200);
    } else {
      toast("已完成本节，进度 +1", "success");
    }
  });
  // 初始：若全部完成且未通关，显示 banner
  if (st.allDone && !st.passed) root.querySelector("#finishBanner").classList.remove("hidden");
}
