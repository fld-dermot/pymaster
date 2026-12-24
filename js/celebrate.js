// 通用：新奖杯提示 + 庆祝弹层
import { Store } from "./store.js";
import { trophySVG, toast, confetti, esc, icon } from "./ui.js";

export function toastTrophies(ids = []) {
  const defs = ids.map((id) => Store.trophyDef(id)).filter(Boolean);
  if (!defs.length) return;
  confetti(1800);
  defs.forEach((d, i) => {
    setTimeout(() => toast(`获得奖杯：${d.name}`, "trophy", 3600), i * 450);
  });
}

/**
 * 闯关通过 / 升级 的大庆祝弹层
 * trophy: 奖杯定义；levelUp: {from, to} 等级对象；actions: [{label, primary, icon, go, onClick}]
 */
export function showCelebration({ trophy, levelUp, title, subtitle, actions = [] }) {
  confetti(3200);
  const overlay = document.createElement("div");
  overlay.className = "celebrate-overlay";
  overlay.innerHTML = `<div class="celebrate-card" role="dialog" aria-modal="true">
    <button class="celebrate-close" aria-label="关闭">${icon("x", 20)}</button>
    ${trophy ? `<div class="celebrate-trophy">${trophySVG(trophy, true, 150)}</div>` : ""}
    <span class="celebrate-kicker">${esc(title || "闯关成功")}</span>
    <h2>${esc(subtitle || "")}</h2>
    ${trophy ? `<p class="celebrate-trophy-name">获得奖杯 · ${esc(trophy.name)}</p>` : ""}
    ${levelUp && levelUp.from && levelUp.to && levelUp.from.lv !== levelUp.to.lv
      ? `<div class="celebrate-levelup">${icon("sparkles", 16)} Lv.${levelUp.from.lv} ${esc(levelUp.from.name)} → <b>Lv.${levelUp.to.lv} ${esc(levelUp.to.name)}</b></div>` : ""}
    <div class="celebrate-actions"></div>
  </div>`;
  const actionsEl = overlay.querySelector(".celebrate-actions");
  actions.forEach((a) => {
    const b = document.createElement("button");
    b.className = `btn ${a.primary ? "btn-primary" : "btn-ghost"}`;
    b.innerHTML = `${a.icon ? icon(a.icon, 16) : ""} ${esc(a.label)}`;
    b.addEventListener("click", () => {
      overlay.remove();
      if (a.onClick) a.onClick();
      else if (a.go) location.hash = a.go;
    });
    actionsEl.appendChild(b);
  });
  const close = () => overlay.remove();
  overlay.querySelector(".celebrate-close").addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.body.appendChild(overlay);
}
