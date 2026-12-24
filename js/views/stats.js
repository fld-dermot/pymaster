// 学习统计：总览、14 天趋势、对比、全部奖杯、完整学习记录
import { Store } from "../store.js";
import { icon, trophySVG, esc, fmtDateTime, fmtStudyTotal, fmtStudyToday } from "../ui.js";

export function renderStats(root, ctx) {
  const prog = Store.getProgress();
  const level = Store.getLevel();
  const streak = Store.getStreak();
  const cmp = Store.getDailyCompare();
  const series = Store.getDailySeries(14);
  const trophySum = Store.getTrophySummary();
  const todayActive = Store.isTodayActive();

  // 14 天柱状图
  const maxVal = Math.max(1, ...series.map((s) => s.done));
  const barsHTML = series.map((s) => {
    const h = s.done > 0 ? Math.max(10, Math.round((s.done / maxVal) * 100)) : 2;
    const tip = `${s.key} 周${s.weekday}：完成 ${s.lessons} 节课程，通过 ${s.quiz} 次闯关，运行代码 ${s.runs} 次，学习 ${Math.round(s.seconds / 60)} 分钟`;
    return `<div class="bar-col ${s.isToday ? "is-today" : ""}" title="${esc(tip)}">
      <div class="bar-val">${s.done > 0 ? s.done : ""}</div>
      <div class="bar-wrap"><div class="bar" style="height:${h}%"></div></div>
      <div class="bar-label">${s.isToday ? "今天" : s.label}</div>
    </div>`;
  }).join("");
  const total14 = series.reduce((a, s) => a + s.done, 0);
  const active14 = series.filter((s) => s.done > 0 || s.runs > 0 || s.seconds > 0).length;

  const deltaHTML = (delta, unit = "项") => {
    if (delta > 0) return `<span class="delta up">↑ 较上期 +${delta} ${unit}</span>`;
    if (delta < 0) return `<span class="delta down">↓ 较上期 ${delta} ${unit}</span>`;
    return `<span class="delta flat">与上期持平</span>`;
  };

  const trophyItem = (t) => {
    const on = !!t.earned;
    return `<div class="trophy-item ${on ? "earned" : "locked"}" title="${esc(t.desc || "")}">
      <div class="trophy-visual">${trophySVG(t, on, 66)}${on ? "" : `<span class="trophy-lock">${icon("lock", 12)}</span>`}</div>
      <div class="trophy-name">${esc(t.name)}</div>
      <div class="trophy-sub">${on ? (t.kind === "rank" ? "段位已达成" : "已获得") : esc(t.desc || "完成对应任务解锁")}</div>
    </div>`;
  };

  const activity = Store.state.activity || [];
  const activityHTML = activity.length
    ? activity.map((a) => `<a class="recent-row" href="${esc(a.link || "#/stats")}">
        <span class="recent-ic k-${esc(a.kind)}">${icon(a.kind === "quiz" ? "flag" : a.kind === "run" ? "code" : "check", 13)}</span>
        <span class="recent-time">${fmtDateTime(a.t)}</span>
        <span class="recent-text">${esc(a.text)}</span>
        <span class="recent-arrow">${icon("chevronRight", 15)}</span>
      </a>`).join("")
    : `<div class="recent-empty">${icon("sparkles", 22)}<p>还没有学习记录，去完成第一节课或运行一段代码吧。</p></div>`;

  root.innerHTML = `<div class="page stats-page">
    <header class="page-head">
      <div>
        <span class="eyebrow">Statistics · 学习统计</span>
        <h1>学习统计</h1>
        <p class="page-desc">累计学习时长、每日完成任务数与奖杯进度都在这里汇总；学习数据保存在本机浏览器中。</p>
      </div>
    </header>

    <div class="stat-row">
      <div class="card stat-card">
        <span class="stat-ic blue">${icon("calendar", 24)}</span>
        <div class="stat-body"><b class="stat-num">${streak}<small> 天</small></b><span class="stat-label">连续学习天数 <em class="stat-delta ${todayActive ? "up" : "flat"}">${todayActive ? "↑+1" : "↑+0"}</em></span></div>
      </div>
      <div class="card stat-card">
        <span class="stat-ic sky">${icon("clock", 24)}</span>
        <div class="stat-body"><b class="stat-num">${fmtStudyTotal(Store.getTotalSeconds())}</b><span class="stat-label">累计学习时长 <em class="stat-delta up">今日 ${fmtStudyToday(Store.getTodaySeconds())}</em></span></div>
      </div>
      <div class="card stat-card">
        <span class="stat-ic green">${icon("check", 24)}</span>
        <div class="stat-body"><b class="stat-num">${prog.doneLessons}<small> 个</small></b><span class="stat-label">已完成课程 <em class="stat-delta flat">共 ${prog.totalLessons} 节</em></span></div>
      </div>
      <div class="card stat-card">
        <span class="stat-ic gold">${icon("trophy", 24)}</span>
        <div class="stat-body"><b class="stat-num">${trophySum.earned}<small> 个</small></b><span class="stat-label">获得奖杯 <em class="stat-delta flat">共 ${trophySum.total} 座</em></span></div>
      </div>
    </div>

    <div class="dash-two stats-two">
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
          <div class="cmp-line"><span>${icon("clock", 16)} 今日学习时长</span><b>${fmtStudyToday(cmp.today.seconds)}</b></div>
        </div>
      </section>
    </div>

    <section class="card trophy-card">
      <div class="card-head">
        <div><span class="card-kicker">荣誉陈列</span><h3>全部奖杯 <small>已获得 ${trophySum.earned} / ${trophySum.total}</small></h3></div>
        <span class="chip">当前等级 Lv.${level.lv} ${esc(level.name)} · 总进度 ${prog.percent}%</span>
      </div>
      <h4 class="trophy-group-title">段位奖杯 <small>${trophySum.ranks.filter((t) => t.earned).length} / ${trophySum.ranks.length}</small></h4>
      <div class="trophy-grid">${trophySum.ranks.map(trophyItem).join("")}</div>
      <h4 class="trophy-group-title">章节奖杯 <small>${trophySum.chapters.filter((t) => t.earned).length} / ${trophySum.chapters.length}</small></h4>
      <div class="trophy-grid">${trophySum.chapters.map(trophyItem).join("")}</div>
      <h4 class="trophy-group-title">特别奖杯 <small>${trophySum.specials.filter((t) => t.earned).length} / ${trophySum.specials.length}</small></h4>
      <div class="trophy-grid">${trophySum.specials.map(trophyItem).join("")}</div>
    </section>

    <section class="card recent-card stats-recent">
      <div class="card-head">
        <h3 class="card-title"><span class="ct-ic blue">${icon("fileText", 18)}</span>全部学习记录</h3>
        <span class="chip">最近 ${activity.length} 条</span>
      </div>
      <div class="recent-list">${activityHTML}</div>
    </section>
  </div>`;
}
