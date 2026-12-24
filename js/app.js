// 应用入口：哈希路由、全局导航、顶栏状态
import { loadCore } from "./data.js";
import { Store } from "./store.js";
import { icon, esc } from "./ui.js";
import { renderDashboard } from "./views/dashboard.js";
import { renderLearn, renderChapter } from "./views/learn.js";
import { renderLesson } from "./views/lesson.js";
import { renderCheckpoint } from "./views/checkpoint.js";
import { renderReference } from "./views/reference.js";
import { renderPlayground } from "./views/playground.js";

const view = document.getElementById("view");
let routeSeq = 0;

function parseHash() {
  const raw = location.hash.replace(/^#/, "");
  if (!raw || raw === "/") return { name: "dashboard" };
  const parts = raw.split("/").filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
  if (parts[0] === "learn") {
    if (parts.length === 1) return { name: "learn" };
    if (parts.length === 2) return { name: "chapter", cid: parts[1] };
    return { name: "lesson", cid: parts[1], anchor: parts[2] };
  }
  if (parts[0] === "checkpoint" && parts[1]) return { name: "checkpoint", cid: parts[1] };
  if (parts[0] === "reference") return { name: "reference" };
  if (parts[0] === "playground") return { name: "playground" };
  return { name: "dashboard" };
}

function navGroup(route) {
  if (route.name === "dashboard") return "home";
  if (route.name === "reference") return "reference";
  if (route.name === "playground") return "playground";
  return "learn";
}

function setActiveNav(group) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === group);
    if (a.dataset.nav === group) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

function updateChrome() {
  try {
    const lv = Store.getLevel();
    const chip = document.getElementById("lvChip");
    if (chip) {
      chip.innerHTML = `<i class="lv-dot" style="background:${lv.color}"></i>Lv.${lv.lv} ${esc(lv.name)}`;
      chip.style.setProperty("--lc", lv.color);
      chip.style.setProperty("--ls", lv.soft);
      chip.title = `当前等级：Lv.${lv.lv} ${lv.name} · 总进度 ${lv.percent}%`;
    }
    const av = document.getElementById("topAvatar");
    const p = Store.state.profile;
    if (av) {
      av.innerHTML = p.photo ? `<img src="${p.photo}" alt="头像" />` : `<span>${esc((p.name || "易").trim().slice(0, 1))}</span>`;
    }
  } catch (e) { console.warn(e); }
}

function renderRoute() {
  const route = parseHash();
  const token = ++routeSeq;
  const ctx = { isStale: () => token !== routeSeq, navigate: (h) => { location.hash = h; } };
  setActiveNav(navGroup(route));
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  try {
    switch (route.name) {
      case "dashboard": renderDashboard(view, ctx); break;
      case "learn": renderLearn(view, ctx); break;
      case "chapter": renderChapter(view, ctx, route.cid); break;
      case "lesson": renderLesson(view, ctx, route.cid, route.anchor); break;
      case "checkpoint": renderCheckpoint(view, ctx, route.cid); break;
      case "reference": renderReference(view, ctx); break;
      case "playground": renderPlayground(view, ctx); break;
      default: renderDashboard(view, ctx);
    }
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="page"><div class="card empty-card"><div class="empty-icon">${icon("info", 30)}</div>
      <h2>页面渲染出错</h2><p>${esc(err.message || String(err))}</p>
      <a class="btn btn-primary" href="#/">${icon("home", 16)} 返回首页</a></div></div>`;
  }
  document.title = routeTitle(route);
}

function routeTitle(route) {
  const map = { dashboard: "首页看板", learn: "学习路径", chapter: "章节", lesson: "课程学习", checkpoint: "闯关测试", reference: "语法查询库", playground: "代码演练场" };
  return `${map[route.name] || "学习"} · PyMaster Python 大师之路`;
}

function bindGlobal() {
  // 填充静态导航图标
  document.querySelectorAll("[data-ic]").forEach((el) => { el.innerHTML = icon(el.dataset.ic, 18); });

  // data-go 全局导航（按钮 / 卡片）
  document.addEventListener("click", (e) => {
    const goEl = e.target.closest("[data-go]");
    if (goEl && !e.target.closest("a[href]")) {
      e.preventDefault();
      location.hash = goEl.dataset.go;
    }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[role=button][data-go]")) {
      e.preventDefault();
      location.hash = e.target.dataset.go;
    }
  });
}

async function boot() {
  bindGlobal();
  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("pm:state", updateChrome);
  view.innerHTML = `<div class="page"><div class="loading-card card"><span class="spinner"></span><div><b>正在装载课程库…</b><span>66 节官方教程 · 8 次闯关 · 语法查询库</span></div></div></div>`;
  try {
    await loadCore();
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="page"><div class="card empty-card">
      <div class="empty-icon">${icon("info", 30)}</div>
      <h2>课程数据加载失败</h2>
      <p>${esc(err.message || String(err))}</p>
      <p class="muted">请通过本地 HTTP 服务访问（例如在项目目录执行 <code>python3 -m http.server 8000</code>），不要直接双击打开 HTML 文件。</p>
      <button class="btn btn-primary" onclick="location.reload()">${icon("rotate", 16)} 重新加载</button>
    </div></div>`;
    return;
  }
  updateChrome();
  if (!location.hash) location.hash = "#/";
  renderRoute();
}

boot();
