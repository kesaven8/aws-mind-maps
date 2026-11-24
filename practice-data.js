import { questionsA, taskGuides } from "./practice-questions-a.js";
import { questionsB } from "./practice-questions-b.js";

export { taskGuides };

export const questionBank = new Map([...questionsA, ...questionsB].map(([id, task, question, ...rest]) => {
  const multiple = Array.isArray(rest.at(-1)) && rest.at(-1).every(Number.isInteger);
  const answers = multiple ? rest.pop() : [0];
  return [id, { id, task, question, choices: rest, answers }];
}));

export const examDomains = [
  { id: "1", title: "Security", count: 6, weight: 30 },
  { id: "2", title: "Resilience", count: 5, weight: 26 },
  { id: "3", title: "Performance", count: 5, weight: 24 },
  { id: "4", title: "Cost optimization", count: 4, weight: 20 }
];
export const setLength = examDomains.reduce((total, item) => total + item.count, 0);
const day = 86_400_000;

export function shuffled(items, random = Math.random) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function pickMixed(attempts) {
  const ids = [];
  for (const domain of examDomains) {
    const taskLists = shuffled(Object.keys(taskGuides).filter(id => id.startsWith(domain.id + ".")))
      .map(task => shuffled([...questionBank.values()].filter(q => q.task === task))
        .sort((a,b) => (attempts[a.id]?.count ?? 0) - (attempts[b.id]?.count ?? 0)));
    for (let i = 0; i < domain.count; i++) ids.push(taskLists[i % taskLists.length].shift().id);
  }
  return shuffled(ids);
}

export function reviewQuestions(review, attempts, now = Date.now(), includeScheduled = false) {
  return Object.entries(review).filter(([task, item]) => taskGuides[task] && (includeScheduled || item.due <= now))
    .sort(([,a],[,b]) => a.due - b.due)
    .map(([task]) => [...questionBank.values()].filter(q => q.task === task)
      .sort((a,b) => (attempts[a.id]?.count ?? 0) - (attempts[b.id]?.count ?? 0) ||
        (attempts[a.id]?.last ?? 0) - (attempts[b.id]?.last ?? 0))[0].id);
}

export function isCorrect(question, picks) {
  return picks.length === question.answers.length && question.answers.every(answer => picks.includes(answer));
}

export function recordAttempt(data, question, picks, mode, now = Date.now()) {
  const correct = isCorrect(question, picks);
  const previous = data.attempts[question.id];
  data.attempts[question.id] = { count: (previous?.count ?? 0) + 1,
    first: previous?.first ?? correct, last: now };
  const task = question.task;
  if (!correct) data.review[task] = { due: now, streak: 0 };
  else if (mode === "review" && data.review[task]?.due <= now) {
    const streak = data.review[task].streak + 1;
    if (streak >= 3) delete data.review[task];
    else data.review[task] = { due: now + (streak === 1 ? 2 : 7) * day, streak };
  }
  return correct;
}
