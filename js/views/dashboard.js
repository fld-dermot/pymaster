// 首页看板：按「Python Master 成长计划」布局 —— hero 横幅 / 4 统计卡 / 成长进度 / 今日学习趋势 / 荣誉奖杯 / 今日目标 / 最近记录 / 闯关 CTA
import { Store } from "../store.js";
import { RANK_TROPHIES } from "../defs.js";
import { icon, trophySVG, toast, esc, fmtDateTime, pickAvatarFile, pyLogoSVG } from "../ui.js";

function ringSVG(percent) {
  const r = 54, c = 2 * Math.PI * r;
  const p = Math.min(100, Math.max(0, percent));
  const off = c * (1 - p / 100);
  return `<svg class="ring" width="148" height="148" viewBox="0 0 140 140">
    <defs>
      <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#34d399"/><stop offset=".55" stop-color="#38bdf8"/><stop offset="1" stop-color="#3b82f6"/>
      </linearGradient>
    </defs>
    <circle cx="70" cy="70" r="${r}" fill="none" stroke="rgba(120,150,220,.18)" stroke-width="12"/>
    <circle cx="70" cy="70" r="${r}" fill="none" stroke="url(#ringGrad)" stroke-width="12" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 70 70)"/>
  </svg>`;
}

function fmtTotalStudy(sec) {
  const h = sec / 3600;
  if (h >= 10) return { num: String(Math.round(h)), unit: "小时" };
  if (h >= 1) return { num: h.toFixed(1), unit: "小时" };
  const m = Math.floor(sec / 60);
  return { num: m < 1 && sec > 0 ? "<1" : String(m), unit: "分钟" };
}

function fmtTodayStudy(sec) {
  if (sec <= 0) return "0 分钟";
  const m = Math.floor(sec / 60);
  if (m < 1) return "<1 分钟";
  if (m >= 60) return `${(m / 60).toFixed(1)} 小时`;
  return `${m} 分钟`;
}

function rocketSVG() {
  return `<svg class="rocket-svg" viewBox="0 0 240 170" aria-hidden="true">
    <defs>
      <linearGradient id="rkBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c3d5f7"/></linearGradient>
      <linearGradient id="rkFlame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffb703"/><stop offset="1" stop-color="#fb5607" stop-opacity="0"/></linearGradient>
      <linearGradient id="rkFlame2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffd166"/></linearGradient>
      <radialGradient id="rkGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6ea8ff" stop-opacity=".55"/><stop offset="1" stop-color="#6ea8ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="120" cy="84" r="88" fill="url(#rkGlow)"/>
    <g fill="#dbeafe">
      <circle cx="26" cy="30" r="1.6" opacity=".9"/><circle cx="52" cy="14" r="1.2" opacity=".6"/><circle cx="204" cy="22" r="1.8" opacity=".8"/>
      <circle cx="222" cy="62" r="1.2" opacity=".6"/><circle cx="14" cy="92" r="1.3" opacity=".6"/><circle cx="186" cy="126" r="1.4" opacity=".7"/>
      <circle cx="64" cy="52" r="1.1" opacity=".5"/><circle cx="160" cy="10" r="1.2" opacity=".6"/>
    </g>
    <g transform="translate(128 78) rotate(42)">
      <path d="M-11 30 C-16 50 -5 58 0 82 C5 58 16 50 11 30 Z" fill="url(#rkFlame)"/>
      <path d="M-6 32 C-8 45 -3 52 0 66 C3 52 8 45 6 32 Z" fill="url(#rkFlame2)"/>
      <path d="M-15 4 L-30 28 L-24 33 L-15 24 Z" fill="#ff6b7a"/>
      <path d="M15 4 L30 28 L24 33 L15 24 Z" fill="#ff6b7a"/>
      <path d="M0 -62 C17 -40 19 -8 16 30 L-16 30 C-19 -8 -17 -40 0 -62 Z" fill="url(#rkBody)"/>
      <path d="M0 -62 C7 -52 13 -40 15 -28 L-15 -28 C-13 -40 -7 -52 0 -62 Z" fill="#ff6b7a"/>
      <path d="M-17 12 L17 12 L16 22 L-16 22 Z" fill="#3b82f6" opacity=".85"/>
      <circle cx="0" cy="-6" r="11" fill="#e0f2fe"/>
      <circle cx="0" cy="-6" r="7.5" fill="#38bdf8"/>
      <circle cx="-2.5" cy="-8.5" r="2.2" fill="#ffffff" opacity=".85"/>
    </g>
    <g fill="#8fb8ff" opacity=".55">
      <circle cx="66" cy="132" r="2"/><circle cx="56" cy="148" r="1.4"/><circle cx="80" cy="154" r="1.2"/>
    </g>
  </svg>`;
}

export function renderDashboard(root, ctx) {
  const st = Store.state;
  const profile = st.profile;
  const prog = Store.getProgress();
  const level = Store.getLevel();
  const next = Store.getNextTask();
  const nextCp = Store.getNextCheckpoint();
  const streak = Store.getStreak();
  const todayActive = Store.isTodayActive();
  const cmp = Store.getDailyCompare();
  const todayDone = Store.getTodayDone();
  const todayRuns = Store.getTodayRuns();
  const todaySec = Store.getTodaySeconds();
  const totalSec = Store.getTotalSeconds();
  const totalStudy = fmtTotalStudy(totalSec);
  const trophySum = Store.getTrophySummary();

  // 今日学习时长增量
  const todayDeltaText = todaySec >= 3600 ? `↑+${(todaySec / 3600).toFixed(1)}` : todaySec > 0 ? `↑+${Math.max(1, Math.round(todaySec / 60))} 分钟` : "↑+0";
  const todayDeltaCls = todaySec > 0 ? "up" : "flat";
  const streakDelta = todayActive ? "↑+1" : "↑+0";

  // 成长进度卡
  const nextLvHTML = level.next
    ? `下一等级：${esc(level.next.name)}（LV.${level.next.lv}）`
    : "已达最高等级，继续保持！";

  // 近 7 天学习趋势
  const week = Store.getDailySeries(7);
  const maxAct = Math.max(1, ...week.map((s) => s.activity));
  const weekBars = week.map((s) => {
    const v = s.activity;
    const h = v > 0 ? Math.max(14, Math.round((v / maxAct) * 100)) : 6;
    const tip = `${s.key} 周${s.weekday}：完成 ${s.done} 项任务，运行代码 ${s.runs} 次${s.seconds ? `，学习 ${Math.round(s.seconds / 60)} 分钟` : ""}`;
    return `<div class="wb-col ${s.isToday ? "today" : ""} ${v > 0 ? "has" : ""}" title="${esc(tip)}">
      <div class="wb-track"><i style="height:${h}%"></i></div>
      <span class="wb-label">周${s.weekday}</span>
    </div>`;
  }).join("");

  // 荣誉奖杯（5 座段位奖杯）
  const honorHTML = trophySum.ranks.map((t) => {
    const on = t.earned;
    return `<div class="honor-item ${on ? "on" : "off"}" title="${esc(t.desc)}${on ? "（已达成）" : "（未达成）"}">
      <div class="honor-medal">${trophySVG(t, on, 86)}</div>
      <span class="honor-name">${esc(t.name)}</span>
    </div>`;
  }).join("");

  // 今日学习目标
  const goals = Store.getGoals();
  const goalItems = goals.map((g) => {
    const done = Store.isGoalDone(g);
    const custom = g.kind === "custom";
    return `<div class="goal-item ${done ? "done" : ""} ${custom ? "custom" : ""}" data-gid="${esc(g.id)}" ${custom ? `role="button" tabindex="0" title="点击切换完成状态"` : ""}>
      <span class="goal-check">${done ? icon("check", 13) : ""}</span>
      <span class="goal-text">${esc(g.text)}</span>
    </div>`;
  }).join("");
  const goalDoneCount = goals.filter((g) => Store.isGoalDone(g)).length;
  const startHref = next
    ? (next.type === "lesson" ? `#/learn/${next.chapter.id}/${next.lesson.anchor}` : `#/checkpoint/${next.chapter.id}`)
    : "#/reference";

  // 最近学习记录
  const recent = Store.getRecentActivity(4);
  const recentHTML = recent.length
    ? recent.map((a) => `<a class="recent-row" href="${esc(a.link || "#/stats")}">
        <span class="recent-ic k-${esc(a.kind)}">${icon(a.kind === "quiz" ? "flag" : a.kind === "run" ? "code" : "check", 13)}</span>
        <span class="recent-time">${fmtDateTime(a.t)}</span>
        <span class="recent-text">${esc(a.text)}</span>
        <span class="recent-arrow">${icon("chevronRight", 15)}</span>
      </a>`).join("")
    : `<div class="recent-empty">${icon("sparkles", 22)}<p>还没有学习记录。完成一节课程、运行一段代码或挑战一次闯关，这里就会留下你的成长足迹。</p></div>`;

  const ctaHref = nextCp ? `#/checkpoint/${nextCp.id}` : "#/challenges";

  root.innerHTML = `
  <div class="page dash-page">
    <!-- Hero 横幅 -->
    <section class="hero">
      <div class="hero-deco">
        <i class="hero-glow"></i><i class="hero-ring"></i>
        <span class="hero-py">${pyLogoSVG(148)}</span>
      </div>
      <div class="hero-main">
        <button class="hero-avatar" id="heroAvatar" title="点击更换照片" aria-label="上传个人照片">
          ${profile.photo ? `<img src="${profile.photo}" alt="个人照片" />` : `<span class="hero-initial">${esc((profile.name || "易").trim().slice(0, 1))}</span>`}
          <span class="hero-cam">${icon("edit", 13)}</span>
        </button>
        <div class="hero-info">
          <div class="hero-row">
            <h1>你好，${esc(profile.name || "同学")}！</h1>
            <span class="hero-lv">${icon("crown", 15)} LV.${level.lv} ${esc(level.name)}</span>
            <button class="hero-edit" data-go="#/profile">${icon("edit", 13)} 编辑资料</button>
          </div>
          <p class="hero-motto"><span class="hero-quote">${icon("quote", 17)}</span>${esc(profile.motto || "每天进步一点点，终将成为自己的大师。")}</p>
          <p class="hero-intro">${esc(profile.intro || "热爱编程，探索无限可能！")}</p>
        </div>
      </div>
    </section>

    <!-- 4 个统计卡 -->
    <div class="stat-row">
      <div class="card stat-card">
        <span class="stat-ic blue">${icon("calendar", 24)}</span>
        <div class="stat-body">
          <b class="stat-num">${streak}<small> 天</small></b>
          <span class="stat-label">连续学习天数 <em class="stat-delta ${todayActive ? "up" : "flat"}">${streakDelta}</em></span>
        </div>
      </div>
      <div class="card stat-card">
        <span class="stat-ic sky">${icon("clock", 24)}</span>
        <div class="stat-body">
          <b class="stat-num">${totalStudy.num}<small> ${totalStudy.unit}</small></b>
          <span class="stat-label">累计学习时长 <em class="stat-delta ${todayDeltaCls}">${todayDeltaText}</em></span>
        </div>
      </div>
      <div class="card stat-card">
        <span class="stat-ic green">${icon("check", 24)}</span>
        <div class="stat-body">
          <b class="stat-num">${prog.doneLessons}<small> 个</small></b>
          <span class="stat-label">已完成课程${todayDone > 0 ? ` <em class="stat-delta up">今日 +${todayDone}</em>` : ""}</span>
        </div>
      </div>
      <div class="card stat-card">
        <span class="stat-ic gold">${icon("trophy", 24)}</span>
        <div class="stat-body">
          <b class="stat-num">${trophySum.earned}<small> 个</small></b>
          <span class="stat-label">获得奖杯 <em class="stat-delta flat">共 ${trophySum.total} 座</em></span>
        </div>
      </div>
    </div>

    <!-- 成长进度 + 今日学习 -->
    <div class="dash-two">
      <section class="card grow-card">
        <div class="card-head">
          <h3 class="card-title"><span class="ct-ic green">${icon("trendUp", 18)}</span>我的 Python 大师成长进度</h3>
          <a class="more-link" href="#/stats">查看详情 ${icon("chevronRight", 14)}</a>
        </div>
        <div class="grow-body">
          <div class="ring-wrap">
            ${ringSVG(prog.percent)}
            <div class="ring-center"><strong>${prog.percent}<small>%</small></strong></div>
          </div>
          <div class="grow-info">
            <div class="grow-lv"><span>当前等级：</span><b>${esc(level.name)}</b><span class="lv-pill">LV.${level.lv}</span></div>
            <div class="grow-bar"><i style="width:${prog.percent}%"></i></div>
            ${level.next
              ? `<p class="grow-tip">距离下一级：再完成 <b>${level.toNext}%</b> 的学习任务</p>`
              : `<p class="grow-tip">已完成全部学习任务，你已经是 <b>Python 大师</b>！</p>`}
            <p class="grow-next">${icon("trophy", 16)} <span>${nextLvHTML}</span></p>
          </div>
        </div>
      </section>

      <section class="card today-card">
        <div class="card-head today-head">
          <h3 class="card-title"><span class="ct-ic fire">${icon("flame", 18)}</span>今日学习</h3>
          <span class="today-sub">学习趋势（近7天）</span>
        </div>
        <div class="today-body">
          <div class="today-list">
            <div class="today-row">
              <span class="tr-ic blue">${icon("clock", 15)}</span>
              <span class="tr-label">今日学习时长</span>
              <b class="tr-val">${fmtTodayStudy(todaySec)}</b>
            </div>
            <div class="today-row">
              <span class="tr-ic cyan">${icon("checkSquare", 15)}</span>
              <span class="tr-label">今日完成任务</span>
              <b class="tr-val">${todayDone} 项</b>
            </div>
            <div class="today-row">
              <span class="tr-ic violet">${icon("code", 15)}</span>
              <span class="tr-label">今日代码练习</span>
              <b class="tr-val">${todayRuns} 次</b>
            </div>
          </div>
          <div class="week-chart" role="img" aria-label="近 7 天学习活跃度柱状图">${weekBars}</div>
        </div>
      </section>
    </div>

    <!-- 荣誉奖杯 + 今日学习目标 -->
    <div class="dash-mid">
      <section class="card honor-card">
        <div class="card-head">
          <h3 class="card-title"><span class="ct-ic gold">${icon("trophy", 18)}</span>我的荣誉奖杯</h3>
          <a class="more-link" href="#/stats">查看全部 ${icon("chevronRight", 14)}</a>
        </div>
        <div class="honor-row">${honorHTML}</div>
      </section>

      <section class="card goal-card">
        <div class="card-head">
          <h3 class="card-title"><span class="ct-ic red">${icon("target", 18)}</span>今日学习目标</h3>
          <button class="edit-link" id="btnEditGoals">${icon("edit", 14)} 编辑目标</button>
        </div>
        <div class="goal-list">${goalItems || `<p class="goal-empty">还没有目标，点击「编辑目标」写下今天想完成的事。</p>`}</div>
        <div class="goal-foot">
          <span class="goal-progress">已完成 <b>${goalDoneCount}</b> / ${goals.length}</span>
          <a class="btn btn-primary btn-go" href="${startHref}">${icon("play", 15)} 开始学习</a>
        </div>
      </section>
    </div>

    <!-- 最近学习记录 + 闯关 CTA -->
    <div class="dash-bot">
      <section class="card recent-card">
        <div class="card-head">
          <h3 class="card-title"><span class="ct-ic blue">${icon("fileText", 18)}</span>最近学习记录</h3>
          <a class="more-link" href="#/stats">查看更多 ${icon("chevronRight", 14)}</a>
        </div>
        <div class="recent-list">${recentHTML}</div>
      </section>

      <section class="cta-card">
        <div class="cta-text">
          <h3>向 Python 大师<br>迈进！</h3>
          <a class="btn btn-yellow" href="${ctaHref}">开始闯关 ${icon("arrowRight", 16)}</a>
        </div>
        <div class="cta-art">${rocketSVG()}</div>
      </section>
    </div>

    <footer class="dash-foot">
      <span>教程正文来自 <a href="https://docs.python.org/zh-cn/3/tutorial/" target="_blank" rel="noopener">Python 3 官方中文文档</a>（PSF 许可协议）· 学习数据保存在本机浏览器</span>
    </footer>

    <!-- 编辑目标弹层 -->
    <div class="modal-mask hidden" id="goalModal" role="dialog" aria-modal="true" aria-label="编辑今日学习目标">
      <div class="modal-card">
        <div class="modal-head">
          <h3>编辑今日学习目标</h3>
          <button class="modal-x" id="goalClose" aria-label="关闭">${icon("x", 18)}</button>
        </div>
        <div class="goal-edit-list" id="goalEditList">
          ${goals.map((g) => `<label class="goal-edit-row"><span class="ger-ic">${icon("target", 15)}</span><input type="text" maxlength="40" value="${esc(g.text)}" data-id="${esc(g.id)}" placeholder="写一个今天要完成的小目标" /></label>`).join("")}
        </div>
        <div class="goal-edit-foot">
          <button class="btn btn-ghost btn-sm" id="goalAdd">${icon("plus", 14)} 添加目标</button>
          <span class="modal-tip">前三条默认目标会随学习行为自动打勾；新增的自定义目标点击条目即可手动完成。</span>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="goalCancel">取消</button>
          <button class="btn btn-primary" id="goalSave">${icon("check", 15)} 保存目标</button>
        </div>
      </div>
    </div>
  </div>`;

  // ---------------- 事件绑定 ----------------
  root.querySelector("#heroAvatar").addEventListener("click", () => {
    pickAvatarFile((dataUrl) => {
      Store.updateProfile({ photo: dataUrl });
      toast("照片已更新", "success");
      renderDashboard(root, ctx);
    });
  });

  // 自定义目标：点击切换完成
  root.querySelectorAll(".goal-item.custom").forEach((el) => {
    const toggle = () => {
      if (Store.toggleCustomGoal(el.dataset.gid)) renderDashboard(root, ctx);
    };
    el.addEventListener("click", toggle);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  });

  // 目标编辑弹层
  const modal = root.querySelector("#goalModal");
  const editList = root.querySelector("#goalEditList");
  const openModal = () => { modal.classList.remove("hidden"); const first = editList.querySelector("input"); if (first) first.focus(); };
  const closeModal = () => modal.classList.add("hidden");
  root.querySelector("#btnEditGoals").addEventListener("click", openModal);
  root.querySelector("#goalClose").addEventListener("click", closeModal);
  root.querySelector("#goalCancel").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  root.querySelector("#goalAdd").addEventListener("click", () => {
    if (editList.querySelectorAll("input").length >= 8) { toast("最多设置 8 条目标", "info"); return; }
    const row = document.createElement("label");
    row.className = "goal-edit-row";
    row.innerHTML = `<span class="ger-ic">${icon("target", 15)}</span><input type="text" maxlength="40" value="" placeholder="写一个今天要完成的小目标" />`;
    editList.appendChild(row);
    row.querySelector("input").focus();
  });
  root.querySelector("#goalSave").addEventListener("click", () => {
    const entries = [...editList.querySelectorAll("input")].map((inp) => ({ id: inp.dataset.id || "", text: inp.value.trim() })).filter((x) => x.text);
    if (!entries.length) { toast("至少保留一条学习目标", "error"); return; }
    Store.setGoals(entries);
    closeModal();
    toast("学习目标已更新", "success");
    renderDashboard(root, ctx);
  });
}
