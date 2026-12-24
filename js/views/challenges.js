// 闯关挑战：8 个章节闯关点总览
import { Data } from "../data.js";
import { Store } from "../store.js";
import { PASS_LINE } from "../defs.js";
import { icon, trophySVG, toast, esc } from "../ui.js";

export function renderChallenges(root, ctx) {
  const prog = Store.getProgress();
  const cards = Data.chapters.map((ch) => {
    const st = Store.chapterStats(ch.id);
    const unlocked = Store.isChapterUnlocked(ch.id);
    const cp = Store.state.checkpoints[ch.id];
    const total = ch.quiz_count || 5;
    const trophyDef = { ...ch.trophy, color: ch.accent, icon: String(ch.order).padStart(2, "0") };
    const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
    const mode = !unlocked ? "locked" : st.passed ? "passed" : st.allDone ? "ready" : "learning";

    let pill, action;
    if (mode === "locked") {
      pill = `<span class="state-pill locked">${icon("lock", 13)} 未解锁</span>`;
      action = `<button class="btn btn-disabled btn-sm" data-locked="${esc(ch.id)}">${icon("lock", 14)} 先通过上一关</button>`;
    } else if (mode === "passed") {
      pill = `<span class="state-pill passed">${icon("checkCircle", 13)} 已通关</span>`;
      action = `<a class="btn btn-success btn-sm" href="#/checkpoint/${ch.id}">${icon("trophy", 14)} 再战一次</a>`;
    } else if (mode === "ready") {
      pill = `<span class="state-pill doing">${icon("flag", 13)} 可挑战</span>`;
      action = `<a class="btn btn-primary btn-sm" href="#/checkpoint/${ch.id}">${icon("play", 14)} 立即闯关</a>`;
    } else {
      pill = `<span class="state-pill todo">${icon("book", 13)} 学习中</span>`;
      action = `<a class="btn btn-soft btn-sm" href="#/checkpoint/${ch.id}">${icon("flag", 14)} 查看闯关条件</a>`;
    }

    return `<article class="card chl-card mode-${mode}" style="--accent:${ch.accent};--accent-soft:${ch.accent}1a">
      <div class="chl-top">
        <span class="chl-badge">${icon(ch.icon, 22)}</span>
        <div class="chl-title">
          <span class="eyebrow">第 ${ch.order} 关 · 闯关 ${total} 题</span>
          <h3>${esc(ch.title)}</h3>
        </div>
        ${pill}
      </div>
      <div class="chl-body">
        <div class="chl-trophy">${trophySVG(trophyDef, st.passed, 66)}</div>
        <div class="chl-info">
          <div class="chl-trophy-name">${icon("trophy", 14)} ${esc(ch.trophy.name)}</div>
          <p>${esc(ch.trophy.desc)}</p>
          <div class="chl-meta">${cp
            ? `最佳成绩 <b>${cp.best}/${total}</b> · 已挑战 ${cp.attempts} 次${st.passed ? ` · 首次通过 ${new Date(cp.passedAt || cp.ts).toLocaleDateString("zh-CN")}` : ""}`
            : `单选 + 编程题 · 答对 ${PASS_LINE}/${total} 题及格 · 可重复挑战`}</div>
          <div class="chl-progress">
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
            <span>课程 ${st.done}/${st.total}</span>
          </div>
        </div>
      </div>
      <div class="chl-foot">
        <span class="chl-note">${mode === "locked" ? "完成上一关闯关后解锁" : mode === "learning" ? `还差 ${st.total - st.done} 节课程即可挑战` : mode === "ready" ? "课程已学完，随时可以挑战" : "已点亮奖杯，可反复练习"}</span>
        ${action}
      </div>
    </article>`;
  }).join("");

  root.innerHTML = `<div class="page chl-page">
    <header class="page-head">
      <div>
        <span class="eyebrow">Challenge · 闯关挑战</span>
        <h1>8 个闯关点，点亮你的奖杯</h1>
        <p class="page-desc">每章学完课程后解锁对应闯关：<b>5 道题（单选 + 编程题自动判分）</b>，答对 ${PASS_LINE} 题及以上即通过，点亮该章奖杯并解锁下一章。闯关可重复挑战，取最高分。</p>
      </div>
      <div class="path-summary card">
        <div class="ps-row"><span>已通关</span><b>${prog.passedChapters} / ${prog.totalChapters} 章</b></div>
        <div class="ps-row"><span>总进度</span><b>${prog.percent}%</b></div>
        <div class="bar-track"><div class="bar-fill" style="width:${prog.percent}%"></div></div>
        <div class="ps-mini">已完成 ${prog.doneLessons}/${prog.totalLessons} 节课程</div>
      </div>
    </header>
    <div class="chl-grid">${cards}</div>
  </div>`;

  root.querySelectorAll("[data-locked]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const ch = Data.chapterMap.get(btn.dataset.locked);
      const prev = Data.chapters.find((c) => c.order === ch.order - 1);
      toast(`本章尚未解锁：请先通过「${prev ? prev.title : "上一关"}」的闯关测试`, "info");
    });
  });
}
