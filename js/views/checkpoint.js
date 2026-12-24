// 闯关测试：单选 + 编程题（隐藏断言实时判分），通过后颁发奖杯、解锁下一关
import { Data, getChapter, getQuiz } from "../data.js";
import { Store } from "../store.js";
import { PASS_LINE } from "../defs.js";
import { runner } from "../runner.js";
import { icon, esc, createEditor, highlightPython, toast, trophySVG } from "../ui.js";
import { showCelebration, toastTrophies } from "../celebrate.js";

export function renderCheckpoint(root, ctx, cid) {
  const ch = getChapter(cid);
  const quiz = getQuiz(cid);
  if (!ch || !quiz.length) {
    root.innerHTML = `<div class="page"><div class="empty-card card">未找到该闯关。<a href="#/learn">返回学习路径</a></div></div>`;
    return;
  }
  const st = Store.chapterStats(cid);
  const unlocked = Store.isChapterUnlocked(cid);
  const prev = Data.chapters.find((c) => c.order === ch.order - 1);
  const next = Data.chapters.find((c) => c.order === ch.order + 1);
  const trophyDef = { ...ch.trophy, color: ch.accent, icon: String(ch.order).padStart(2, "0") };
  const passLine = Math.min(PASS_LINE, quiz.length);

  // ---------- 门槛 1：未解锁 ----------
  if (!unlocked) {
    root.innerHTML = `<div class="page"><a class="back-link" href="#/learn">${icon("arrowLeft", 15)} 返回学习路径</a>
      <div class="card empty-card">
        <div class="empty-icon">${icon("lock", 30)}</div>
        <h2>连闯关入口都还没解锁</h2>
        <p>请先通过上一关「${esc(prev ? prev.title : "")}」的闯关测试（答对 ${passLine}/${quiz.length} 题）。</p>
        <a class="btn btn-primary" href="#/learn/${prev ? prev.id : ""}">${icon("arrowLeft", 16)} 去「${esc(prev ? prev.title : "上一关")}」</a>
      </div></div>`;
    return;
  }

  // ---------- 门槛 2：本章课程未全部完成 ----------
  if (!st.allDone) {
    const remaining = ch.lessons.filter((l) => !Store.isLessonDone(l.id));
    root.innerHTML = `<div class="page"><a class="back-link" href="#/learn/${cid}">${icon("arrowLeft", 15)} 返回「${esc(ch.title)}」</a>
      <div class="card gate-card">
        <div class="gate-head">
          <div class="empty-icon">${icon("flag", 28)}</div>
          <div>
            <span class="eyebrow">${esc(ch.eyebrow)} · 闯关点</span>
            <h2>先学完本章课程，再来闯关</h2>
            <p>已完成 <b>${st.done}/${st.total}</b> 节，还差 <b>${remaining.length}</b> 节。完成全部课程后即可挑战「${esc(ch.trophy.name)}」。</p>
          </div>
        </div>
        <div class="bar-track big"><div class="bar-fill" style="width:${Math.round((st.done / st.total) * 100)}%"></div></div>
        <div class="gate-list">
          ${remaining.map((l) => `<a class="gate-item" href="#/learn/${cid}/${l.anchor}"><span>${icon("book", 15)} ${esc(l.title)}</span><span>去学习 ${icon("arrowRight", 14)}</span></a>`).join("")}
        </div>
        <div class="gate-actions">
          <a class="btn btn-primary" href="#/learn/${cid}/${remaining[0].anchor}">${icon("play", 16)} 继续学习「${esc(remaining[0].title.replace(/^\d+(\.\d+)*\.\s*/, ""))}」</a>
          <a class="btn btn-ghost" href="#/learn/${cid}">${icon("arrowLeft", 16)} 返回章节</a>
        </div>
      </div></div>`;
    return;
  }

  // ---------- 正常闯关 ----------
  const wasPassed = st.passed;
  const total = quiz.length;
  const attempt = { answers: quiz.map(() => null), editors: [] };

  root.innerHTML = `<div class="page checkpoint-page" style="--accent:${ch.accent};--accent-soft:${ch.accent}1a">
    <a class="back-link" href="#/learn/${cid}">${icon("arrowLeft", 15)} 返回「${esc(ch.title)}」章节</a>

    <section class="card cp-hero">
      <div class="cp-hero-left">
        <div class="hero-icon">${icon("flag", 28)}</div>
        <div>
          <span class="eyebrow">${esc(ch.eyebrow)} · 闯关测试</span>
          <h1>${esc(ch.title)} · 闯关挑战</h1>
          <p>共 <b>${total}</b> 题（单选 + 编程），答对 <b>${passLine}</b> 题及以上即可通过，获得奖杯「<b>${esc(ch.trophy.name)}</b>」并解锁下一关。未通过可重新作答，不限次数。</p>
          <div class="cp-rules-row">
            <span>${icon("checkCircle", 15)} 编程题在浏览器内实时运行并自动判分</span>
            <span>${icon("checkCircle", 15)} 选择后立即显示正误与解析</span>
          </div>
        </div>
      </div>
      <div class="cp-hero-right">
        <div class="cp-trophy-box">${trophySVG(trophyDef, wasPassed, 88)}<span>${esc(ch.trophy.name)}</span></div>
        ${wasPassed ? `<div class="passed-banner">${icon("checkCircle", 15)} 已通关 · 最佳 ${Store.state.checkpoints[cid].best}/${total} 分</div>` : ""}
      </div>
    </section>

    <div id="resultSlot"></div>

    <div class="quiz-list" id="quizList">
      ${quiz.map((q, i) => renderQuestion(q, i)).join("")}
    </div>

    <div class="card quiz-submit" id="quizSubmit">
      <div class="qs-info">
        <div>已作答 <b id="answeredCount">0</b> / ${total} 题</div>
        <div>当前答对 <b id="correctCount">0</b> 题 · 通过线 ${passLine} 题</div>
      </div>
      <div class="qs-actions">
        <button class="btn btn-ghost" id="btnResetQuiz">${icon("rotate", 15)} 清空重做</button>
        <button class="btn btn-primary btn-lg" id="btnSubmit">${icon("send", 16)} 提交答卷</button>
      </div>
    </div>
    <p class="quiz-note">${icon("info", 14)} 每次提交都会记录一次挑战次数；通过后奖杯不会重复颁发，但可以不断刷新最佳成绩。</p>
  </div>`;

  const listEl = root.querySelector("#quizList");
  const submitEl = root.querySelector("#quizSubmit");

  // ---------- 单选 ----------
  root.querySelectorAll(".q-choice").forEach((card) => {
    const i = Number(card.dataset.qindex);
    const q = quiz[i];
    card.querySelectorAll(".q-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (attempt.answers[i] !== null) return;
        const j = Number(btn.dataset.j);
        const ok = j === q.answer;
        attempt.answers[i] = ok;
        card.querySelectorAll(".q-option").forEach((b) => {
          const bj = Number(b.dataset.j);
          b.classList.add("answered");
          if (bj === q.answer) b.classList.add("correct");
          if (bj === j && !ok) b.classList.add("wrong");
        });
        btn.classList.add("selected");
        const ex = card.querySelector("[data-explain]");
        ex.classList.remove("hidden");
        ex.classList.toggle("is-wrong", !ok);
        ex.querySelector(".ex-text").innerHTML = `<b>${ok ? "回答正确！" : "回答错误。"}</b> ${esc(q.explain)}`;
        setState(card, i, ok ? "correct" : "wrong");
        updateCounts();
      });
    });
  });

  // ---------- 编程题 ----------
  quiz.forEach((q, i) => {
    if (q.type !== "code") return;
    const card = root.querySelector(`.q-card[data-qindex="${i}"]`);
    const slot = card.querySelector(".q-editor-slot");
    const ed = createEditor({ code: q.starter, stdin: q.stdin ? q.stdin : null, runText: "运行测试", fileName: "answer.py", minHeight: 170 });
    slot.appendChild(ed.el);
    attempt.editors[i] = ed;
    const runBtn = ed.el.querySelector('[data-act="run"]');
    let failCount = 0;
    let running = false;

    runBtn.addEventListener("click", async () => {
      if (running) return;
      running = true;
      ed.setRunning(true);
      ed.setOutput({ state: "running", message: "正在判分" });
      try {
        const res = await runner.run(ed.getCode(), { stdin: q.stdin || "", tests: q.tests });
        const passed = res.status === "ok" && res.testsPassed === true;
        if (res.status === "timeout") {
          ed.setOutput({ state: "timeout", stderr: res.stderr });
        } else if (passed) {
          const userOut = res.stdout || "";
          const sep = userOut && !userOut.endsWith("\n") ? "\n" : "";
          ed.setOutput({ state: "success", stdout: `${userOut}${sep}✅ 测试全部通过！`, ms: res.ms });
        } else {
          const stderr = (res.stderr || "测试未通过").replace(/^Traceback.*\n?/gm, "");
          const userOut = res.stdout ? res.stdout + (res.stdout.endsWith("\n") ? "" : "\n") : "";
          ed.setOutput({ state: "error", stdout: userOut, stderr: "❌ 测试未通过：\n" + stderr.trim() });
        }
        const changed = attempt.answers[i] !== passed;
        attempt.answers[i] = passed;
        setState(card, i, passed ? "correct" : "wrong");
        updateCounts();
        if (passed) {
          card.classList.add("is-correct");
          toast("测试通过！", "success", 1600);
        } else {
          failCount += 1;
          card.classList.remove("is-correct");
          if (failCount >= 1) {
            const solBtn = card.querySelector("[data-solution]");
            if (solBtn && !attempt.solutionShown?.[i]) solBtn.classList.remove("hidden");
          }
        }
        // 运行统计
        const { newTrophies } = Store.recordRun();
        toastTrophies(newTrophies);
      } finally {
        running = false;
        ed.setRunning(false);
      }
    });

    // 重置代码 = 该题回到未作答状态
    ed.el.querySelector('[data-act="reset"]').addEventListener("click", () => {
      attempt.answers[i] = null;
      card.classList.remove("is-correct");
      setState(card, i, null);
      updateCounts();
    });

    // 提示
    const hintBtn = card.querySelector("[data-hint]");
    const hintBox = card.querySelector(".q-hint");
    hintBtn.addEventListener("click", () => {
      hintBox.classList.toggle("hidden");
      hintBtn.innerHTML = hintBox.classList.contains("hidden") ? `${icon("lightbulb", 15)} 查看提示` : `${icon("lightbulb", 15)} 收起提示`;
    });

    // 参考答案
    const solBtn = card.querySelector("[data-solution]");
    solBtn.addEventListener("click", () => {
      if (!confirm("查看参考答案会替换编辑器中的代码，确定查看吗？")) return;
      ed.setCode(q.solution);
      ed.setOutput({ state: "idle", placeholder: "已填入参考答案，点击「运行测试」验证。" });
      attempt.answers[i] = null;
      setState(card, i, null);
      updateCounts();
      attempt.solutionShown = attempt.solutionShown || {};
      attempt.solutionShown[i] = true;
      solBtn.classList.add("hidden");
      toast("已填入参考答案，记得点「运行测试」验证", "info", 3000);
    });
  });

  function setState(card, i, result) {
    const tag = card.querySelector("[data-qstate]");
    const isCorrect = result === true || result === "correct";
    const isWrong = result === false || result === "wrong";
    card.classList.toggle("is-correct", isCorrect);
    if (isCorrect) {
      tag.className = "q-state correct";
      tag.innerHTML = `${icon("checkCircle", 14)} 答对`;
    } else if (isWrong) {
      tag.className = "q-state wrong";
      tag.innerHTML = `${icon("x", 14)} 答错`;
    } else {
      tag.className = "q-state";
      tag.textContent = "未作答";
    }
  }

  function updateCounts() {
    const answered = attempt.answers.filter((a) => a !== null).length;
    const correct = attempt.answers.filter((a) => a === true).length;
    root.querySelector("#answeredCount").textContent = answered;
    root.querySelector("#correctCount").textContent = correct;
    return { answered, correct };
  }

  // ---------- 清空重做 ----------
  root.querySelector("#btnResetQuiz").addEventListener("click", () => {
    if (confirm("确定清空本次作答，重新开始吗？")) renderCheckpoint(root, ctx, cid);
  });

  // ---------- 提交 ----------
  root.querySelector("#btnSubmit").addEventListener("click", () => {
    const { answered, correct } = updateCounts();
    if (answered < total) {
      toast(`还有 ${total - answered} 题没有作答，完成后才能提交`, "error");
      const firstBlank = attempt.answers.findIndex((a) => a === null);
      const card = root.querySelector(`.q-card[data-qindex="${firstBlank}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const passed = correct >= passLine;
    const res = Store.submitCheckpoint(cid, correct, passed);
    showResult(passed, correct, res);
  });

  function showResult(passed, score, res) {
    const slot = root.querySelector("#resultSlot");
    const cls = passed ? "pass" : "fail";
    slot.innerHTML = `<div class="result-banner ${cls}">
      <div class="rb-icon">${icon(passed ? "trophy" : "info", 26)}</div>
      <div class="rb-main">
        <h3>${passed ? `闯关成功！答对 ${score}/${total} 题` : `还差一点：答对 ${score}/${total} 题，需要答对 ${passLine} 题`}</h3>
        <p>${passed
          ? (wasPassed ? `本次成绩 ${score}/${total}，已更新最佳成绩为 ${Store.state.checkpoints[cid].best}/${total}。` : `你已通过本章闯关，获得奖杯「${esc(ch.trophy.name)}」${next ? `，下一关「${esc(next.title)}」已解锁！` : "，全部关卡通关！"}`)
          : "回顾上方错题的解析，修改后点击「重新作答」再来一次。可以反复挑战，不限次数。"}</p>
        <div class="rb-actions">
          ${passed
            ? `${next ? `<a class="btn btn-primary" href="#/learn/${next.id}">${icon("arrowRight", 16)} 进入下一关：${esc(next.title)}</a>` : `<a class="btn btn-primary" href="#/">${icon("home", 16)} 返回首页</a>`}
               <a class="btn btn-ghost" href="#/learn/${cid}">${icon("book", 16)} 回到本章</a>`
            : `<button class="btn btn-primary" id="btnRetryQuiz">${icon("rotate", 16)} 重新作答</button>
               <a class="btn btn-ghost" href="#/learn/${cid}">${icon("book", 16)} 回去复习课程</a>`}
        </div>
      </div>
    </div>`;
    slot.scrollIntoView({ behavior: "smooth", block: "start" });
    const retryBtn = slot.querySelector("#btnRetryQuiz");
    if (retryBtn) retryBtn.addEventListener("click", () => renderCheckpoint(root, ctx, cid));

    submitEl.classList.add("is-done");
    submitEl.querySelector("#btnSubmit").disabled = true;

    if (passed && !wasPassed) {
      const extra = res.newTrophies.filter((id) => id !== ch.trophy.id);
      setTimeout(() => {
        showCelebration({
          trophy: trophyDef,
          levelUp: { from: res.levelBefore, to: res.levelAfter },
          title: "闯关成功",
          subtitle: `${ch.title} · 答对 ${score}/${total} 题`,
          actions: [
            next ? { label: `进入下一关：${next.title}`, primary: true, icon: "arrowRight", go: `#/learn/${next.id}` } : { label: "返回首页看板", primary: true, icon: "home", go: "#/" },
            { label: "回到本章", icon: "book", go: `#/learn/${cid}` },
          ],
        });
        if (extra.length) setTimeout(() => toastTrophies(extra), 1200);
      }, 450);
    } else if (passed) {
      toast(`已通过本次挑战（${score}/${total}）`, "success");
      // 刷新顶部"已通关"标记
      const pb = root.querySelector(".cp-hero-right");
      if (pb) {
        const box = pb.querySelector(".cp-trophy-box");
        if (box) box.innerHTML = `${trophySVG(trophyDef, true, 88)}<span>${esc(ch.trophy.name)}</span>`;
        if (!pb.querySelector(".passed-banner")) {
          const div = document.createElement("div");
          div.className = "passed-banner";
          div.innerHTML = `${icon("checkCircle", 15)} 已通关 · 最佳 ${Store.state.checkpoints[cid].best}/${total} 分`;
          pb.appendChild(div);
        }
      }
    } else {
      toast("未通过，查看错题解析后重新作答吧", "error");
    }
  }
}

function renderQuestion(q, i) {
  if (q.type === "choice") {
    return `<div class="q-card card q-choice" data-qindex="${i}">
      <div class="q-head">
        <span class="q-type choice">单选题</span>
        <span class="q-num">第 ${i + 1} 题</span>
        <span class="q-state" data-qstate>未作答</span>
      </div>
      <div class="q-text">${esc(q.question)}</div>
      <div class="q-options">
        ${q.options.map((opt, j) => `<button class="q-option" data-j="${j}" type="button">
          <span class="opt-key">${"ABCD"[j]}</span><span class="opt-text">${esc(opt)}</span><span class="opt-mark"></span>
        </button>`).join("")}
      </div>
      <div class="q-explain hidden" data-explain>${icon("lightbulb", 16)}<span class="ex-text"></span></div>
    </div>`;
  }
  return `<div class="q-card card q-code" data-qindex="${i}">
    <div class="q-head">
      <span class="q-type code">编程题</span>
      <span class="q-num">第 ${i + 1} 题</span>
      <span class="q-state" data-qstate>未作答</span>
    </div>
    <div class="q-text">${esc(q.question)}</div>
    <div class="q-editor-slot"></div>
    <div class="q-tools">
      <button class="btn btn-soft btn-sm" data-hint type="button">${icon("lightbulb", 15)} 查看提示</button>
      <button class="btn btn-ghost btn-sm hidden" data-solution type="button">${icon("book", 15)} 查看参考答案</button>
    </div>
    <div class="q-hint hidden">${icon("lightbulb", 15)} <span>${esc(q.hint || "认真阅读题目要求，注意函数/变量的命名要与题目一致。")}</span></div>
  </div>`;
}
