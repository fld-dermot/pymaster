// 课程 / 闯关 / 语法库数据加载与索引
export const Data = {
  curriculum: null,
  quizzes: null,
  reference: null,
  chapters: [],
  chapterMap: new Map(),
  lessonMap: new Map(),
  lessonsOrder: [],
};

function buildIndex() {
  Data.chapters = Data.curriculum.chapters;
  Data.chapterMap = new Map();
  Data.lessonMap = new Map();
  Data.lessonsOrder = [];
  for (const ch of Data.chapters) {
    Data.chapterMap.set(ch.id, ch);
    ch.lessons.forEach((l, i) => {
      l.order = i + 1;
      l.chapterId = ch.id;
      Data.lessonMap.set(l.id, l);
      Data.lessonsOrder.push(l);
    });
  }
}

export async function loadCore() {
  if (Data.curriculum) return;
  const [cur, quiz] = await Promise.all([
    fetch("data/curriculum.json").then((r) => { if (!r.ok) throw new Error("curriculum.json 加载失败"); return r.json(); }),
    fetch("data/quizzes.json").then((r) => { if (!r.ok) throw new Error("quizzes.json 加载失败"); return r.json(); }),
  ]);
  Data.curriculum = cur;
  Data.quizzes = quiz;
  buildIndex();
}

export async function loadReference() {
  if (Data.reference) return Data.reference;
  if (!Data.curriculum) await loadCore();
  const ref = await fetch("data/reference.json").then((r) => { if (!r.ok) throw new Error("reference.json 加载失败"); return r.json(); });
  Data.reference = ref;
  return ref;
}

export function getChapter(cid) {
  return Data.chapterMap.get(cid);
}

export function getLesson(cid, anchor) {
  return Data.lessonMap.get(`${cid}:${anchor}`);
}

export function getQuiz(cid) {
  return (Data.quizzes && Data.quizzes.chapters[cid]) || [];
}
