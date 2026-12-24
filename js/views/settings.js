// 设置：今日目标编辑、数据管理、关于与数据来源
import { Store } from "../store.js";
import { PYODIDE_VERSION } from "../defs.js";
import { icon, esc, toast } from "../ui.js";

export function renderSettings(root, ctx) {
  const goals = Store.getGoals();
  const totalSec = Store.getTotalSeconds();
  const runs = Store.state.stats.runs || 0;

  root.innerHTML = `<div class="page settings-page">
    <header class="page-head">
      <div>
        <span class="eyebrow">Settings · 设置</span>
        <h1>设置</h1>
        <p class="page-desc">管理今日学习目标、本机学习数据与查看应用信息。</p>
      </div>
    </header>

    <div class="set-grid">
      <section class="card set-card">
        <div class="card-head">
          <h3 class="card-title"><span class="ct-ic red">${icon("target", 18)}</span>今日学习目标</h3>
          <span class="chip">${goals.length} 条</span>
        </div>
        <p class="set-desc">前三条默认目标会随学习行为自动打勾（完成任意一节课程 / 运行一次代码 / 挑战一次闯关）；新增的条目为自定义目标，可在首页点击条目手动完成。</p>
        <div class="goal-edit-list" id="setGoalList">
          ${goals.map((g) => `<label class="goal-edit-row"><span class="ger-ic">${icon("target", 15)}</span><input type="text" maxlength="40" value="${esc(g.text)}" data-id="${esc(g.id)}" placeholder="写一个今天要完成的小目标" /><button type="button" class="ger-del" data-del="${esc(g.id)}" title="删除该目标" aria-label="删除该目标">${icon("trash", 14)}</button></label>`).join("")}
        </div>
        <div class="set-actions">
          <button class="btn btn-ghost btn-sm" id="setGoalAdd">${icon("plus", 15)} 添加目标</button>
          <button class="btn btn-primary btn-sm" id="setGoalSave">${icon("check", 15)} 保存目标</button>
        </div>
      </section>

      <section class="card set-card">
        <div class="card-head">
          <h3 class="card-title"><span class="ct-ic blue">${icon("box", 18)}</span>学习数据</h3>
        </div>
        <p class="set-desc">所有学习进度、奖杯、每日统计、照片与资料都保存在<b>本机浏览器（localStorage）</b>中，不会上传服务器；清除浏览器站点数据或更换设备后不会自动同步。</p>
        <div class="set-kv">
          <div><span>累计学习时长</span><b>${Math.round(totalSec / 60)} 分钟</b></div>
          <div><span>累计运行代码</span><b>${runs} 次</b></div>
          <div><span>学习记录条数</span><b>${(Store.state.activity || []).length} 条</b></div>
          <div><span>照片占用</span><b>${Store.state.profile.photo ? `${Math.round(Store.state.profile.photo.length / 1024)} KB` : "未上传"}</b></div>
        </div>
        <div class="set-danger">
          <button class="btn btn-ghost danger" id="btnResetAll">${icon("trash", 15)} 重置全部学习数据</button>
          <span>将清空课程完成记录、闯关成绩、奖杯、每日统计、学习目标、学习记录、照片与个人资料，<b>不可恢复</b>。</span>
        </div>
      </section>

      <section class="card set-card set-about">
        <div class="card-head">
          <h3 class="card-title"><span class="ct-ic gold">${icon("info", 18)}</span>关于 Python Master</h3>
          <span class="chip">v0.1</span>
        </div>
        <div class="set-kv">
          <div><span>应用名称</span><b>Python Master · Python 大师成长计划</b></div>
          <div><span>课程库</span><b>Python 3 官方中文教程 8 章 66 节（含 66 个可运行案例）</b></div>
          <div><span>闯关题库</span><b>8 个闯关点 · 40 道题（单选 + 编程题自动判分）</b></div>
          <div><span>语法查询库</span><b>725 条（速查表 / 关键字 / 内置函数 / 语言参考 / 标准库模块）</b></div>
          <div><span>内置解释器</span><b>Pyodide ${PYODIDE_VERSION}（WebAssembly 版 CPython 3.13，浏览器本地运行）</b></div>
          <div><span>数据来源</span><b><a href="https://docs.python.org/zh-cn/3/tutorial/" target="_blank" rel="noopener">docs.python.org/zh-cn/3</a>（PSF 许可协议）</b></div>
          <div><span>课程正文版权</span><b>Python Software Foundation 所有；案例、闯关题与界面为本应用原创</b></div>
        </div>
        <p class="set-foot">Python 是 Python Software Foundation 的注册商标。教程正文按 PSF 许可协议引用，版权归 PSF 所有。</p>
      </section>
    </div>
  </div>`;

  // 目标
  const list = root.querySelector("#setGoalList");
  const addRow = () => {
    if (list.querySelectorAll("input").length >= 8) { toast("最多设置 8 条目标", "info"); return; }
    const row = document.createElement("label");
    row.className = "goal-edit-row";
    row.innerHTML = `<span class="ger-ic">${icon("target", 15)}</span><input type="text" maxlength="40" value="" placeholder="写一个今天要完成的小目标" /><button type="button" class="ger-del" title="删除该目标" aria-label="删除该目标">${icon("trash", 14)}</button>`;
    list.appendChild(row);
    row.querySelector("input").focus();
  };
  root.querySelector("#setGoalAdd").addEventListener("click", addRow);
  list.addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (!del) return;
    e.preventDefault();
    const row = del.closest(".goal-edit-row");
    if (list.querySelectorAll(".goal-edit-row").length <= 1) { toast("至少保留一条学习目标", "info"); return; }
    row.remove();
  });
  root.querySelector("#setGoalSave").addEventListener("click", () => {
    const entries = [...list.querySelectorAll("input")].map((inp) => ({ id: inp.dataset.id || "", text: inp.value.trim() })).filter((x) => x.text);
    if (!entries.length) { toast("至少保留一条学习目标", "error"); return; }
    Store.setGoals(entries);
    toast("学习目标已保存", "success");
    renderSettings(root, ctx);
  });

  // 重置
  root.querySelector("#btnResetAll").addEventListener("click", () => {
    if (!confirm("确定重置全部学习数据吗？\n\n将清空：课程完成记录、闯关成绩、已获奖杯、每日统计、学习目标、学习记录、个人照片与资料。\n此操作不可恢复。")) return;
    if (!confirm("再次确认：真的要清空全部数据，从零开始吗？")) return;
    Store.resetAll();
    toast("已重置，一切从零开始", "success");
    location.hash = "#/";
    renderSettings(root, ctx);
  });
}
