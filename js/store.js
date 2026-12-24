// 学习状态：localStorage 持久化、进度 / 等级 / 奖杯 / 每日统计
import { Data } from "./data.js";
import { LEVELS, SPECIAL_TROPHIES } from "./defs.js";

const KEY = "pymaster_state_v1";

export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function defaultState() {
  return {
    profile: {
      name: "易总",
      motto: "每天进步一点点，Python 大师不是梦。",
      intro: "我正在系统学习 Python：从语法速览到标准库，边学边练、闯关升级。这里记录我的每一步成长。",
      photo: "",
      joined: dateKey(),
    },
    lessons: {},      // lessonId -> { done: true, ts }
    checkpoints: {},  // chapterId -> { passed, score, best, attempts, ts, passedAt }
    daily: {},        // 'YYYY-MM-DD' -> { lessons, quiz, quizTry, runs }
    stats: { runs: 0 },
    trophies: {},     // trophyId -> ts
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
  s.stats = { runs: 0, ...(raw.stats || {}) };
  s.trophies = raw.trophies || {};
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
  if (!state.daily[key]) state.daily[key] = { lessons: 0, quiz: 0, quizTry: 0, runs: 0 };
  const d = state.daily[key];
  d.lessons = d.lessons || 0; d.quiz = d.quiz || 0; d.quizTry = d.quizTry || 0; d.runs = d.runs || 0;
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
    if (!Data.lessonMap.has(id)) return { changed: false, newTrophies: [] };
    const was = this.isLessonDone(id);
    if (was === done) return { changed: false, newTrophies: [] };
    if (done) {
      state.lessons[id] = { done: true, ts: Date.now() };
      bumpDaily("lessons", 1);
    } else {
      delete state.lessons[id];
      bumpDaily("lessons", -1);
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
  recordRun() {
    state.stats.runs = (state.stats.runs || 0) + 1;
    bumpDaily("runs", 1);
    const newTrophies = this.checkSpecialTrophies();
    save();
    return { runs: state.stats.runs, newTrophies };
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
      return !!d && (d.lessons || d.quiz || d.quizTry || d.runs) > 0;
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

  getDailySeries(days = 14) {
    const out = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = shiftDate(today, -i);
      const key = dateKey(d);
      const e = state.daily[key] || { lessons: 0, quiz: 0, quizTry: 0, runs: 0 };
      out.push({
        key, date: d, label: `${d.getMonth() + 1}/${d.getDate()}`,
        weekday: "日一二三四五六"[d.getDay()],
        isToday: i === 0, done: (e.lessons || 0) + (e.quiz || 0),
        lessons: e.lessons || 0, quiz: e.quiz || 0, quizTry: e.quizTry || 0, runs: e.runs || 0,
      });
    }
    return out;
  },

  getDailyCompare() {
    const today = new Date();
    const sum = (offset) => {
      const d = state.daily[dateKey(shiftDate(today, offset))] || {};
      return { done: (d.lessons || 0) + (d.quiz || 0), lessons: d.lessons || 0, quiz: d.quiz || 0, runs: d.runs || 0 };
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
    return TROPHY_DEFS().find((t) => t.id === id) || null;
  },

  resetAll() {
    state = defaultState();
    save();
  },
};
