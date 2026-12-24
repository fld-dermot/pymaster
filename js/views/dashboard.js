// 首页看板：个人资料、大师进度、继续学习、每日进展对比、荣誉奖杯墙
import { Data } from "../data.js";
import { Store, TROPHY_DEFS } from "../store.js";
import { LEVELS, SPECIAL_TROPHIES } from "../defs.js";
import { icon, trophySVG, toast, esc, fmtDay } from "../ui.js";

function ringSVG(percent, color) {
  const r = 52, c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, Math.max(0, percent)) / 100);
  return `<svg class="ring" width="140" height="140" viewBox="0 0 132 132">
    <circle cx="66" cy="66" r="${r}" fill="none" stroke="rgba(148,163,184,.22)" stroke-width="11"/>
    <circle cx="66" cy="66" r="${r}" fill="none" stroke="url(#ringGrad)" stroke-width="11" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 66 66)"/>
    <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="${color || "#2563eb"}"/>
    </linearGradient></defs>
  </svg>`;
}

function avatarHTML(profile, cls = "") {
  if (profile.photo) return `<img class="avatar-img ${cls}" src="${profile.photo}" alt="个人照片" />`;
  const ch = (profile.name || "易").trim().slice(0, 1) || "易";
  return `<span class="avatar-initial ${cls}">${esc(ch)}</span>`;
}

export function renderDashboard(root, ctx) {
  const st = Store.state;
  const profile = st.profile;
  const prog = Store.getProgress();
  const level = Store.getLevel();
  const next = Store.getNextTask();
  const series = Store.getDailySeries(14);
  const cmp = Store.getDailyCompare();
  const streak = Store.getStreak();
  const trophies = TROPHY_DEFS();
  const earnedCount = trophies.filter((t) => Store.hasTrophy(t.id)).length;

  // ---------- 继续学习卡片 ----------
  let continueHTML = "";
  if (!next) {
    continueHTML = `
      <div class="continue-inner continue-done">
        <div class="continue-icon">${icon("crown", 28)}</div>
        <div class="continue-main">
          <span class="continue-eyebrow">全部通关</span>
          <h3>恭喜！你已走完 Python 大师之路</h3>
          <p>66 节官方教程 + 8 次闯关全部完成，可以去语法查询库复习，或在演练场自由编写代码。</p>
        </div>
        <button class="btn btn-white" data-go="#/reference">去语法查询库 ${icon("arrowRight", 16)}</button>
      </div>`;
  } else if (next.type === "lesson") {
    const pos = next.chapter.lessons.findIndex((l) => l.id === next.lesson.id) + 1;
    continueHTML = `
      <div class="continue-inner" style="--accent:${next.chapter.accent}">
        <div class="continue-icon">${icon(next.chapter.icon, 28)}</div>
        <div class="continue-main">
          <span class="continue-eyebrow">${esc(next.chapter.eyebrow)} · 第 ${pos}/${next.chapter.lessons.length} 节</span>
          <h3>${esc(next.lesson.title)}</h3>
          <p>${esc(next.chapter.title)} · ${esc(next.chapter.subtitle)}</p>
        </div>
        <button class="btn btn-white" data-go="#/learn/${next.chapter.id}/${next.lesson.anchor}">继续学习 ${icon("arrowRight", 16)}</button>
      </div>`;
  } else {
    continueHTML = `
      <div class="continue-inner continue-quiz" style="--accent:${next.chapter.accent}">
        <div class="continue-icon">${icon("flag", 28)}</div>
        <div class="continue-main">
          <span class="continue-eyebrow">${esc(next.chapter.eyebrow)} · 闯关挑战</span>
          <h3>${esc(next.chapter.title)} · 闯关测试</h3>
          <p>本章 ${next.chapter.lessons.length} 节课程已全部完成，通过 5 道闯关题即可获得「${esc(next.chapter.trophy.name)}」。</p>
        </div>
        <button class="btn btn-white" data-go="#/checkpoint/${next.chapter.id}">立即闯关 ${icon("arrowRight", 16)}</button>
      </div>`;
  }

  // ---------- 柱状图 ----------
  const maxVal = Math.max(1, ...series.map((s) => s.done));
  const barsHTML = series.map((s) => {
    const h = s.done > 0 ? Math.max(10, Math.round((s.done / maxVal) * 100)) : 2;
    const tip = `${s.key} 周${s.weekday}：完成 ${s.lessons} 节课程，通过 ${s.quiz} 次闯关，运行代码 ${s.runs} 次`;
    return `<div class="bar-col ${s.isToday ? "is-today" : ""}" title="${esc(tip)}">
      <div class="bar-val">${s.done > 0 ? s.done : ""}</div>
      <div class="bar-wrap"><div class="bar" style="height:${h}%"></div></div>
      <div class="bar-label">${s.isToday ? "今天" : s.label}</div>
    </div>`;
  }).join("");
  const total14 = series.reduce((a, s) => a + s.done, 0);
  const active14 = series.filter((s) => s.done > 0 || s.runs > 0).length;

  // ---------- 对比 ----------
  const deltaHTML = (delta, unit = "项") => {
    if (delta > 0) return `<span class="delta up">${icon("arrowRight", 13)} 较上期 +${delta} ${unit}</span>`;
    if (delta < 0) return `<span class="delta down">${icon("arrowRight", 13)} 较上期 ${delta} ${unit}</span>`;
    return `<span class="delta flat">与上期持平</span>`;
  };

  // ---------- 等级轨道 ----------
  const levelTrack = LEVELS.map((lv) => {
    const active = lv.lv === level.lv;
    const passed = lv.lv < level.lv;
    return `<div class="lv-step ${active ? "active" : ""} ${passed ? "passed" : ""}" title="Lv.${lv.lv} ${lv.name}（进度 ≥ ${lv.min}%）">
      <span class="lv-dot">${passed ? icon("check", 12) : lv.lv}</span>
      <span class="lv-name">${esc(lv.name.replace("传奇 ", "").replace("Python ", ""))}</span>
    </div>`;
  }).join("");

  // ---------- 奖杯墙 ----------
  const trophyHTML = trophies.map((t) => {
    const earned = Store.hasTrophy(t.id);
    const when = earned ? fmtDay(Store.state.trophies[t.id]) : "";
    return `<div class="trophy-item ${earned ? "earned" : "locked"}" title="${esc(t.desc || "")}">
      <div class="trophy-visual">${trophySVG(t, earned, 70)}${earned ? "" : `<span class="trophy-lock">${icon("lock", 14)}</span>`}</div>
      <div class="trophy-name">${esc(t.name)}</div>
      <div class="trophy-sub">${earned ? `已获得 · ${when}` : esc(t.desc || "完成对应任务解锁")}</div>
    </div>`;
  }).join("");

  root.innerHTML = `
  <div class="page dash-page">
    <div class="dash-top">
      <section class="card profile-card">
        <div class="profile-cover">
          <div class="cover-glow g1"></div><div class="cover-glow g2"></div>
          <div class="cover-code">&gt;&gt;&gt; while not master: learn(); practice(); repeat()</div>
        </div>
        <div class="profile-body">
          <div class="avatar-wrap">
            <button class="avatar avatar-btn" id="btnPhoto" title="点击更换照片" aria-label="上传个人照片">
              ${avatarHTML(profile)}
              <span class="avatar-cam">${icon("camera", 15)}</span>
            </button>
          </div>
          <div class="profile-main" id="profileView">
            <div class="profile-name-row">
              <h1 class="profile-name">${esc(profile.name || "未命名学员")}</h1>
              <span class="level-badge" style="--lc:${level.color};--ls:${level.soft}">Lv.${level.lv} ${esc(level.name)}</span>
            </div>
            <p class="profile-motto">“${esc(profile.motto || "写下一句座右铭激励自己吧")}”</p>
            <p class="profile-intro">${esc(profile.intro || "还没有自我介绍，点击「编辑资料」写几句吧。")}</p>
            <div class="profile-meta">
              <span>${icon("calendar", 14)} ${esc(profile.joined || "今天")} 加入</span>
              <span>${icon("flame", 14)} 连续学习 ${streak} 天</span>
            </div>
            <div class="profile-actions">
              <button class="btn btn-soft btn-sm" id="btnEdit">${icon("edit", 15)} 编辑资料</button>
              <button class="btn btn-ghost btn-sm" id="btnPhoto2">${icon("camera", 15)} 更换照片</button>
            </div>
          </div>
          <form class="profile-edit hidden" id="profileEdit" autocomplete="off">
            <div class="field"><label>姓名 / 昵称</label><input name="name" maxlength="20" value="${esc(profile.name)}" placeholder="怎么称呼你" /></div>
            <div class="field"><label>座右铭</label><input name="motto" maxlength="60" value="${esc(profile.motto)}" placeholder="一句话激励自己" /></div>
            <div class="field"><label>自我介绍</label><textarea name="intro" rows="3" maxlength="300" placeholder="学习目标、当前进度、想对自己说的话…">${esc(profile.intro)}</textarea></div>
            <div class="edit-actions">
              <button type="submit" class="btn btn-primary btn-sm">${icon("check", 15)} 保存</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btnCancelEdit">取消</button>
              ${profile.photo ? `<button type="button" class="btn btn-ghost btn-sm danger" id="btnRemovePhoto">${icon("trash", 14)} 移除照片</button>` : ""}
            </div>
          </form>
          <input type="file" id="photoInput" accept="image/*" hidden />
        </div>
      </section>

      <section class="card progress-card">
        <div class="card-head">
          <div><span class="card-kicker">目标 · 传奇 Python 大师</span><h3>大师进度</h3></div>
          <span class="chip">${prog.doneTasks}/${prog.totalTasks} 任务</span>
        </div>
        <div class="ring-wrap">
          ${ringSVG(prog.percent, level.color)}
          <div class="ring-center">
            <strong>${prog.percent}<small>%</small></strong>
            <span>总进度</span>
          </div>
        </div>
        <div class="progress-nums">
          <div><b>${prog.doneLessons}</b><span>/ ${prog.totalLessons} 课程</span></div>
          <div><b>${prog.passedChapters}</b><span>/ ${prog.totalChapters} 闯关</span></div>
          <div><b>${earnedCount}</b><span>/ ${trophies.length} 奖杯</span></div>
        </div>
        <div class="level-track">${levelTrack}</div>
        <p class="next-hint">${level.next
          ? `当前 <b>Lv.${level.lv} ${esc(level.name)}</b> · 距 <b>Lv.${level.next.lv} ${esc(level.next.name)}</b> 还差 <b>${level.toNext}%</b>`
          : `已达最高等级 <b>Lv.7 传奇 Python 大师</b>，继续巩固与实战吧！`}</p>
      </section>
    </div>

    <section class="continue-card card">
      ${continueHTML}
    </section>

    <div class="stat-row">
      <div class="card stat-card">
        <div class="stat-icon blue">${icon("checkCircle", 22)}</div>
        <div class="stat-main"><span class="stat-label">今日完成任务</span><b class="stat-num">${cmp.today.done}</b></div>
        <div class="stat-sub">${cmp.today.done === cmp.yesterday.done ? "与昨日持平" : (cmp.today.done > cmp.yesterday.done ? `比昨日多 ${cmp.today.done - cmp.yesterday.done} 项` : `比昨日少 ${cmp.yesterday.done - cmp.today.done} 项`)}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-icon amber">${icon("terminal", 22)}</div>
        <div class="stat-main"><span class="stat-label">今日运行代码</span><b class="stat-num">${cmp.today.runs}</b></div>
        <div class="stat-sub">累计运行 ${Store.state.stats.runs || 0} 次</div>
      </div>
      <div class="card stat-card">
        <div class="stat-icon rose">${icon("flame", 22)}</div>
        <div class="stat-main"><span class="stat-label">连续学习</span><b class="stat-num">${streak}<small> 天</small></b></div>
        <div class="stat-sub">${streak >= 3 ? "坚持之杯已点亮 🔥" : "连续 3 天点亮坚持之杯"}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-icon green">${icon("trophy", 22)}</div>
        <div class="stat-main"><span class="stat-label">已获奖杯</span><b class="stat-num">${earnedCount}<small> / ${trophies.length}</small></b></div>
        <div class="stat-sub">最近 14 天活跃 ${active14} 天</div>
      </div>
    </div>

    <div class="dash-two">
      <section class="card chart-card">
        <div class="card-head">
          <div><span class="card-kicker">每日学习进展</span><h3>最近 14 天完成任务对比</h3></div>
          <div class="chart-legend"><span class="lg-dot"></span>完成课程 + 通过闯关（悬停查看明细）</div>
        </div>
        <div class="chart-area">
          <div class="chart-grid"><i></i><i></i><i></i><i></i></div>
          <div class="chart-bars">${barsHTML}</div>
        </div>
        <div class="chart-foot">近 14 天累计完成 <b>${total14}</b> 项任务 · 最高单日 <b>${Math.max(...series.map((s) => s.done))}</b> 项 · 活跃 <b>${active14}</b> 天</div>
      </section>

      <section class="card compare-card">
        <div class="card-head">
          <div><span class="card-kicker">进展对比</span><h3>今天 vs 昨天 · 本周 vs 上周</h3></div>
        </div>
        <div class="cmp-row">
          <div class="cmp-block">
            <span class="cmp-label">今日完成任务</span>
            <div class="cmp-nums"><b class="cmp-now">${cmp.today.done}</b><span class="cmp-vs">昨日 ${cmp.yesterday.done}</span></div>
            ${deltaHTML(cmp.delta)}
          </div>
          <div class="cmp-arrow">${icon("arrowRight", 22)}</div>
          <div class="cmp-block">
            <span class="cmp-label">本周累计（近 7 天）</span>
            <div class="cmp-nums"><b class="cmp-now">${cmp.thisWeek}</b><span class="cmp-vs">上周 ${cmp.lastWeek}</span></div>
            ${deltaHTML(cmp.weekDelta)}
          </div>
        </div>
        <div class="cmp-list">
          <div class="cmp-line"><span>${icon("book", 16)} 今日学习课程</span><b>${cmp.today.lessons} 节</b></div>
          <div class="cmp-line"><span>${icon("flag", 16)} 今日通过闯关</span><b>${cmp.today.quiz} 次</b></div>
          <div class="cmp-line"><span>${icon("terminal", 16)} 今日运行代码</span><b>${cmp.today.runs} 次</b></div>
          <div class="cmp-line"><span>${icon("clock", 16)} 昨日完成任务</span><b>${cmp.yesterday.done} 项</b></div>
        </div>
        <p class="cmp-tip">${icon("lightbulb", 15)} ${cmp.today.done > 0 ? "今天已经迈出一步，保持节奏！" : "今天还没有完成任务，去学一节课程或跑一段代码吧。"}</p>
      </section>
    </div>

    <section class="card trophy-card">
      <div class="card-head">
        <div><span class="card-kicker">荣誉陈列</span><h3>奖杯墙 <small>${earnedCount} / ${trophies.length}</small></h3></div>
        <span class="chip">8 座章节奖杯 + 3 座特别奖杯</span>
      </div>
      <div class="trophy-grid">${trophyHTML}</div>
    </section>

    <footer class="dash-foot">
      <span>课程正文摘自 <a href="https://docs.python.org/zh-cn/3/tutorial/" target="_blank" rel="noopener">Python 3 官方中文文档</a>（PSF 许可协议）；闯关题、案例与界面为本应用原创。数据保存在本机浏览器中。</span>
      <button class="link-btn danger" id="btnResetAll" title="清空学习进度、奖杯与个人资料">重置全部学习数据</button>
    </footer>
  </div>`;

  // ---------------- 事件绑定 ----------------
  const fileInput = root.querySelector("#photoInput");
  const openPicker = () => fileInput.click();
  root.querySelector("#btnPhoto").addEventListener("click", openPicker);
  root.querySelector("#btnPhoto2").addEventListener("click", openPicker);
  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast("请选择图片文件（JPG / PNG 等）", "error"); return; }
    if (file.size > 12 * 1024 * 1024) { toast("图片过大，请选择 12MB 以内的照片", "error"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 480;
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        const g = canvas.getContext("2d");
        g.fillStyle = "#ffffff"; g.fillRect(0, 0, size, size);
        g.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        let dataUrl;
        try { dataUrl = canvas.toDataURL("image/jpeg", 0.86); } catch (err) { toast("图片处理失败，请换一张试试", "error"); return; }
        Store.updateProfile({ photo: dataUrl });
        toast("照片已更新", "success");
        renderDashboard(root, ctx);
      };
      img.onerror = () => toast("图片解析失败，请换一张试试", "error");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  const editForm = root.querySelector("#profileEdit");
  root.querySelector("#btnEdit").addEventListener("click", () => {
    root.querySelector("#profileView").classList.add("hidden");
    editForm.classList.remove("hidden");
    editForm.querySelector("input[name=name]").focus();
  });
  root.querySelector("#btnCancelEdit").addEventListener("click", () => renderDashboard(root, ctx));
  editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(editForm);
    Store.updateProfile({
      name: String(fd.get("name") || "").trim() || "未命名学员",
      motto: String(fd.get("motto") || "").trim(),
      intro: String(fd.get("intro") || "").trim(),
    });
    toast("资料已保存", "success");
    renderDashboard(root, ctx);
  });
  const btnRemove = root.querySelector("#btnRemovePhoto");
  if (btnRemove) btnRemove.addEventListener("click", () => {
    Store.updateProfile({ photo: "" });
    toast("照片已移除", "success");
    renderDashboard(root, ctx);
  });
  const btnReset = root.querySelector("#btnResetAll");
  if (btnReset) btnReset.addEventListener("click", () => {
    if (!confirm("确定重置全部学习数据吗？\n\n将清空：课程完成记录、闯关成绩、已获奖杯、每日统计、个人照片与资料。\n此操作不可恢复。")) return;
    if (!confirm("再次确认：真的要清空全部数据，从零开始吗？")) return;
    Store.resetAll();
    toast("已重置，一切从零开始", "success");
    renderDashboard(root, ctx);
  });
}
