// 学习路径 & 章节页
import { Data, getChapter } from "../data.js";
import { Store } from "../store.js";
import { PASS_LINE } from "../defs.js";
import { icon, trophySVG, toast, esc } from "../ui.js";

export function renderLearn(root, ctx) {
  const prog = Store.getProgress();
  const level = Store.getLevel();
  const chapters = Data.chapters;

  const cards = chapters.map((ch) => {
    const st = Store.chapterStats(ch.id);
    const unlocked = Store.isChapterUnlocked(ch.id);
    const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
    const trophyDef = { ...ch.trophy, color: ch.accent, icon: String(ch.order).padStart(2, "0") };
    let statusHTML, actionHTML;
    if (!unlocked) {
      const prev = chapters.find((c) => c.order === ch.order - 1);
      statusHTML = `<span class="state-pill locked">${icon("lock", 13)} 未解锁</span>`;
      actionHTML = `<span class="chapter-lock-tip">先通过「${esc(prev ? prev.title : "上一关")}」的闯关</span>`;
    } else if (st.passed) {
      statusHTML = `<span class="state-pill passed">${icon("checkCircle", 13)} 已通关</span>`;
      actionHTML = `<span class="chapter-go">查看课程 ${icon("chevronRight", 15)}</span>`;
    } else if (st.done > 0) {
      statusHTML = `<span class="state-pill doing">${icon("play", 12)} 学习中</span>`;
      actionHTML = `<span class="chapter-go">继续学习 ${icon("chevronRight", 15)}</span>`;
    } else {
      statusHTML = `<span class="state-pill todo">待开始</span>`;
      actionHTML = `<span class="chapter-go">开始学习 ${icon("chevronRight", 15)}</span>`;
    }
    return `<article class="chapter-card card ${unlocked ? "" : "is-locked"}" ${unlocked ? `data-go="#/learn/${ch.id}"` : `data-locked="${ch.id}"`} style="--accent:${ch.accent};--accent-soft:${ch.accent}1a" tabindex="0" role="button">
      <div class="ch-badge">
        <span class="ch-order">0${ch.order}</span>
        <span class="ch-icon">${icon(ch.icon, 24)}</span>
      </div>
      <div class="ch-body">
        <div class="ch-top">
          <div class="ch-titles">
            <span class="eyebrow">${esc(ch.eyebrow)}${ch.tag ? ` · <em>${esc(ch.tag)}</em>` : ""}</span>
            <h3>${esc(ch.title)} ${st.passed ? `<span class="ch-trophy" title="已获得 ${esc(ch.trophy.name)}">${trophySVG(trophyDef, true, 26)}</span>` : ""}</h3>
          </div>
          ${statusHTML}
        </div>
        <p class="ch-sub">${esc(ch.subtitle)}</p>
        <div class="ch-meta">
          <span>${icon("book", 14)} ${ch.lessons.length} 节课程</span>
          <span>${icon("flag", 14)} 闯关 ${ch.quiz_count} 题</span>
          <span>${icon("trophy", 14)} ${esc(ch.trophy.name)}</span>
        </div>
        <div class="ch-progress">
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          <span class="ch-progress-text">${st.done}/${st.total} 节${st.passed ? " · 闯关通过" : ""}</span>
        </div>
      </div>
      <div class="ch-side">
        <div class="ch-trophy-big ${st.passed ? "on" : ""}">${trophySVG(trophyDef, st.passed || unlocked, 58)}</div>
        ${actionHTML}
      </div>
    </article>`;
  }).join("");

  root.innerHTML = `<div class="page learn-page">
    <header class="page-head">
      <div>
        <span class="eyebrow">Learning Center · 学习中心</span>
        <h1>从零到 Python 大师的 8 个关卡</h1>
        <p class="page-desc">遵循官方教程由浅入深：<b>速览 → 控制流 → 数据结构（穿插）→ 模块 → 输入输出 → 错误异常 → 类 → 标准库</b>。每节都配可运行案例；完成整章课程后参加闯关，答对 ${PASS_LINE}/5 题即可点亮奖杯并解锁下一关。</p>
      </div>
      <div class="path-summary card">
        <div class="ps-row"><span>当前等级</span><b style="color:${level.color}">Lv.${level.lv} ${esc(level.name)}</b></div>
        <div class="ps-row"><span>总进度</span><b>${prog.percent}%</b></div>
        <div class="bar-track"><div class="bar-fill" style="width:${prog.percent}%"></div></div>
        <div class="ps-mini">已学 ${prog.doneLessons}/${prog.totalLessons} 节 · 通关 ${prog.passedChapters}/${prog.totalChapters} 章</div>
      </div>
    </header>
    <div class="chapter-list">${cards}</div>
    <footer class="dash-foot">课程正文来源：<a href="https://docs.python.org/zh-cn/3/tutorial/" target="_blank" rel="noopener">Python 3 官方中文文档 · 教程</a>（PSF 许可协议）。</footer>
  </div>`;

  root.querySelectorAll("[data-locked]").forEach((el) => {
    el.addEventListener("click", () => {
      const ch = getChapter(el.dataset.locked);
      const prev = Data.chapters.find((c) => c.order === ch.order - 1);
      toast(`本章尚未解锁：请先通过「${prev ? prev.title : "上一关"}」的闯关测试`, "info");
    });
  });
}

export function renderChapter(root, ctx, cid) {
  const ch = getChapter(cid);
  if (!ch) {
    root.innerHTML = `<div class="page"><div class="empty-card card">未找到该章节。<a href="#/learn">返回学习中心</a></div></div>`;
    return;
  }
  const st = Store.chapterStats(cid);
  const unlocked = Store.isChapterUnlocked(cid);
  const prev = Data.chapters.find((c) => c.order === ch.order - 1);
  const next = Data.chapters.find((c) => c.order === ch.order + 1);
  const pct = Math.round((st.done / st.total) * 100);
  const trophyDef = { ...ch.trophy, color: ch.accent, icon: String(ch.order).padStart(2, "0") };
  const cp = Store.state.checkpoints[cid];
  const nextLesson = Store.firstIncompleteLesson(cid);
  const quizCount = ch.quiz_count || 5;

  let quizBtn;
  if (!unlocked) {
    quizBtn = `<button class="btn btn-disabled" data-locked-act>${icon("lock", 16)} 尚未解锁</button>`;
  } else if (st.passed) {
    quizBtn = `<button class="btn btn-success" data-go="#/checkpoint/${cid}">${icon("trophy", 16)} 已通关 · 再战一次</button>`;
  } else if (st.allDone) {
    quizBtn = `<button class="btn btn-primary btn-lg" data-go="#/checkpoint/${cid}">${icon("flag", 16)} 进入闯关（${quizCount} 题）</button>`;
  } else {
    quizBtn = `<button class="btn btn-soft" data-locked-act>${icon("flag", 16)} 还差 ${st.total - st.done} 节课程</button>`;
  }

  const rows = ch.lessons.map((l, i) => {
    const done = Store.isLessonDone(l.id);
    return `<div class="lesson-row ${done ? "done" : ""} ${!unlocked ? "locked" : ""}" ${unlocked ? `data-go="#/learn/${cid}/${l.anchor}"` : ""} tabindex="0" role="button">
      <span class="ls-index">${done ? icon("check", 15) : String(i + 1).padStart(2, "0")}</span>
      <div class="ls-main">
        <div class="ls-title">${esc(l.title)}</div>
        <div class="ls-meta"><span class="mini-tag">${icon("play", 11)} 案例操作</span><span class="mini-tag ghost">官方原文</span></div>
      </div>
      <span class="ls-state">${done ? `<span class="done-tag">已完成</span>` : `<span class="todo-tag">去学习</span>`}${icon("chevronRight", 16)}</span>
    </div>`;
  }).join("");

  root.innerHTML = `<div class="page chapter-page" style="--accent:${ch.accent};--accent-soft:${ch.accent}1a">
    <a class="back-link" href="#/learn">${icon("arrowLeft", 15)} 返回学习中心</a>

    <section class="card chapter-hero">
      <div class="hero-left">
        <div class="hero-icon">${icon(ch.icon, 30)}</div>
        <div class="hero-text">
          <span class="eyebrow">${esc(ch.eyebrow)}${ch.tag ? `<span class="tag">${esc(ch.tag)}</span>` : ""}</span>
          <h1>${esc(ch.title)}</h1>
          <p>${esc(ch.subtitle)}</p>
          <div class="hero-meta">
            <span>${icon("book", 15)} ${st.total} 节课程</span>
            <span>${icon("checkCircle", 15)} 已完成 ${st.done}/${st.total}</span>
            <span>${icon("flag", 15)} 闯关 ${quizCount} 题</span>
          </div>
        </div>
      </div>
      <div class="hero-right">
        <div class="hero-trophy">
          ${trophySVG(trophyDef, st.passed, 64)}
          <div><b>${esc(ch.trophy.name)}</b><span>${st.passed ? `已获得 · 最佳 ${cp ? cp.best : "—"}/${quizCount}` : "通过本章闯关后解锁"}</span></div>
        </div>
        <div class="hero-actions">
          ${quizBtn}
          ${unlocked && nextLesson && !st.allDone ? `<button class="btn btn-ghost" data-go="#/learn/${cid}/${nextLesson.anchor}">${icon("play", 15)} 继续下一节</button>` : ""}
        </div>
      </div>
    </section>

    ${!unlocked ? `<div class="notice-card notice-lock card">${icon("lock", 20)}
      <div><b>本章尚未解锁</b><p>请先完成上一关「${esc(prev ? prev.title : "")}」的课程，并通过它的闯关测试（答对 ${PASS_LINE}/5 题）。</p></div>
      <button class="btn btn-primary btn-sm" data-go="#/learn/${prev ? prev.id : "intro"}">去「${esc(prev ? prev.title : "上一关")}」 ${icon("arrowRight", 14)}</button>
    </div>` : ""}

    <div class="chapter-body">
      <section class="card lesson-list-card">
        <div class="card-head">
          <div><span class="card-kicker">课程目录</span><h3>${st.total} 节 · 官方教程正文 + 可运行案例</h3></div>
          <div class="ls-progress"><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><span>${st.done}/${st.total}</span></div>
        </div>
        <div class="lesson-rows">${rows}</div>
      </section>

      <aside class="chapter-side">
        <div class="card cp-card">
          <div class="cp-head"><span class="cp-badge">${icon("flag", 16)} 闯关点</span><span class="state-pill ${st.passed ? "passed" : unlocked ? "doing" : "locked"}">${st.passed ? "已通过" : unlocked ? (st.allDone ? "可挑战" : `差 ${st.total - st.done} 节`) : "未解锁"}</span></div>
          <div class="cp-trophy">${trophySVG(trophyDef, st.passed, 84)}</div>
          <h4>${esc(ch.trophy.name)}</h4>
          <p>${esc(ch.trophy.desc)}</p>
          <ul class="cp-rules">
            <li>${icon("checkCircle", 15)} 共 ${quizCount} 题：单选 + 编程题</li>
            <li>${icon("checkCircle", 15)} 答对 ${PASS_LINE} 题及以上通过，可重复挑战</li>
            <li>${icon("checkCircle", 15)} 编程题由浏览器内 Python 实时判分</li>
            <li>${icon("checkCircle", 15)} 通过后点亮奖杯并解锁下一关</li>
          </ul>
          ${st.passed ? `<div class="cp-result">最佳成绩：${cp ? cp.best : "—"}/${quizCount} · 共挑战 ${cp ? cp.attempts : 0} 次</div>` : ""}
        </div>
        ${next ? `<div class="card next-ch-card ${st.passed ? "" : "muted"}">
          <span class="card-kicker">下一关</span>
          <div class="next-ch-inner"><span class="next-ch-icon" style="color:${next.accent};background:${next.accent}1a">${icon(next.icon, 20)}</span><div><b>${esc(next.title)}</b><span>${st.passed ? "已解锁，随时出发" : "通过本章闯关后解锁"}</span></div></div>
        </div>` : `<div class="card next-ch-card"><span class="card-kicker">最终关</span><p class="final-note">${icon("crown", 16)} 走完这一关，你就是 Python 大师！</p></div>`}
      </aside>
    </div>
  </div>`;

  root.querySelectorAll("[data-locked-act]").forEach((el) => {
    el.addEventListener("click", () => {
      if (!unlocked) toast(`本章尚未解锁：请先通过「${prev ? prev.title : "上一关"}」的闯关测试`, "info");
      else toast(`先完成本章全部课程（还差 ${st.total - st.done} 节），再来闯关吧`, "info");
    });
  });
}
