// 应用入口：哈希路由、侧边导航、移动端抽屉、学习时长计时、全局交互
import { loadCore } from "./data.js";
import { Store } from "./store.js";
import { icon, esc, pyLogoSVG } from "./ui.js";
import { renderDashboard } from "./views/dashboard.js";
import { renderLearn, renderChapter } from "./views/learn.js";
import { renderLesson } from "./views/lesson.js";
import { renderCheckpoint } from "./views/checkpoint.js";
import { renderReference } from "./views/reference.js";
import { renderPlayground } from "./views/playground.js";
import { renderChallenges } from "./views/challenges.js";
import { renderStats } from "./views/stats.js";
import { renderProfile } from "./views/profile.js";
import { renderSettings } from "./views/settings.js";

const view = document.getElementById("view");
const sidebar = document.getElementById("sidebar");
const sbMask = document.getElementById("sbMask");
let routeSeq = 0;
let currentRoute = { name: "dashboard" };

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
  if (parts[0] === "challenges") return { name: "challenges" };
  if (parts[0] === "stats") return { name: "stats" };
  if (parts[0] === "profile") return { name: "profile" };
  if (parts[0] === "settings") return { name: "settings" };
  return { name: "dashboard" };
}

function navKey(route) {
  switch (route.name) {
    case "dashboard": return "home";
    case "learn": case "chapter": case "lesson": return "learn";
    case "playground": return "playground";
    case "reference": return "reference";
    case "challenges": case "checkpoint": return "challenges";
    case "stats": return "stats";
    case "profile": return "profile";
    case "settings": return "settings";
    default: return "home";
  }
}

function setActiveNav(key) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === key);
    if (a.dataset.nav === key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

function openDrawer() { sidebar.classList.add("open"); sbMask.classList.add("show"); document.body.classList.add("sb-lock"); }
function closeDrawer() { sidebar.classList.remove("open"); sbMask.classList.remove("show"); document.body.classList.remove("sb-lock"); }

function updateChrome() {
  try {
    const p = Store.state.profile;
    const mAv = document.getElementById("mAvatar");
    if (mAv) {
      mAv.innerHTML = p.photo ? `<img src="${p.photo}" alt="头像" />` : `<span>${esc((p.name || "易").trim().slice(0, 1))}</span>`;
    }
  } catch (e) { console.warn(e); }
}

function renderRoute() {
  const route = parseHash();
  currentRoute = route;
  const token = ++routeSeq;
  const ctx = { isStale: () => token !== routeSeq, navigate: (h) => { location.hash = h; } };
  setActiveNav(navKey(route));
  closeDrawer();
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
      case "challenges": renderChallenges(view, ctx); break;
      case "stats": renderStats(view, ctx); break;
      case "profile": renderProfile(view, ctx); break;
      case "settings": renderSettings(view, ctx); break;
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
  const map = {
    dashboard: "首页看板", learn: "学习中心", chapter: "章节", lesson: "课程学习", checkpoint: "闯关挑战",
    reference: "语法查询库", playground: "编程实验室", challenges: "闯关挑战", stats: "学习统计", profile: "个人中心", settings: "设置",
  };
  return `${map[route.name] || "学习"} · Python Master`;
}

// 学习时长：在课程 / 实验室 / 闯关页面且页面可见时，每 10 秒累计一次
const STUDY_ROUTES = new Set(["lesson", "playground", "checkpoint", "chapter"]);
function startStudyTimer() {
  setInterval(() => {
    if (document.hidden) return;
    if (!STUDY_ROUTES.has(currentRoute.name)) return;
    Store.addStudySeconds(10);
  }, 10000);
}

function bindGlobal() {
  // 品牌 logo 与静态导航图标
  const bl = document.getElementById("brandLogo"); if (bl) bl.innerHTML = pyLogoSVG(48);
  const sl = document.getElementById("sideLogo"); if (sl) sl.innerHTML = pyLogoSVG(34);
  const mbl = document.getElementById("mBrandLogo"); if (mbl) mbl.innerHTML = pyLogoSVG(26);
  document.querySelectorAll("[data-ic]").forEach((el) => { el.innerHTML = icon(el.dataset.ic, 18); });

  // 移动端抽屉
  document.getElementById("btnMenu").addEventListener("click", openDrawer);
  document.getElementById("tabMore").addEventListener("click", openDrawer);
  sbMask.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  sidebar.addEventListener("click", (e) => { if (e.target.closest("a[href]")) closeDrawer(); });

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
  startStudyTimer();
}

boot();
