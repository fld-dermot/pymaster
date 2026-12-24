// 个人中心：头像 / 姓名 / 座右铭 / 自我介绍 + 学习档案
import { Store } from "../store.js";
import { icon, esc, toast, pickAvatarFile, fmtStudyTotal, fmtStudyToday } from "../ui.js";

export function renderProfile(root, ctx) {
  const st = Store.state;
  const p = st.profile;
  const level = Store.getLevel();
  const prog = Store.getProgress();
  const streak = Store.getStreak();
  const trophySum = Store.getTrophySummary();
  const initial = (p.name || "易").trim().slice(0, 1) || "易";

  root.innerHTML = `<div class="page profile-page">
    <header class="page-head">
      <div>
        <span class="eyebrow">Profile · 个人中心</span>
        <h1>个人中心</h1>
        <p class="page-desc">在这里设置头像照片、姓名、座右铭与自我介绍；保存后首页看板的问候语与个人名片会同步更新。</p>
      </div>
    </header>

    <div class="profile-grid">
      <section class="card profile-edit-card">
        <div class="pe-avatar-wrap">
          <button class="pe-avatar" id="btnPhoto" title="点击更换照片" aria-label="上传个人照片">
            ${p.photo ? `<img src="${p.photo}" alt="个人照片" />` : `<span class="pe-initial">${esc(initial)}</span>`}
            <span class="pe-cam">${icon("camera", 15)}</span>
          </button>
          <div class="pe-avatar-actions">
            <button class="btn btn-primary btn-sm" id="btnPhoto2">${icon("camera", 15)} 更换照片</button>
            ${p.photo ? `<button class="btn btn-ghost btn-sm danger" id="btnRemovePhoto">${icon("trash", 14)} 移除照片</button>` : ""}
          </div>
          <p class="pe-tip">支持 JPG / PNG，上传后自动居中裁切为 480×480 并压缩保存到本机浏览器。</p>
        </div>

        <form class="pe-form" id="profileForm" autocomplete="off">
          <div class="field">
            <label>姓名 / 昵称</label>
            <input name="name" maxlength="20" value="${esc(p.name)}" placeholder="怎么称呼你" />
          </div>
          <div class="field">
            <label>座右铭</label>
            <input name="motto" maxlength="60" value="${esc(p.motto)}" placeholder="一句话激励自己" />
          </div>
          <div class="field">
            <label>自我介绍</label>
            <textarea name="intro" rows="4" maxlength="300" placeholder="学习目标、当前进度、想对自己说的话…">${esc(p.intro)}</textarea>
          </div>
          <div class="edit-actions">
            <button class="btn btn-primary" type="submit">${icon("check", 16)} 保存资料</button>
            <a class="btn btn-ghost" href="#/">${icon("home", 15)} 返回首页看板</a>
          </div>
        </form>
      </section>

      <aside class="profile-side">
        <section class="card profile-summary">
          <div class="card-head">
            <h3 class="card-title"><span class="ct-ic gold">${icon("award", 18)}</span>我的学习档案</h3>
            <span class="lv-chip-dark">LV.${level.lv} ${esc(level.name)}</span>
          </div>
          <div class="sum-list">
            <div class="sum-row"><span>${icon("calendar", 15)} 加入日期</span><b>${esc(p.joined || "今天")}</b></div>
            <div class="sum-row"><span>${icon("trendUp", 15)} 总进度</span><b>${prog.percent}%（${prog.doneTasks}/${prog.totalTasks} 项任务）</b></div>
            <div class="sum-row"><span>${icon("book", 15)} 已完成课程</span><b>${prog.doneLessons} / ${prog.totalLessons} 节</b></div>
            <div class="sum-row"><span>${icon("flag", 15)} 通过闯关</span><b>${prog.passedChapters} / ${prog.totalChapters} 章</b></div>
            <div class="sum-row"><span>${icon("clock", 15)} 累计学习时长</span><b>${fmtStudyTotal(Store.getTotalSeconds())}</b></div>
            <div class="sum-row"><span>${icon("clock", 15)} 今日学习时长</span><b>${fmtStudyToday(Store.getTodaySeconds())}</b></div>
            <div class="sum-row"><span>${icon("flame", 15)} 连续学习</span><b>${streak} 天</b></div>
            <div class="sum-row"><span>${icon("trophy", 15)} 获得奖杯</span><b>${trophySum.earned} / ${trophySum.total} 座</b></div>
          </div>
          <div class="grow-bar sum-bar"><i style="width:${prog.percent}%"></i></div>
          <p class="sum-hint">${level.next ? `距离下一级 ${esc(level.next.name)}（LV.${level.next.lv}）还差 ${level.toNext}% 的学习任务` : "已达最高等级，继续保持！"}</p>
        </section>
      </aside>
    </div>
  </div>`;

  const pick = () => pickAvatarFile((dataUrl) => {
    Store.updateProfile({ photo: dataUrl });
    toast("照片已更新", "success");
    renderProfile(root, ctx);
  });
  root.querySelector("#btnPhoto").addEventListener("click", pick);
  root.querySelector("#btnPhoto2").addEventListener("click", pick);
  const btnRemove = root.querySelector("#btnRemovePhoto");
  if (btnRemove) btnRemove.addEventListener("click", () => {
    Store.updateProfile({ photo: "" });
    toast("照片已移除", "success");
    renderProfile(root, ctx);
  });

  root.querySelector("#profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    Store.updateProfile({
      name: String(fd.get("name") || "").trim() || "易总",
      motto: String(fd.get("motto") || "").trim(),
      intro: String(fd.get("intro") || "").trim(),
    });
    toast("资料已保存，首页看板已同步更新", "success");
    renderProfile(root, ctx);
  });
}
