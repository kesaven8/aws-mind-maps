import { examDomains, isCorrect, pickMixed, questionBank, recordAttempt, reviewQuestions, setLength, shuffled, taskGuides } from "./practice-data.js";

const storageKey = "cloud-atlas:saa-c03:practice:v1";
const duration = 40 * 60_000;

export function mountPractice(root, escapeText) {
  const empty = { attempts: {}, review: {}, session: null, last: null };
  let data = empty;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) data = { ...empty, ...saved };
  } catch { /* Start with an empty practice history. */ }
  let storageAvailable = true;
  let screen = data.session ? "session" : "home";

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(data)); }
    catch { storageAvailable = false; }
  }

  function renderHome() {
    const due = reviewQuestions(data.review, data.attempts).length;
    const weak = Object.keys(data.review).length;
    const seen = Object.values(data.attempts);
    root.innerHTML = `<div class="exam-practice-home">
      <div class="eyebrow">SAA-C03</div><h1 tabindex="-1">Exam practice</h1>
      <p class="course-intro">Practice scenarios across all four domains, then revisit the decisions you missed.</p>
      <div class="practice-grid">
        <section class="practice-panel"><h2>Mixed diagnostic</h2>
          <p>${setLength} questions with the exam’s four domains represented. See explanations after the set.</p>
          <label class="timer-option"><input id="practice-timed" type="checkbox"> Use a 40-minute timer</label>
          <div class="practice-actions"><button class="primary" data-practice="mixed">Start diagnostic</button>
          ${data.last ? '<button class="secondary" data-practice="results">Last results</button>' : ""}</div>
        </section>
        <section class="practice-panel"><h2>Review queue</h2>
          <p>${weak ? due + " due now · " + weak + " topics to review" : "Missed questions will create a review task."}</p>
          ${weak && !due ? "<p>You can rehearse now. Your scheduled review dates will still apply.</p>" : ""}
          <button class="primary" data-practice="review" ${weak ? "" : "disabled"}>${due ? "Review due topics" : "Review now"}</button>
        </section>
      </div>
      <section class="practice-panel"><h2>First-attempt performance</h2>
        <p>${seen.length ? seen.filter(row => row.first).length + " correct on the first attempt across " + seen.length + " questions." :
          "After your first set, this shows how you did before seeing an explanation."}</p>
        <div class="practice-domains">${examDomains.map(domain => {
          const attempts = [...questionBank.values()].filter(q => q.task.startsWith(domain.id)).map(q => data.attempts[q.id]).filter(Boolean);
          const correct = attempts.filter(attempt => attempt.first).length;
          return `<div><strong>${domain.title}</strong><span>${attempts.length ? correct + "/" + attempts.length + " correct" : "No attempts yet"}</span></div>`;
        }).join("")}</div>
        <details><summary>Review by exam task</summary>${Object.entries(taskGuides).map(([id, [name, notes, lesson]]) => {
          const attempts = [...questionBank.values()].filter(q => q.task === id).map(q => data.attempts[q.id]).filter(Boolean);
          return `<section class="practice-guide"><strong>${id} · ${escapeText(name)}</strong>
            <span>${attempts.length ? attempts.filter(a => a.first).length + "/" + attempts.length + " first attempts correct" : "No attempts yet"}</span>
            <p>${escapeText(notes)}</p><a href="#${lesson}">Open study lesson</a></section>`;
        }).join("")}</details>
      </section>
      ${storageAvailable ? "" : "<p>Browser storage is unavailable. Practice history lasts for this session.</p>"}
    </div>`;
  }

  function newSession(mode) {
    const due = reviewQuestions(data.review, data.attempts);
    const ids = mode === "mixed" ? pickMixed(data.attempts) : due.length ? due : reviewQuestions(data.review, data.attempts, Date.now(), true);
    if (!ids.length) return;
    const timed = mode === "mixed" && root.querySelector("#practice-timed")?.checked;
    data.session = { mode, ids, deadline: timed ? Date.now() + duration : null, index: 0, responses: {},
      order: Object.fromEntries(ids.map(id => [id, shuffled(questionBank.get(id).choices.map((_, index) => index))])) };
    screen = "session";
    save();
    render();
    root.querySelector("h1").focus();
  }

  function finish(expired = false) {
    data.last = { ...data.session, expired };
    data.session = null;
    screen = "results";
    save();
    if (!root.hidden) {
      render();
      root.querySelector("h1").focus();
    }
  }

  function submit(picks) {
    const session = data.session;
    const id = session.ids[session.index];
    const question = questionBank.get(id);
    if (session.responses[id]) return;
    recordAttempt(data, question, picks, session.mode);
    session.responses[id] = picks;
    if (session.mode === "mixed") {
      session.index++;
      if (session.index === session.ids.length) return finish();
    }
    save();
    render();
    root.querySelector(session.mode === "review" ? "#practice-feedback" : "#practice-question").focus({ preventScroll: true });
  }

  function explanation(question, picks, order) {
    return `<ul class="choice-explanations">${order.map(index => {
      const [choice, why] = question.choices[index];
      const correct = question.answers.includes(index);
      const chosen = picks.includes(index);
      return `<li class="${correct ? "choice-correct" : ""}"><strong>${escapeText(choice)}</strong>
        <span>${correct ? "Correct choice" : "Incorrect choice"}${chosen ? " · Your selection" : ""}</span><p>${escapeText(why)}</p></li>`;
    }).join("")}</ul>`;
  }

  function renderSession() {
    const session = data.session;
    const id = session.ids[session.index];
    const question = questionBank.get(id);
    if (!question) { data.session = null; screen = "home"; save(); return renderHome(); }
    const picks = session.responses[id];
    const multiple = question.answers.length > 1;
    const last = session.index === session.ids.length - 1;
    root.innerHTML = `<section class="practice-panel quiz-panel">
      <div class="quiz-heading"><div><div class="eyebrow">${session.mode === "mixed" ? "Mixed diagnostic" : "Targeted review"}</div>
        <h1 tabindex="-1">Question ${session.index + 1} of ${session.ids.length}</h1></div>
        ${session.deadline ? '<span class="quiz-time" id="practice-clock" aria-label="Time remaining"></span>' : ""}</div>
      <progress aria-label="Question progress" max="${session.ids.length}" value="${session.index + (picks ? 1 : 0)}"></progress>
      <h2 id="practice-question" tabindex="-1">${escapeText(question.question)}</h2>
      ${picks ? `<div id="practice-feedback" tabindex="-1"><h3>${isCorrect(question,picks) ? "Correct" : "Review this decision"}</h3>
        ${explanation(question, picks, session.order[id])}
        <a href="#${taskGuides[question.task][2]}">Study ${escapeText(taskGuides[question.task][0])}</a></div>
        <button class="primary" data-practice="next">${last ? "See review results" : "Next question"}</button>` :
        `<form id="practice-answer"><fieldset><legend>${multiple ? "Choose " + question.answers.length + " answers." : "Choose one answer."}</legend>
        ${session.order[id].map((index, row) => `<label class="quiz-choice">
          <input name="choice" type="${multiple ? "checkbox" : "radio"}" value="${index}">
          <span class="quiz-letter">${String.fromCharCode(65 + row)}</span><span>${escapeText(question.choices[index][0])}</span></label>`).join("")}
        </fieldset><div class="practice-actions">
          <button type="submit" class="primary" disabled>${session.mode === "mixed" ? last ? "Finish diagnostic" : "Submit and continue" : "Check answer"}</button>
          <button type="button" class="secondary" data-practice="skip">Skip question</button>
        </div></form>`}
      ${storageAvailable ? "" : "<p>Browser storage is unavailable. Practice history lasts for this session.</p>"}
    </section>`;
    updateClock();
  }

  function renderResults() {
    const result = data.last;
    if (!result) return renderHome();
    const entries = result.ids.filter(id => questionBank.has(id)).map(id => ({
      question: questionBank.get(id), picks: result.responses[id] ?? [], order: result.order[id]
    }));
    const total = entries.filter(({question,picks}) => isCorrect(question,picks)).length;
    root.innerHTML = `<div class="quiz-panel">
      <section class="practice-panel"><div class="eyebrow">${result.mode === "mixed" ? "Mixed diagnostic" : "Targeted review"}</div>
        <h1 tabindex="-1">${total} of ${entries.length} correct</h1>
        <p>${result.expired ? "Time expired. Unanswered questions count toward this set score." : "Open each answer to see how the options compare."}</p>
        <div class="practice-domains">${examDomains.map(domain => {
          const questions = entries.filter(entry => entry.question.task.startsWith(domain.id));
          return questions.length ? `<div><strong>${domain.title}</strong><span>${questions.filter(({question,picks}) => isCorrect(question,picks)).length}/${questions.length} correct</span></div>` : "";
        }).join("")}</div>
        <div class="practice-actions"><button class="primary" data-practice="home">Back to practice</button></div>
      </section>
      <section class="practice-panel"><h2>Answer review</h2>
        ${entries.map(({question,picks,order}, index) =>
          `<details class="result-question"><summary><span>${index + 1}. ${escapeText(question.question)}</span>
          <strong>${isCorrect(question,picks) ? "Correct" : picks.length ? "Incorrect" : "Unanswered"}</strong></summary>
          ${explanation(question,picks,order)}
          <a href="#${taskGuides[question.task][2]}">Study ${escapeText(taskGuides[question.task][0])}</a></details>`).join("")}
      </section>
    </div>`;
  }

  function render() {
    if (screen === "session" && data.session) renderSession();
    else if (screen === "results") renderResults();
    else renderHome();
  }

  function updateClock() {
    const deadline = data.session?.deadline;
    if (!deadline) return;
    const left = Math.ceil((deadline - Date.now()) / 1000);
    if (left <= 0) return finish(true);
    const clock = root.querySelector("#practice-clock");
    if (clock) clock.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  }

  root.addEventListener("change", event => {
    const form = event.target.closest("#practice-answer");
    if (form) {
      const required = questionBank.get(data.session.ids[data.session.index]).answers.length;
      form.querySelector("[type=submit]").disabled = new FormData(form).getAll("choice").length !== required;
    }
  });
  root.addEventListener("submit", event => {
    if (event.target.id !== "practice-answer") return;
    event.preventDefault();
    const picks = new FormData(event.target).getAll("choice").map(Number);
    if (picks.length === questionBank.get(data.session.ids[data.session.index]).answers.length) submit(picks);
  });
  root.addEventListener("click", event => {
    const button = event.target.closest("[data-practice]");
    if (!button) return;
    const action = button.dataset.practice;
    if (action === "mixed" || action === "review") newSession(action);
    if (action === "skip") submit([]);
    if (action === "next") {
      data.session.index++;
      if (data.session.index === data.session.ids.length) finish();
      else {
        save();
        render();
        root.querySelector("#practice-question").focus({ preventScroll: true });
      }
    }
    if (action === "results" || action === "home") {
      screen = action;
      render();
      root.querySelector("h1").focus({ preventScroll: true });
    }
  });
  setInterval(updateClock, 1000);
  return render;
}
