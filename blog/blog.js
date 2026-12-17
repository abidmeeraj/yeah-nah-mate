// Interactive extras for the blog post. Plain JavaScript, no libraries, no network calls, nothing stored.
// Without this script the page shows everything: quiz answers, every conversation turn, all chart values.
(function () {
  "use strict";
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const el = (tag, attrs, text) => {
    const e = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
    if (text) e.textContent = text;
    return e;
  };

  // 1. Guess-first quizzes: hide the answer, show the options, reveal on a choice.
  $$(".quiz").forEach((quiz) => {
    const opts = quiz.querySelector(".quiz-opts");
    const answer = quiz.querySelector(".quiz-a");
    if (!opts || !answer) return;
    opts.hidden = false;
    answer.hidden = true;
    const said = el("p", { class: "quiz-said", "aria-live": "polite" });
    answer.before(said);
    $$("button", opts).forEach((b) => {
      b.addEventListener("click", () => {
        $$("button", opts).forEach((o) => { o.setAttribute("aria-pressed", String(o === b)); o.disabled = true; });
        said.textContent = (b.hasAttribute("data-correct") ? "Good guess. " : "You picked: " + b.textContent + ". ");
        answer.hidden = false;
        quiz.classList.add("done");
      });
    });
  });

  // 2. Step-through conversation: show the first answer, then one pushback per press.
  $$(".card.stepper").forEach((card) => {
    const rows = $$("tbody tr", card);
    if (rows.length < 2) return;
    let shown = 1;
    rows.slice(1).forEach((r) => { r.hidden = true; });
    const bar = el("div", { class: "step-bar" });
    const next = el("button", { type: "button", class: "step-next" });
    const all = el("button", { type: "button", class: "step-all" }, "Show the whole conversation");
    const live = el("p", { class: "visually-hidden", "aria-live": "polite" });
    const label = () => { next.textContent = `Push back (${shown} of ${rows.length - 1})`; };
    const done = () => { bar.remove(); };
    next.addEventListener("click", () => {
      rows[shown].hidden = false;
      live.textContent = rows[shown].innerText.replace(/\s+/g, " ");
      shown += 1;
      if (shown >= rows.length) done(); else label();
    });
    all.addEventListener("click", () => { rows.forEach((r) => { r.hidden = false; }); done(); });
    label();
    bar.append(next, all);
    card.querySelector("table").after(bar, live);
  });

  // 3. Tap a chart mark to see its value (phones cannot hover; the <title> text is the value).
  const tip = el("div", { class: "tip", role: "status" });
  tip.hidden = true;
  document.body.append(tip);
  document.addEventListener("click", (ev) => {
    const mark = ev.target.closest && ev.target.closest("figure svg circle, figure svg rect, figure svg path");
    const t = mark && mark.querySelector(":scope > title");
    if (!t) { tip.hidden = true; return; }
    const box = mark.getBoundingClientRect();
    tip.textContent = t.textContent;
    tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, box.left + box.width / 2 - w / 2)) + "px";
    tip.style.top = (window.scrollY + box.top - tip.offsetHeight - 10) + "px";
  });

  // 4. Reading progress bar.
  const article = document.querySelector("article");
  const progress = el("div", { class: "progress", "aria-hidden": "true" });
  document.body.prepend(progress);
  const update = () => {
    const r = article.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const f = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    progress.style.transform = `scaleX(${f})`;
  };
  document.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
