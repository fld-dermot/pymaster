// 学习状态：localStorage 持久化、进度 / 等级 / 奖杯 / 每日统计 / 今日目标 / 学习时长 / 最近记录
import { Data } from "./data.js";
import { LEVELS, SPECIAL_TROPHIES, RANK_TROPHIES } from "./defs.js";

const KEY = "pymaster_state_v1";

export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function cleanTitle(t) {
  return String(t || "").replace(/^\d+(\.\d+)*\.\s*/, "").trim();
}

function defaultState() {
  return {
    profile: {
      name: "易总",
      motto: "每天进步一点点，终将成为自己的大师。",
      intro: "热爱编程，探索无限可能！",
      photo: "",
      joined: dateKey(),
    },
    lessons: {},      // lessonId -> { done: true, ts }
    checkpoints: {},  // chapterId -> { passed, score, best, attempts, ts, passedAt }
    daily: {},        // 'YYYY-MM-DD' -> { lessons, quiz, quizTry, runs, seconds }
    stats: { runs: 0 },
    trophies: {},     // trophyId -> ts
    totalSeconds: 0,  // 累计学习时长（秒）
    goals: null,      // { date, items: [{ id, text, kind, done? }] }
    activity: [],     // [{ t, kind, text, link, ref }] 最近学习记录（新→旧）
  };
}

function normalize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const s = { ...base, ...raw };
  s.profile = { ...base.profile, ...(raw.profile || {}) };
  s.lessons = raw.lessons || {};
  s.checkpoints = raw.checkpoints || {};
  s.daily = raw.daily || {};
  for (const k of Object.keys(s.daily)) {
    const d = s.daily[k] || {};
    s.daily[k] = { lessons: d.lessons || 0, quiz: d.quiz || 0, quizTry: d.quizTry || 0, runs: d.runs || 0, seconds: d.seconds || 0 };
  }
  s.stats = { runs: 0, ...(raw.stats || {}) };
  s.trophies = raw.trophies || {};
  s.totalSeconds = Number(raw.totalSeconds) || 0;
  s.goals = raw.goals && Array.isArray(raw.goals.items) ? raw.goals : null;
  s.activity = Array.isArray(raw.activity) ? raw.activity : [];
  return s;
}

let state = defaultState();
try {
  state = normalize(JSON.parse(localStorage.getItem(KEY) || "null"));
} catch (e) {
  state = defaultState();
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("保存本地状态失败（可能是存储空间已满）", e);
  }
  try { window.dispatchEvent(new CustomEvent("pm:state")); } catch (e) { /* ignore */ }
}

function dayEntry(key = dateKey()) {
  if (!state.daily[key]) state.daily[key] = { lessons: 0, quiz: 0, quizTry: 0, runs: 0, seconds: 0 };
  const d = state.daily[key];
  d.lessons = d.lessons || 0; d.quiz = d.quiz || 0; d.quizTry = d.quizTry || 0; d.runs = d.runs || 0; d.seconds = d.seconds || 0;
  return d;
}

function bumpDaily(field, n = 1) {
  const d = dayEntry();
  d[field] = Math.max(0, (d[field] || 0) + n);
}

export function parseDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function shiftDate(d, delta) {
  const nd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  nd.setDate(nd.getDate() + delta);
  return nd;
}

export const TROPHY_DEFS = () => {
  const list = [];
  for (const ch of Data.chapters) {
    list.push({ ...ch.trophy, color: ch.accent, order: ch.order, chapterId: ch.id, kind: "chapter", icon: String(ch.order).padStart(2, "0") });
  }
  for (const sp of SPECIAL_TROPHIES) list.push({ ...sp, kind: "special" });
  return list;
};

export const Store = {
  get state() { return state; },
  save,

  // ---------- 课程 ----------
  isLessonDone(id) { return !!(state.lessons[id] && state.lessons[id].done); },

  setLessonDone(id, done) {
    const lesson = Data.lessonMap.get(id);
    if (!lesson) return { changed: false, newTrophies: [] };
    const was = this.isLessonDone(id);
    if (was === done) return { changed: false, newTrophies: [] };
    if (done) {
      state.lessons[id] = { done: true, ts: Date.now() };
      bumpDaily("lessons", 1);
      this.logActivity("lesson", `完成：${cleanTitle(lesson.title)}`, `#/learn/${lesson.chapterId}/${lesson.anchor}`, id);
    } else {
      delete state.lessons[id];
      bumpDaily("lessons", -1);
      state.activity = state.activity.filter((a) => a.ref !== id || a.kind !== "lesson");
    }
    const newTrophies = this.checkSpecialTrophies();
    save();
    return { changed: true, newTrophies };
  },

  // ---------- 章节 ----------
  chapterStats(cid) {
    const ch = Data.chapterMap.get(cid);
    if (!ch) return { done: 0, total: 0, allDone: false, passed: false };
    const done = ch.lessons.filter((l) => this.isLessonDone(l.id)).length;
    const passed = !!(state.checkpoints[cid] && state.checkpoints[cid].passed);
    return { done, total: ch.lessons.length, allDone: done === ch.lessons.length, passed };
  },

  isChapterUnlocked(cid) {
    const ch = Data.chapterMap.get(cid);
    if (!ch) return false;
    if (ch.order === 1) return true;
    const prev = Data.chapters.find((c) => c.order === ch.order - 1);
    return !!(prev && state.checkpoints[prev.id] && state.checkpoints[prev.id].passed);
  },

  firstIncompleteLesson(cid) {
    const ch = Data.chapterMap.get(cid);
    return ch ? ch.lessons.find((l) => !this.isLessonDone(l.id)) || null : null;
  },

  // 下一个推荐任务
  getNextTask() {
    for (const ch of Data.chapters) {
      if (!this.isChapterUnlocked(ch.id)) break;
      const st = this.chapterStats(ch.id);
      if (st.passed) continue;
      if (!st.allDone) {
        const l = this.firstIncompleteLesson(ch.id);
        return { type: "lesson", chapter: ch, lesson: l };
      }
      return { type: "checkpoint", chapter: ch };
    }
    return null;
  },

  // 下一个待挑战的闯关（用于「开始闯关」按钮）
  getNextCheckpoint() {
    for (const ch of Data.chapters) {
      if (!this.isChapterUnlocked(ch.id)) continue;
      if (!(state.checkpoints[ch.id] && state.checkpoints[ch.id].passed)) return ch;
    }
    return null;
  },

  // ---------- 闯关 ----------
  submitCheckpoint(cid, score, passed) {
    const ch = Data.chapterMap.get(cid);
    const prev = state.checkpoints[cid] || {};
    const wasPassed = !!prev.passed;
    const percentBefore = this.getProgress().percent;
    const entry = {
      passed: wasPassed || !!passed,
      score,
      best: Math.max(prev.best || 0, score),
      attempts: (prev.attempts || 0) + 1,
      ts: Date.now(),
    };
    if (passed) {
      entry.passedAt = prev.passedAt || Date.now();
      if (!wasPassed) bumpDaily("quiz", 1);
    } else {
      bumpDaily("quizTry", 1);
    }
    state.checkpoints[cid] = entry;
    if (ch) {
      const total = ch.quiz_count || 5;
      const pct = Math.min(100, Math.round((score / total) * 100));
      this.logActivity("quiz", `挑战：${ch.title}闯关（得分 ${pct} 分）`, `#/checkpoint/${cid}`, cid);
    }
    const newTrophies = [];
    if (passed && ch && !state.trophies[ch.trophy.id]) {
      state.trophies[ch.trophy.id] = Date.now();
      newTrophies.push(ch.trophy.id);
    }
    const more = this.checkSpecialTrophies();
    newTrophies.push(...more);
    save();
    const percentAfter = this.getProgress().percent;
    return {
      newTrophies,
      levelBefore: this.levelFor(percentBefore),
      levelAfter: this.levelFor(percentAfter),
    };
  },

  // ---------- 代码运行统计 ----------
  recordRun(source = "") {
    state.stats.runs = (state.stats.runs || 0) + 1;
    const d = dayEntry();
    d.runs += 1;
    d.runs = Math.max(0, d.runs);
    if (d.runs === 1) {
      const text = source === "lesson" ? "练习：运行课程案例代码" : source === "reference" ? "练习：在演练场验证语法示例" : "练习：在编程实验室运行代码";
      this.logActivity("run", text, "#/playground", "run");
    }
    const newTrophies = this.checkSpecialTrophies();
    save();
    return { runs: state.stats.runs, newTrophies };
  },

  // ---------- 学习时长 ----------
  addStudySeconds(sec = 10) {
    if (!(sec > 0)) return;
    state.totalSeconds = (state.totalSeconds || 0) + sec;
    dayEntry().seconds += sec;
    save();
  },

  getTotalSeconds() { return state.totalSeconds || 0; },
  getTodaySeconds() { return (state.daily[dateKey()] && state.daily[dateKey()].seconds) || 0 },
  getTodayRuns() { return (state.daily[dateKey()] && state.daily[dateKey()].runs) || 0 },
  getTodayDone() {
    const d = state.daily[dateKey()] || {};
    return (d.lessons || 0) + (d.quiz || 0);
  },

  // ---------- 今日学习目标 ----------
  defaultGoals() {
    const next = this.getNextTask();
    const ch = next ? next.chapter : Data.chapters[Data.chapters.length - 1];
    return [
      { id: "g1", kind: "lesson", text: `完成第${ch.order}章：${ch.title}的学习` },
      { id: "g2", kind: "run", text: "完成一次代码练习" },
      { id: "g3", kind: "quiz", text: `挑战闯关：${ch.title}` },
    ];
  },

  getGoals() {
    const today = dateKey();
    if (!state.goals || state.goals.date !== today) {
      state.goals = { date: today, items: this.defaultGoals() };
      save();
    }
    return state.goals.items;
  },

  isGoalDone(item) {
    const d = state.daily[dateKey()] || {};
    switch (item.kind) {
      case "lesson": return (d.lessons || 0) > 0;
      case "run": return (d.runs || 0) > 0;
      case "quiz": return (d.quiz || 0) + (d.quizTry || 0) > 0;
      default: return !!item.done;
    }
  },

  // entries: [{ id?, text }]；已有 id 的更新文本，没有 id 的作为自定义目标新增
  setGoals(entries = []) {
    this.getGoals();
    const old = state.goals.items || [];
    const next = [];
    entries.forEach((e, i) => {
      const text = String((e && e.text) || "").trim().slice(0, 60);
      if (!text) return;
      const prev = e.id ? old.find((g) => g.id === e.id) : null;
      if (prev) {
        if (next.every((n) => n.id !== prev.id)) next.push({ ...prev, text });
      } else {
        next.push({ id: `g_${Date.now()}_${i}`, kind: "custom", text, done: false });
      }
    });
    state.goals.items = next.slice(0, 8);
    save();
    return state.goals.items;
  },

  toggleCustomGoal(id) {
    const it = (state.goals && state.goals.items || []).find((g) => g.id === id);
    if (!it || it.kind !== "custom") return false;
    it.done = !it.done;
    save();
    return true;
  },

  goalItem(id) {
    return ((state.goals && state.goals.items) || []).find((g) => g.id === id) || null;
  },

  // ---------- 最近学习记录 ----------
  logActivity(kind, text, link = "", ref = "") {
    state.activity.unshift({ t: Date.now(), kind, text, link, ref });
    if (state.activity.length > 40) state.activity.length = 40;
  },

  getRecentActivity(n = 3) {
    return state.activity.slice(0, n);
  },

  // ---------- 资料 ----------
  updateProfile(patch) {
    Object.assign(state.profile, patch);
    save();
  },

  // ---------- 进度 / 等级 ----------
  getProgress() {
    const chapters = Data.chapters || [];
    let totalLessons = 0, doneLessons = 0, passedChapters = 0;
    for (const ch of chapters) {
      totalLessons += ch.lessons.length;
      doneLessons += ch.lessons.filter((l) => this.isLessonDone(l.id)).length;
      if (state.checkpoints[ch.id] && state.checkpoints[ch.id].passed) passedChapters += 1;
    }
    const totalTasks = totalLessons + chapters.length;
    const doneTasks = doneLessons + passedChapters;
    const percent = totalTasks ? Math.floor((doneTasks / totalTasks) * 100) : 0;
    return {
      totalLessons, doneLessons, totalChapters: chapters.length, passedChapters,
      totalTasks, doneTasks, percent, remaining: totalTasks - doneTasks,
    };
  },

  levelFor(percent) {
    let cur = LEVELS[0];
    for (const lv of LEVELS) if (percent >= lv.min) cur = lv;
    return cur;
  },

  getLevel() {
    const percent = this.getProgress().percent;
    const cur = this.levelFor(percent);
    const idx = LEVELS.findIndex((l) => l.lv === cur.lv);
    const next = LEVELS[idx + 1] || null;
    return { ...cur, percent, next, toNext: next ? Math.max(0, next.min - percent) : 0 };
  },

  // ---------- 连续学习 / 每日 ----------
  getStreak() {
    const active = (key) => {
      const d = state.daily[key];
      return !!d && ((d.lessons || 0) + (d.quiz || 0) + (d.quizTry || 0) + (d.runs || 0) > 0 || (d.seconds || 0) >= 60);
    };
    let cursor = new Date();
    if (!active(dateKey(cursor))) cursor = shiftDate(cursor, -1);
    let streak = 0;
    while (active(dateKey(cursor))) {
      streak += 1;
      cursor = shiftDate(cursor, -1);
    }
    return streak;
  },

  isTodayActive() {
    const d = state.daily[dateKey()];
    return !!d && ((d.lessons || 0) + (d.quiz || 0) + (d.quizTry || 0) + (d.runs || 0) > 0 || (d.seconds || 0) >= 60);
  },

  getDailySeries(days = 14) {
    const out = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = shiftDate(today, -i);
      const key = dateKey(d);
      const e = state.daily[key] || { lessons: 0, quiz: 0, quizTry: 0, runs: 0, seconds: 0 };
      out.push({
        key, date: d, label: `${d.getMonth() + 1}/${d.getDate()}`,
        weekday: "日一二三四五六"[d.getDay()],
        isToday: i === 0, done: (e.lessons || 0) + (e.quiz || 0),
        lessons: e.lessons || 0, quiz: e.quiz || 0, quizTry: e.quizTry || 0, runs: e.runs || 0,
        seconds: e.seconds || 0,
        activity: (e.lessons || 0) + (e.quiz || 0) + (e.runs || 0),
      });
    }
    return out;
  },

  getDailyCompare() {
    const today = new Date();
    const sum = (offset) => {
      const d = state.daily[dateKey(shiftDate(today, offset))] || {};
      return { done: (d.lessons || 0) + (d.quiz || 0), lessons: d.lessons || 0, quiz: d.quiz || 0, runs: d.runs || 0, seconds: d.seconds || 0 };
    };
    const t = sum(0), y = sum(-1);
    let thisWeek = 0, lastWeek = 0;
    for (let i = 0; i < 7; i++) thisWeek += sum(-i).done;
    for (let i = 7; i < 14; i++) lastWeek += sum(-i).done;
    return { today: t, yesterday: y, delta: t.done - y.done, thisWeek, lastWeek, weekDelta: thisWeek - lastWeek };
  },

  // ---------- 奖杯 ----------
  hasTrophy(id) { return !!state.trophies[id]; },

  awardTrophy(id) {
    if (state.trophies[id]) return false;
    state.trophies[id] = Date.now();
    return true;
  },

  checkSpecialTrophies() {
    const newly = [];
    if (this.getStreak() >= 3 && this.awardTrophy("t_streak")) newly.push("t_streak");
    if ((state.stats.runs || 0) >= 50 && this.awardTrophy("t_runner")) newly.push("t_runner");
    const p = this.getProgress();
    if (p.totalTasks > 0 && p.doneTasks >= p.totalTasks && this.awardTrophy("t_master")) newly.push("t_master");
    return newly;
  },

  trophyDef(id) {
    const rank = RANK_TROPHIES.find((t) => t.id === id);
    if (rank) return { ...rank, kind: "rank" };
    return TROPHY_DEFS().find((t) => t.id === id) || null;
  },

  // 段位奖杯是否已达成
  rankEarned(t) {
    return this.getLevel().lv >= (t.minLv || 1);
  },

  // 奖杯总览：段位 5 + 章节 8 + 特别 3
  getTrophySummary() {
    const lv = this.getLevel().lv;
    const ranks = RANK_TROPHIES.map((t) => ({ ...t, kind: "rank", earned: lv >= t.minLv }));
    const chapters = Data.chapters.map((ch) => ({
      ...ch.trophy, color: ch.accent, icon: String(ch.order).padStart(2, "0"), kind: "chapter", chapterId: ch.id,
      earned: !!state.trophies[ch.trophy.id],
    }));
    const specials = SPECIAL_TROPHIES.map((t) => ({ ...t, kind: "special", earned: !!state.trophies[t.id] }));
    const earned = ranks.filter((t) => t.earned).length + chapters.filter((t) => t.earned).length + specials.filter((t) => t.earned).length;
    const total = ranks.length + chapters.length + specials.length;
    return { ranks, chapters, specials, earned, total };
  },

  resetAll() {
    state = defaultState();
    save();
  },
};
