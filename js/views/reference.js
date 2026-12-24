// 语法查询库：基于官方语言参考 / 内置函数 / 标准库索引 + 速查表
import { loadReference } from "../data.js";
import { REF_CATS, REF_GROUP_NAMES } from "../defs.js";
import { icon, esc, highlightPython, toast, copyText } from "../ui.js";
import { setPendingCode } from "./playground.js";

const CAT_NAMES = { cheatsheet: "速查表", keyword: "关键字", builtin: "内置函数", syntax: "语言参考", module: "标准库模块" };
const CAT_PRIORITY = { cheatsheet: 0, keyword: 1, builtin: 2, syntax: 3, module: 4 };
const PAGE_SIZE = 30;
const HOT_TERMS = ["列表推导式", "f-string", "for", "open", "re.findall", "json", "try", "class", "lambda", "set"];
let cache = null; // { entries }

function tagOf(e) {
  if (e.cat === "syntax") return REF_GROUP_NAMES[e.group] || "语言参考";
  return CAT_NAMES[e.cat] || e.cat;
}

function searchEntries(entries, query, cat) {
  const q = (query || "").trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  const pool = entries.filter((e) => cat === "all" || e.cat === cat);
  if (!terms.length) {
    return pool.slice().sort((a, b) => CAT_PRIORITY[a.cat] - CAT_PRIORITY[b.cat]);
  }
  const scored = [];
  for (const e of pool) {
    const title = e.title.toLowerCase();
    const text = [e.desc, e.desc_en, e.tag, e.sig, e.example, e.syntax ? e.syntax.join(" ") : ""].filter(Boolean).join(" ").toLowerCase();
    let score = 0;
    let ok = true;
    for (const t of terms) {
      if (title === t) score += 140;
      else if (title.startsWith(t)) score += 90;
      else if (title.includes(t)) score += 65;
      else if (text.includes(t)) score += 16;
      else { ok = false; break; }
    }
    if (ok) {
      // 同分时短标题优先（更可能是用户想找的条目）
      scored.push({ e, score: score - Math.min(20, e.title.length * 0.2) });
    }
  }
  scored.sort((a, b) => b.score - a.score || CAT_PRIORITY[a.e.cat] - CAT_PRIORITY[b.e.cat]);
  return scored.map((s) => s.e);
}

export async function renderReference(root, ctx) {
  if (!cache) {
    root.innerHTML = `<div class="page ref-page"><div class="loading-card card"><span class="spinner"></span><div><b>正在加载语法查询库…</b><span>首次加载约 400KB 数据（之后走浏览器缓存）</span></div></div></div>`;
    try {
      const ref = await loadReference();
      cache = { entries: ref.entries, generated_at: ref.generated_at };
    } catch (e) {
      root.innerHTML = `<div class="page"><div class="empty-card card"><h2>语法查询库加载失败</h2><p>${esc(e.message || e)}</p></div></div>`;
      return;
    }
    if (ctx.isStale && ctx.isStale()) return;
  }
  const entries = cache.entries;
  const counts = {};
  entries.forEach((e) => { counts[e.cat] = (counts[e.cat] || 0) + 1; });
  const total = entries.length;

  root.innerHTML = `<div class="page ref-page">
    <header class="page-head ref-head">
      <div>
        <span class="eyebrow">Syntax Library · 语法查询库</span>
        <h1>Python 语法查询库</h1>
        <p class="page-desc">依据 <a href="https://docs.python.org/zh-cn/3/" target="_blank" rel="noopener">docs.python.org/zh-cn/3</a> 构建，共 <b>${total}</b> 条可检索条目：${counts.cheatsheet || 0} 条速查表、${counts.keyword || 0} 个关键字、${counts.builtin || 0} 个内置函数、${counts.syntax || 0} 条语言参考、${counts.module || 0} 个标准库模块。支持中文关键字、函数名、模块名联合搜索。</p>
      </div>
      <div class="ref-stats card">
        <div><b>${total}</b><span>条目总数</span></div>
        <div><b>${counts.syntax || 0}</b><span>语言参考</span></div>
        <div><b>${counts.builtin || 0}</b><span>内置函数</span></div>
        <div><b>${counts.module || 0}</b><span>标准库</span></div>
      </div>
    </header>

    <div class="ref-searchbar card">
      <div class="ref-input-wrap">
        ${icon("search", 20)}
        <input id="refSearch" type="search" placeholder="输入关键字搜索：如 列表推导式、f-string、for、open、re.findall、json…" autocomplete="off" spellcheck="false" />
        <button class="ref-clear hidden" id="refClear" aria-label="清空">${icon("x", 16)}</button>
      </div>
      <div class="ref-cats" id="refCats">
        ${REF_CATS.map((c) => `<button class="ref-chip ${c.id === "all" ? "active" : ""}" data-cat="${c.id}">${c.name}${c.id === "all" ? ` <i>${total}</i>` : ` <i>${counts[c.id] || 0}</i>`}</button>`).join("")}
      </div>
      <div class="ref-hot"><span>热门搜索</span>${HOT_TERMS.map((t) => `<button class="hot-term" data-term="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    </div>

    <div class="ref-meta" id="refMeta"></div>
    <div class="ref-list" id="refList"></div>
    <div class="ref-more" id="refMore"></div>
  </div>`;

  const input = root.querySelector("#refSearch");
  const clearBtn = root.querySelector("#refClear");
  const listEl = root.querySelector("#refList");
  const metaEl = root.querySelector("#refMeta");
  const moreEl = root.querySelector("#refMore");
  const catsEl = root.querySelector("#refCats");
  const view = { query: "", cat: "all", limit: PAGE_SIZE, results: [], open: new Set() };

  function renderList() {
    view.results = searchEntries(entries, view.query, view.cat);
    const shown = view.results.slice(0, view.limit);
    const q = view.query.trim();
    metaEl.innerHTML = q
      ? `搜索「<b>${esc(q)}</b>」在「${REF_CATS.find((c) => c.id === view.cat).name}」中找到 <b>${view.results.length}</b> 条结果`
      : `当前分类「${REF_CATS.find((c) => c.id === view.cat).name}」共 <b>${view.results.length}</b> 条 · 按类别精选排序`;
    clearBtn.classList.toggle("hidden", !q);
    moreEl.innerHTML = "";
    if (!shown.length) {
      listEl.innerHTML = `<div class="card empty-card ref-empty">
        <div class="empty-icon">${icon("search", 28)}</div>
        <h3>没有找到匹配的条目</h3>
        <p>试试更短的关键词，例如「推导式」「open」「json」「异常」，或切换到「全部」分类。</p>
        <div class="ref-hot center">${HOT_TERMS.map((t) => `<button class="hot-term" data-term="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      </div>`;
      return;
    }
    listEl.innerHTML = shown.map((e, i) => entryHTML(e, view.open.has(e.id))).join("");
    if (view.results.length > shown.length) {
      moreEl.innerHTML = `<button class="btn btn-soft" id="btnMore">加载更多（还有 ${view.results.length - shown.length} 条）${icon("chevronDown", 16)}</button>`;
      moreEl.querySelector("#btnMore").addEventListener("click", () => { view.limit += PAGE_SIZE; renderList(); });
    }
  }

  function entryHTML(e, open) {
    const tag = tagOf(e);
    const titleCls = e.cat === "keyword" || e.cat === "builtin" || e.cat === "module" ? "mono" : "";
    const sig = e.sig ? `<code class="ref-sig">${esc(e.sig)}</code>` : "";
    let body = "";
    if (open) {
      const syntax = (e.syntax || []).filter(Boolean);
      const hasExample = !!e.example;
      body = `<div class="ref-body">
        ${syntax.length ? `<div class="ref-block"><span class="ref-block-label">语法 / 说明</span>${syntax.map((s) => `<pre class="ref-pre"><code>${highlightPython(s)}</code></pre>`).join("")}</div>` : ""}
        ${hasExample ? `<div class="ref-block"><span class="ref-block-label">示例代码</span>
          <div class="code-card compact"><div class="code-card-bar"><span class="code-dots"><i></i><i></i><i></i></span><span>Python</span>
            <span class="code-actions"><button class="code-copy" data-copy-code="${esc(e.example)}">${icon("copy", 13)} 复制</button><button class="code-run" data-run-code="${esc(e.example)}" data-run-stdin="${esc(e.example_stdin || "")}">${icon("play", 12)} 在实验室运行</button></span></div>
            <pre class="code-block"><code>${highlightPython(e.example)}</code></pre></div></div>` : ""}
        <div class="ref-foot">
          <a class="ref-link" href="${esc(e.url)}" target="_blank" rel="noopener">${icon("external", 14)} 查看官方文档原文</a>
          ${e.desc_en ? `<span class="ref-en">${icon("info", 13)} 官方英文说明：${esc(e.desc_en)}</span>` : ""}
        </div>
      </div>`;
    }
    return `<article class="ref-item card ${open ? "open" : ""}" data-id="${esc(e.id)}">
      <div class="ref-item-main" data-toggle="${esc(e.id)}" role="button" tabindex="0" aria-expanded="${open}">
        <div class="ref-item-top">
          <div class="ref-title-wrap">
            <span class="ref-dot cat-${e.cat}"></span>
            <h3 class="ref-title ${titleCls}">${esc(e.title)}</h3>
            ${sig}
          </div>
          <div class="ref-tags">
            <span class="ref-tag cat-${e.cat}">${esc(tag)}</span>
            <span class="ref-arrow">${icon("chevronDown", 16)}</span>
          </div>
        </div>
        <p class="ref-desc ${open ? "" : "clamp2"}">${esc(e.desc || (e.tag ? e.tag + " —— 点击查看示例与官方文档" : ""))}</p>
      </div>
      ${body}
    </article>`;
  }

  // 事件委托
  listEl.addEventListener("click", async (ev) => {
    const runBtn = ev.target.closest("[data-run-code]");
    if (runBtn) {
      ev.stopPropagation();
      setPendingCode(runBtn.getAttribute("data-run-code"), runBtn.getAttribute("data-run-stdin") || "");
      location.hash = "#/playground";
      return;
    }
    const copyBtn = ev.target.closest(".ref-body [data-copy-code]");
    if (copyBtn) { ev.stopPropagation(); return; } // 交给全局复制逻辑
    const toggle = ev.target.closest("[data-toggle]");
    if (toggle) {
      const id = toggle.getAttribute("data-toggle");
      if (view.open.has(id)) view.open.delete(id); else view.open.add(id);
      // 局部更新该条目
      const item = toggle.closest(".ref-item");
      const e = view.results.find((x) => x.id === id);
      if (item && e) {
        const tmp = document.createElement("div");
        tmp.innerHTML = entryHTML(e, view.open.has(id));
        item.replaceWith(tmp.firstElementChild);
      }
    }
  });

  function applySearch() {
    view.query = input.value;
    view.limit = PAGE_SIZE;
    renderList();
  }
  let timer = null;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(applySearch, 140);
  });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape") { input.value = ""; applySearch(); } });
  clearBtn.addEventListener("click", () => { input.value = ""; applySearch(); input.focus(); });

  catsEl.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    view.cat = chip.dataset.cat;
    view.limit = PAGE_SIZE;
    catsEl.querySelectorAll(".ref-chip").forEach((c) => c.classList.toggle("active", c === chip));
    renderList();
  });

  root.querySelector(".ref-searchbar").addEventListener("click", (e) => {
    const term = e.target.closest("[data-term]");
    if (!term) return;
    input.value = term.dataset.term;
    applySearch();
    input.focus();
    input.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  listEl.addEventListener("click", (e) => {
    const term = e.target.closest("[data-term]");
    if (!term) return;
    input.value = term.dataset.term;
    applySearch();
  });

  renderList();
}
