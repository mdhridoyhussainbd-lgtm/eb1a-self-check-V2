/* EB-1A Self-Check: app logic.
 * Answers stay in this browser tab (sessionStorage). The lead form sends data only when
 * firm.leadEndpoint is set in data.js and the visitor submits it with consent.
 */
(function () {
  "use strict";

  const D = window.SELF_CHECK;
  const app = document.getElementById("app");
  const themeSelect = document.getElementById("themeSelect");
  const versionSelect = document.getElementById("versionSelect");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KEY = "eb1a-self-check-v2";
  const STEP_LABELS = ["You", "Award", "Criteria", "Acclaim", "Report"];

  let state = load();
  let currentView = null;
  let lastPct = 0;
  let advancing = false;

  /* ---------- State ---------- */
  function fresh() { return { step: 0, field: null, major: null, acclaim: null, answers: {}, reachedReport: false, unlocked: false, contact: null }; }

  // The furthest step the visitor can open with the answers they have so far.
  function maxStep() {
    if (!state.field) return 1;
    if (!state.major) return 2;
    if (D.criteria.some(c => !state.answers[c.id])) return 3;
    if (!state.acclaim) return 4;
    return 5;
  }
  // After the report has been seen once, "Continue" goes straight back to it.
  const afterEdit = next => (state.reachedReport && maxStep() === 5 ? 5 : next);
  const continueLabel = () => (state.reachedReport && maxStep() === 5 ? "Update my report" : "Continue");
  function load() {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY));
      if (s && typeof s.step === "number") return s;
    } catch (e) { /* ignore */ }
    return fresh();
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- Icons ---------- */
  const svg = (p, size = 22) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    tech: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>'),
    research: svg('<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/>'),
    business: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'),
    arts: svg('<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>'),
    no: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    yes: svg('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>'),
    international: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    national: svg('<path d="M4 21V4M4 4h13l-2 4 2 4H4"/>'),
    regional: svg('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    local: svg('<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-6h4v6"/>'),
    check: svg('<path d="m5 12 5 5L20 7"/>', 16),
    half: svg('<circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>', 16),
    dash: svg('<path d="M6 12h12"/>', 16),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
    back: svg('<path d="M19 12H5M11 18l-6-6 6-6"/>', 18),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 16),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 16),
    steps: svg('<path d="M4 6h16M4 12h10M4 18h6"/>', 16),
    print: svg('<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>', 18),
    edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 16),
    restart: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', 18),
    calendar: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>', 18),
    path: svg('<path d="M6 3v12a3 3 0 0 0 3 3h9"/><path d="m15 15 3 3-3 3"/><circle cx="6" cy="3" r="0.5"/>'),
    target: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
    shield: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    gift: svg('<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M12 8v13M12 8S10.5 3 7.8 3.6C5.5 4.1 6.6 8 12 8zM12 8s1.5-5 4.2-4.4C18.5 4.1 17.4 8 12 8z"/>'),
    send: svg('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>', 18),
    download: svg('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>', 18),
    file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13l2 2 4-4M9 18h6"/>')
  };
  const STATUS_ICON = { strong: ICON.check, partial: ICON.half, none: ICON.dash };

  /* ---------- Theme ---------- */
  function setTheme(name, updateUrl) {
    if (!D.themes[name]) name = D.defaultTheme;
    document.body.setAttribute("data-theme", name);
    themeSelect.value = name;
    if (updateUrl) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("theme", name);
        window.history.replaceState(window.history.state, "", url);
      } catch (e) { /* ignore */ }
    }
  }
  function initTheme() {
    Object.keys(D.themes).forEach(key => {
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = D.themes[key];
      themeSelect.appendChild(opt);
    });
    let fromUrl = null;
    try { fromUrl = new URL(window.location.href).searchParams.get("theme"); } catch (e) { /* ignore */ }
    setTheme(fromUrl || D.defaultTheme, false);
    themeSelect.addEventListener("change", () => setTheme(themeSelect.value, true));
  }

  /* ---------- Version (1 = report, 2 = lead capture) ---------- */
  let version = D.defaultVersion || "report";
  function setVersion(name, updateUrl) {
    if (!D.versions || !D.versions[name]) name = D.defaultVersion || "report";
    version = name;
    document.body.setAttribute("data-version", name);
    if (versionSelect) versionSelect.value = name;
    if (updateUrl) {
      try {
        const url = new URL(window.location.href);
        if (name === (D.defaultVersion || "report")) url.searchParams.delete("version");
        else url.searchParams.set("version", name);
        window.history.replaceState(window.history.state, "", url);
      } catch (e) { /* ignore */ }
    }
  }
  function initVersion() {
    if (versionSelect && D.versions) {
      Object.keys(D.versions).forEach(key => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = D.versions[key];
        versionSelect.appendChild(opt);
      });
      versionSelect.addEventListener("change", () => { setVersion(versionSelect.value, true); render(); });
    }
    let fromUrl = null;
    try { fromUrl = new URL(window.location.href).searchParams.get("version"); } catch (e) { /* ignore */ }
    setVersion(fromUrl || D.defaultVersion, false);
  }

  /* ---------- View transitions ---------- */
  function show(html, after) {
    const view = document.createElement("div");
    view.className = "view";
    view.innerHTML = html;
    view.querySelectorAll(".reveal").forEach((el, i) => {
      el.style.setProperty("--i", i);
      // Once the entrance is done, drop .reveal so later animations (pulse, pop) can't hide it.
      el.addEventListener("animationend", e => {
        if (e.target === el && e.animationName === "fadeUp") el.classList.remove("reveal");
      });
    });
    const old = currentView;
    currentView = view;

    const insert = () => {
      if (old && old.parentNode) old.remove();
      app.appendChild(view);
      const bar = view.querySelector(".stepper-line span");
      if (bar) requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = bar.dataset.to + "%"; }));
      view.querySelectorAll("[data-go]").forEach(b =>
        b.addEventListener("click", () => go(Number(b.dataset.go))));
      if (after) after(view);
      const h = view.querySelector("h1, h2");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      advancing = false;
    };
    if (old && !reduceMotion) { old.classList.add("view-out"); setTimeout(insert, 200); }
    else insert();
  }

  function go(step, fromHistory) {
    if (step > 0) step = Math.min(step, maxStep());
    state.step = step;
    if (step === 5) state.reachedReport = true;
    save();
    if (!fromHistory) {
      try { window.history.pushState({ step }, "", stepUrl(step)); } catch (e) { /* ignore */ }
    }
    render();
  }

  function stepUrl(step) {
    return window.location.pathname + window.location.search + (step ? "#step-" + step : "#start");
  }

  function render() {
    switch (state.step) {
      case 1: return renderField();
      case 2: return renderMajor();
      case 3: return renderCriteria();
      case 4: return renderAcclaim();
      case 5: return renderResults();
      default: return renderIntro();
    }
  }

  /* ---------- Shared pieces ---------- */
  function stepper(active) {
    const pct = ((active - 1) / (STEP_LABELS.length - 1)) * 100;
    const from = lastPct;
    lastPct = pct;
    const reachable = maxStep();
    const items = STEP_LABELS.map((label, i) => {
      const n = i + 1;
      const isCurrent = n === active;
      const done = !isCurrent && (n < active || (state.reachedReport && n <= reachable));
      const cls = isCurrent ? "current" : done ? "done" : "";
      const inner = `<span class="dot">${done ? ICON.check : n}</span><span class="step-label">${label}</span>`;
      const body = done
        ? `<button type="button" class="dot-btn" data-go="${n}" aria-label="Go to step ${n}: ${label}">${inner}</button>`
        : `<span class="dot-btn">${inner}</span>`;
      return `<li class="${cls}"${isCurrent ? ' aria-current="step"' : ""}>${body}</li>`;
    }).join("");
    return `<nav class="stepper" aria-label="Progress">
      <div class="stepper-line"><span style="width:${from}%" data-to="${pct}"></span></div>
      <ol>${items}</ol></nav>`;
  }

  function choiceStep(cfg) {
    const opts = cfg.options.map(o => `
      <label class="choice reveal">
        <input type="radio" name="${cfg.name}" value="${esc(o.value)}"${cfg.value === o.value ? " checked" : ""}>
        <span class="choice-body">
          <span class="choice-icon">${ICON[o.value] || ICON[o.id] || ""}</span>
          <span class="choice-text"><strong>${esc(o.label)}</strong><small>${esc(o.desc || "")}</small></span>
          <span class="choice-check">${ICON.check}</span>
        </span>
      </label>`).join("");

    show(`${stepper(cfg.active)}
      <section class="card reveal">
        <span class="eyebrow">Step ${cfg.active} of 4</span>
        <h2>${esc(cfg.title)}</h2>
        <p class="muted lead">${esc(cfg.lead)}</p>
        <fieldset class="choices ${cfg.cols === 1 ? "cols-1" : ""}">
          <legend class="sr-only">${esc(cfg.title)}</legend>${opts}
        </fieldset>
        <div class="btn-row split">
          <button class="btn btn-ghost" id="back">${ICON.back}<span>Back</span></button>
          <button class="btn btn-primary" id="next"${cfg.value ? "" : " disabled"}><span>${continueLabel()}</span>${ICON.arrow}</button>
        </div>
      </section>`, view => {
      const next = view.querySelector("#next");
      view.querySelectorAll(".choice").forEach(label => {
        const input = label.querySelector("input");
        input.addEventListener("change", () => { cfg.onPick(input.value); save(); next.disabled = false; });
        // Mouse or touch pick moves on automatically; keyboard users press Continue.
        label.addEventListener("click", e => {
          if (e.target.tagName === "INPUT" || e.detail === 0 || advancing) return;
          advancing = true;
          setTimeout(() => go(afterEdit(cfg.nextStep)), reduceMotion ? 0 : 420);
        });
      });
      next.addEventListener("click", () => { if (!next.disabled) go(afterEdit(cfg.nextStep)); });
      view.querySelector("#back").addEventListener("click", () => go(cfg.backStep));
    });
  }

  /* ---------- Step 0: intro ---------- */
  function renderIntro() {
    lastPct = 0;
    show(`
      <section class="card hero reveal">
        <div class="glow" aria-hidden="true"><i></i><i></i><i></i></div>
        <span class="eyebrow">Free EB-1A self-check</span>
        <h1>Which EB-1A criteria might your profile meet?</h1>
        <p>Answer a few quick questions about your achievements. You'll get a clear report of your strong areas, the areas that need more proof, and what to gather next.</p>
        <ul class="meta">
          <li>${ICON.clock}About 2 minutes</li>
          <li>${ICON.steps}4 quick steps</li>
          <li>${ICON.lock}Answers stay in your browser</li>
        </ul>
      </section>
      <section class="card reveal">
        <h2>How it works</h2>
        <div class="accent-line"></div>
        <ol class="steps-list">
          <li class="reveal"><strong>Tell us your field.</strong> We'll show examples that fit your work.</li>
          <li class="reveal"><strong>Rate the 10 USCIS criteria.</strong> Applicants usually need strong evidence in at least 3.</li>
          <li class="reveal"><strong>Tell us how far your recognition reaches.</strong> EB-1A looks for sustained acclaim.</li>
          <li class="reveal"><strong>Get your report.</strong> Then talk to an attorney about your full record.</li>
        </ol>
        <label class="agree"><input type="checkbox" id="agree"><span>${esc(D.disclaimer)}</span></label>
        <div class="btn-row">
          <button class="btn btn-primary btn-lg" id="start" disabled><span>Start the self-check</span>${ICON.arrow}</button>
        </div>
      </section>`, view => {
      const agree = view.querySelector("#agree");
      const start = view.querySelector("#start");
      agree.addEventListener("change", () => {
        start.disabled = !agree.checked;
        if (agree.checked && !reduceMotion) { start.classList.remove("nudge"); void start.offsetWidth; start.classList.add("nudge"); }
      });
      start.addEventListener("click", () => go(1));
    });
  }

  /* ---------- Step 1: field ---------- */
  function renderField() {
    choiceStep({
      active: 1, name: "field", title: "Which field best describes your work?",
      lead: "We'll tailor the examples to your field. You can change this later.",
      options: D.fields.map(f => ({ value: f.id, label: f.label, desc: f.desc })),
      value: state.field, onPick: v => { state.field = v; }, nextStep: 2, backStep: 0
    });
  }

  /* ---------- Step 2: major award ---------- */
  function renderMajor() {
    choiceStep({
      active: 2, name: "major", title: D.majorAward.question, lead: D.majorAward.lead, cols: 1,
      options: D.majorAward.options, value: state.major,
      onPick: v => { state.major = v; }, nextStep: 3, backStep: 1
    });
  }

  /* ---------- Step 3: the 10 criteria ---------- */
  function examplesFor(c) {
    return (c.examples && (c.examples[state.field] || c.examples.all)) || "";
  }
  function fieldLabel() {
    const f = D.fields.find(x => x.id === state.field);
    return f ? f.label.toLowerCase() : "your field";
  }

  function renderCriteria() {
    const cards = D.criteria.map((c, i) => {
      const a = state.answers[c.id];
      const seg = D.answerOptions.map(o => `
        <label class="seg-opt seg-${o.value}">
          <input type="radio" name="c-${c.id}" value="${o.value}"${a === o.value ? " checked" : ""}>
          <span>${STATUS_ICON[o.value]}${esc(o.label)}</span>
        </label>`).join("");
      return `
        <div class="card crit reveal" data-id="${c.id}"${a ? ` data-status="${a}"` : ""} role="radiogroup" aria-labelledby="t-${c.id}">
          <div class="crit-head">
            <span class="crit-num">${String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 id="t-${c.id}">${esc(c.title)}</h3>
              <p class="crit-q">${esc(c.question)}</p>
            </div>
          </div>
          <details class="examples"><summary>Examples for ${esc(fieldLabel())}</summary><p>${esc(examplesFor(c))}</p></details>
          <div class="seg">${seg}</div>
        </div>`;
    }).join("");

    show(`${stepper(3)}
      <div class="meter reveal" id="meter" aria-live="polite">
        <div class="meter-info"><strong id="mStrong">0</strong><span> strong</span><span class="muted"> / 3 usually needed</span></div>
        <div class="meter-slots" aria-hidden="true"><span></span><span></span><span></span></div>
        <div class="meter-msg" id="mMsg"></div>
        <div class="meter-answered"><span id="mAns">0</span>/10 answered</div>
      </div>
      <section class="card reveal">
        <span class="eyebrow">Step 3 of 4</span>
        <h2>Rate the 10 USCIS criteria</h2>
        <p class="muted lead">For each one, choose how well you can document it today. Open "Examples" if you're not sure what counts.</p>
      </section>
      ${cards}
      <section class="card reveal">
        <button class="link-btn" id="fillRest">Mark the rest as "Not yet"</button>
        <div class="btn-row split">
          <button class="btn btn-ghost" id="back">${ICON.back}<span>Back</span></button>
          <button class="btn btn-primary" id="next" disabled><span id="nextLabel">Continue</span>${ICON.arrow}</button>
        </div>
        <p class="fine" id="needMore"></p>
      </section>`, view => {
      const next = view.querySelector("#next");
      let wasReached = null;

      function update() {
        const vals = D.criteria.map(c => state.answers[c.id]);
        const strong = vals.filter(v => v === "strong").length;
        const answered = vals.filter(Boolean).length;
        const meter = view.querySelector("#meter");
        view.querySelector("#mStrong").textContent = strong;
        view.querySelector("#mAns").textContent = answered;
        view.querySelectorAll(".meter-slots span").forEach((s, i) => s.classList.toggle("filled", i < strong));
        const reached = strong >= 3;
        meter.classList.toggle("reached", reached);
        view.querySelector("#mMsg").innerHTML = reached
          ? `${ICON.check}<span>3 reached${strong > 3 ? ` (+${strong - 3})` : ""}</span>`
          : `<span>${3 - strong} more to reach 3</span>`;
        if (wasReached === false && reached && !reduceMotion) {
          meter.classList.remove("pulse"); void meter.offsetWidth; meter.classList.add("pulse");
        }
        wasReached = reached;
        next.disabled = answered < D.criteria.length;
        view.querySelector("#nextLabel").textContent = continueLabel();
        view.querySelector("#needMore").textContent = answered < D.criteria.length
          ? `Answer all 10 to continue (${D.criteria.length - answered} left).` : "";
        view.querySelector("#fillRest").hidden = answered === D.criteria.length;
      }

      view.querySelectorAll(".crit").forEach(card => {
        card.querySelectorAll("input").forEach(input => {
          input.addEventListener("change", () => {
            state.answers[card.dataset.id] = input.value;
            card.dataset.status = input.value;
            save();
            update();
          });
        });
      });
      view.querySelector("#fillRest").addEventListener("click", () => {
        D.criteria.forEach(c => {
          if (!state.answers[c.id]) {
            state.answers[c.id] = "none";
            const card = view.querySelector(`.crit[data-id="${c.id}"]`);
            card.dataset.status = "none";
            card.querySelector('input[value="none"]').checked = true;
          }
        });
        save();
        update();
      });
      next.addEventListener("click", () => { if (!next.disabled) go(afterEdit(4)); });
      view.querySelector("#back").addEventListener("click", () => go(2));
      update();
    });
  }

  /* ---------- Step 4: acclaim ---------- */
  function renderAcclaim() {
    choiceStep({
      active: 4, name: "acclaim", title: D.acclaim.question, lead: D.acclaim.lead,
      options: D.acclaim.options, value: state.acclaim,
      onPick: v => { state.acclaim = v; }, nextStep: 5, backStep: 3
    });
  }

  /* ---------- Step 5: results ---------- */
  function computeLevel(strong, partial) {
    const total = D.criteria.length;
    const wide = state.acclaim === "international" || state.acclaim === "national";
    if (state.major === "yes") {
      return { key: "strong", title: "Strong starting point",
        text: "You reported a major, internationally recognized award. A one-time award at that level may be considered on its own. Have an attorney review it with you." };
    }
    if (strong >= 3 && wide) {
      return { key: "strong", title: "Strong starting point",
        text: `You reported strong evidence in ${strong} of ${total} areas, with ${state.acclaim} recognition. USCIS usually looks for at least 3, then reviews the whole record together. This is a good time to have an attorney review your evidence.` };
    }
    if (strong >= 3) {
      return { key: "good", title: "Promising, with one thing to watch",
        text: `You reported strong evidence in ${strong} of ${total} areas. EB-1A also needs sustained national or international acclaim, so the reach of your recognition will matter. An attorney can tell you how to show it.` };
    }
    if (strong + partial >= 3) {
      return { key: "mid", title: "Worth a closer look",
        text: `You reported some evidence in ${strong + partial} areas, but several may need stronger proof. An attorney can tell you which areas to focus on first.` };
    }
    return { key: "low", title: "Still building",
      text: "You reported evidence in fewer than 3 areas so far. Many professionals build their profile over time, and another visa option may fit you better today." };
  }

  /* ---------- Report gate (plan B) ---------- */
  function gateOn() {
    return !!(D.gate && Array.isArray(D.gate.versions) && D.gate.versions.indexOf(version) !== -1);
  }

  function summary() {
    const rated = D.criteria.map(c => ({ title: c.title, answer: state.answers[c.id] || "none" }));
    const pick = k => rated.filter(c => c.answer === k).map(c => c.title);
    return { strong: pick("strong"), partial: pick("partial"), none: pick("none"), rated };
  }

  function postLead(payload) {
    return D.firm.leadEndpoint
      ? fetch(D.firm.leadEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        }).then(r => { if (!r.ok) throw new Error("Request failed"); })
      : new Promise(res => setTimeout(res, 900)); // demo: nothing leaves the browser
  }

  function renderGate() {
    const G = D.gate;
    const s = summary();
    const preview = s.rated.map((c, i) =>
      `<li class="tile ${c.answer}" style="--t:${i}"><span class="tile-icon">${STATUS_ICON[c.answer]}</span><span>${esc(c.title)}</span></li>`).join("");
    show(`${stepper(5)}
      <section class="card gate reveal">
        <div class="glow" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="gate-grid">
          <div class="gate-pitch">
            <span class="gate-done">${ICON.check}<span>${esc(G.eyebrow)}</span></span>
            <h1>${esc(G.title)}</h1>
            <p class="gate-text">${esc(G.text)}</p>
            <h3>${esc(G.insideTitle)}</h3>
            <ul class="gate-inside">${G.inside.map(t => `<li>${ICON.check}<span>${esc(t)}</span></li>`).join("")}</ul>
            <div class="gate-preview" aria-hidden="true">
              <ul class="tiles">${preview}</ul>
              <span class="gate-lock">${ICON.lock}</span>
            </div>
          </div>

          <div class="gate-form">
            <form id="gateForm" novalidate>
              <div class="field"><label for="gtName">Full name</label><input id="gtName" name="name" required autocomplete="name"></div>
              <div class="field"><label for="gtEmail">Email</label><input id="gtEmail" name="email" type="email" required autocomplete="email"></div>
              <label class="agree small optin"><input type="checkbox" id="gtNews"><span>${esc(G.newsletter)}</span></label>
              <label class="agree small"><input type="checkbox" id="gtConsent" required><span>${esc(D.consent)}</span></label>
              <button class="btn btn-primary btn-block btn-lg" type="submit" id="gtSubmit"><span class="btn-label">${esc(G.button)}</span>${ICON.arrow}<span class="spinner" aria-hidden="true"></span></button>
              <p class="form-error" id="gtError" hidden>Something went wrong. Please try again.</p>
              <p class="fine gate-privacy">${ICON.lock}<span>${esc(G.privacyText)} <a href="${esc(D.firm.privacyUrl || "#")}" id="gtPrivacy">${esc(G.privacyLabel)}</a>.</span></p>
              ${D.firm.leadEndpoint ? "" : `<p class="fine demo-note">Demo mode: nothing is sent. In a live version, this goes to the firm's intake inbox and newsletter list.</p>`}
            </form>
          </div>
        </div>
      </section>
      <div class="btn-row split gate-back reveal">
        <button class="btn btn-ghost" data-go="4">${ICON.back}<span>Back</span></button>
      </div>`, view => {
      const form = view.querySelector("#gateForm");
      const btn = view.querySelector("#gtSubmit");
      const err = view.querySelector("#gtError");
      view.querySelector("#gtPrivacy").addEventListener("click", e => {
        if ((D.firm.privacyUrl || "#").charAt(0) === "#") { e.preventDefault(); alert("Demo: in a live version, this opens the firm's privacy policy."); }
      });
      form.addEventListener("submit", e => {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        err.hidden = true;
        btn.classList.add("loading");
        btn.disabled = true;
        const name = view.querySelector("#gtName").value.trim();
        const email = view.querySelector("#gtEmail").value.trim();
        const newsletter = view.querySelector("#gtNews").checked;
        const lvl = computeLevel(s.strong.length, s.partial.length);
        postLead({
          type: "report_unlock",
          version: version,
          name: name,
          email: email,
          newsletter_opt_in: newsletter,
          contact_consent: true,
          field: state.field,
          major_award: state.major,
          acclaim: state.acclaim,
          level: lvl.title,
          strong: s.strong,
          needs_more_proof: s.partial,
          not_yet: s.none
        }).then(() => {
          state.unlocked = true;
          state.contact = { name: name, email: email };
          save();
          renderResults();
        }).catch(() => {
          btn.classList.remove("loading");
          btn.disabled = false;
          err.hidden = false;
        });
      });
    });
  }

  function renderResults() {
    if (gateOn() && !state.unlocked) return renderGate();
    const rated = D.criteria.map(c => ({ id: c.id, title: c.title, tips: c.tips, answer: state.answers[c.id] || "none" }));
    const by = k => rated.filter(c => c.answer === k);
    const strong = by("strong"), partial = by("partial"), none = by("none");
    const total = D.criteria.length;
    const level = computeLevel(strong.length, partial.length);
    const R = 52, C = +(2 * Math.PI * R).toFixed(2);
    const showNiw = level.key === "low" || level.key === "mid" || level.key === "good";
    const acclaimLabel = (D.acclaim.options.find(o => o.value === state.acclaim) || {}).label || "";
    const fieldName = (D.fields.find(f => f.id === state.field) || {}).label || "";
    const majorLabel = (D.majorAward.options.find(o => o.value === state.major) || {}).label || "";
    const answerRow = (step, label, value) => `
      <li>
        <span class="a-num">${step}</span>
        <div class="a-text"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>
        <button type="button" class="edit-btn" data-go="${step}" aria-label="Edit ${esc(label)}">${ICON.edit}<span>Edit</span></button>
      </li>`;
    const isLead = version === "lead" && !!D.leadPage;
    const L = D.leadPage || {};
    const demoNote = D.firm.leadEndpoint ? "" : `<p class="fine demo-note">Demo mode: nothing is sent. In a live version, this goes to the firm's intake inbox.</p>`;
    const consentBox = `<label class="agree small"><input type="checkbox" id="lfConsent" required><span>${esc(D.consent)}</span></label>`;
    const errorLine = `<p class="form-error" id="lfError" hidden>Something went wrong. Please try again, or use the booking button below.</p>`;
    const successSvg = `<svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" fill="none" stroke-width="4"/><path d="M23 37l9 9 17-19" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    // Version 1: report form + CTA band
    const leadV1 = `
      <section class="card lead reveal" id="lead">
        <div id="leadFormWrap">
          <h2>Send this report to ${esc(D.firm.name)}</h2>
          <p class="muted">An attorney can look at your answers before your consultation, so you get more out of it.</p>
          <form id="leadForm">
            <div class="form-grid">
              <div class="field"><label for="lfName">Full name</label><input id="lfName" name="name" required autocomplete="name"></div>
              <div class="field"><label for="lfEmail">Email</label><input id="lfEmail" name="email" type="email" required autocomplete="email"></div>
              <div class="field"><label for="lfPhone">Phone <span class="muted">(optional)</span></label><input id="lfPhone" name="phone" type="tel" autocomplete="tel"></div>
              <div class="field"><label for="lfWhen">Best time to reach you <span class="muted">(optional)</span></label><input id="lfWhen" name="when" placeholder="e.g. weekday mornings"></div>
            </div>
            ${consentBox}
            <button class="btn btn-primary" type="submit" id="lfSubmit"><span class="btn-label">Send my report</span><span class="spinner" aria-hidden="true"></span></button>
            ${errorLine}
            ${demoNote}
          </form>
        </div>
        <div class="success" id="leadSuccess" hidden>
          ${successSvg}
          <h3 tabindex="-1">Report sent</h3>
          <p class="muted">${D.firm.leadEndpoint ? "Thank you. The firm will contact you soon." : "Demo: in a live version, the firm would receive your report now."}</p>
        </div>
      </section>

      <section class="card cta reveal">
        <div class="glow" aria-hidden="true"><i></i><i></i></div>
        <h2>Talk to an attorney about your results</h2>
        <p>Bring this report to a consultation to make the most of your time.</p>
        <div class="btn-row">
          <a class="btn btn-primary" id="book" href="${esc(D.firm.bookingUrl)}">${ICON.calendar}<span>${esc(D.firm.bookingLabel)}</span></a>
          <button class="btn btn-light" id="print">${ICON.print}<span>Print or save as PDF</span></button>
          <button class="btn btn-light" id="restart">${ICON.restart}<span>Start over</span></button>
        </div>
      </section>`;

    // Version 2: lead-capture page. Parts left out of data.js are simply not shown.
    const hasForm = L.form !== false;
    const CL = D.checklist;
    const dlAttrs = CL ? `href="${esc(CL.file)}" download="${esc(CL.fileName || CL.file)}"` : "";
    const bannerBtn = L.banner && L.banner.action === "download" && CL
      ? `<a class="btn btn-primary btn-sm" ${dlAttrs} id="dlBanner">${ICON.download}<span>${esc(L.banner.button)}</span></a>`
      : `<a class="btn btn-primary btn-sm" href="#lead" id="toLead"><span>${esc(L.banner && L.banner.button)}</span>${ICON.arrow}</a>`;
    const banner = isLead && L.banner ? `
      <section class="card offer-banner reveal">
        <span class="offer-icon">${L.banner && L.banner.action === "download" ? ICON.file : ICON.gift}</span>
        <div class="offer-text"><strong>${esc(L.banner.title)}</strong><span>${esc(L.banner.text)}</span></div>
        ${bannerBtn}
      </section>` : "";

    const whyItems = (L.why || []).map((w, i) => typeof w === "string"
      ? `<li class="why-simple" style="--w:${i}"><span class="free-check">${ICON.check}</span><span>${esc(w)}</span></li>`
      : `<li style="--w:${i}"><span class="why-icon">${ICON[w.icon] || ICON.check}</span><div><strong>${esc(w.title)}</strong><p>${esc(w.text)}</p></div></li>`).join("");
    const headline = L.title || (L.headlines ? (L.headlines[level.key] || L.headlines.mid) : "");

    const pitch = `
          <div class="lead2-pitch">
            ${L.eyebrow ? `<span class="eyebrow">${esc(L.eyebrow)}</span>` : ""}
            <h2>${esc(headline)}</h2>
            ${L.intro ? `<p class="lead2-intro">${esc(L.intro)}</p>` : ""}
            ${L.whyTitle ? `<h3>${esc(L.whyTitle)}</h3>` : ""}
            ${whyItems ? `<ul class="why-list">${whyItems}</ul>` : ""}
            ${L.free ? `<h3>${esc(L.freeTitle)}</h3>
            <ul class="free-list">
              ${L.free.map(f => `<li><span class="free-check">${ICON.check}</span><div><strong>${esc(f.title)}</strong><span>${esc(f.text)}</span></div></li>`).join("")}
            </ul>` : ""}
            ${hasForm ? "" : `
            <div class="lead2-cta">
              <a class="btn btn-primary btn-lg" id="book" href="${esc(D.firm.bookingUrl)}"${L.linkTarget ? ` target="${esc(L.linkTarget)}"` : ""}>${ICON.calendar}<span>${esc(L.button || D.firm.bookingLabel)}</span>${ICON.arrow}</a>
            </div>
            ${L.note ? `<p class="fine lead2-note">${esc(L.note)}</p>` : ""}`}
          </div>`;

    // Free checklist card (no-form layout): sits beside the pitch like the form card does.
    const showCL = !hasForm && L.showChecklist && CL;
    const checklistCard = showCL ? `
          <div class="lead2-form checklist-card">
            <span class="free-badge">${ICON.gift}<span>Free</span></span>
            <div class="cl-doc" aria-hidden="true">${ICON.file}<span>PDF</span></div>
            <h3 class="form-title">${esc(CL.title)}</h3>
            <p class="muted small-text">${esc(CL.text)}</p>
            <a class="btn btn-primary btn-block" ${dlAttrs} id="dlChecklist">${ICON.download}<span>${esc(CL.button)}</span></a>
            ${CL.emailNote ? `<p class="fine cl-note">${esc(CL.emailNote)}</p>` : ""}
          </div>` : "";

    const formCard = hasForm ? `
          <div class="lead2-form">
            <div id="leadFormWrap">
              <span class="free-badge">${ICON.gift}<span>Free</span></span>
              <h3 class="form-title">${esc(L.formTitle)}</h3>
              <p class="muted small-text">Your report is attached automatically.</p>
              <form id="leadForm">
                <div class="field"><label for="lfName">Full name</label><input id="lfName" name="name" required autocomplete="name"></div>
                <div class="field"><label for="lfEmail">Email</label><input id="lfEmail" name="email" type="email" required autocomplete="email"></div>
                <div class="field"><label for="lfPhone">Phone <span class="muted">(optional)</span></label><input id="lfPhone" name="phone" type="tel" autocomplete="tel"></div>
                <div class="field"><label for="lfGoal">${esc(L.goalLabel)}</label>
                  <select id="lfGoal" name="goal">${L.goals.map(g => `<option>${esc(g)}</option>`).join("")}</select>
                </div>
                ${consentBox}
                <button class="btn btn-primary btn-block" type="submit" id="lfSubmit"><span class="btn-label">${esc(L.button)}</span>${ICON.send}<span class="spinner" aria-hidden="true"></span></button>
                ${errorLine}
              </form>
              <div class="or-line"><span>or</span></div>
              <a class="btn btn-ghost btn-block" id="book" href="${esc(D.firm.bookingUrl)}">${ICON.calendar}<span>${esc(L.secondary)}</span></a>
              <ul class="trust-list">${L.trust.map(t => `<li>${ICON.check}<span>${esc(t)}</span></li>`).join("")}</ul>
              ${demoNote}
            </div>
            <div class="success" id="leadSuccess" hidden>
              ${successSvg}
              <h3 tabindex="-1">${esc(L.successTitle)}</h3>
              <ol class="next-steps">${L.successSteps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
              ${D.firm.leadEndpoint ? "" : `<p class="fine">Demo: in a live version, the firm would receive your report now.</p>`}
            </div>
          </div>` : "";

    const leadV2 = isLead ? `
      <section class="card lead2${hasForm ? "" : " no-form"}${showCL ? " has-checklist" : ""} reveal" id="lead">
        <div class="glow" aria-hidden="true"><i></i><i></i></div>
        <div class="lead2-grid">${pitch}${formCard}${checklistCard}
        </div>
        ${hasForm && L.demoNote ? `<p class="fine lead2-note">${esc(L.demoNote)}</p>` : ""}
      </section>

      <div class="end-actions reveal">
        <button class="btn btn-ghost btn-sm" id="print">${ICON.print}<span>Print or save as PDF</span></button>
        <button class="btn btn-ghost btn-sm" id="restart">${ICON.restart}<span>Start over</span></button>
      </div>` : "";

    const sparks = Array.from({ length: 10 }, (_, i) => `<span class="spark" style="--a:${i * 36}deg"></span>`).join("");

    const tiles = rated.map((c, i) => `
      <li class="tile ${c.answer}" style="--t:${i}">
        <span class="tile-icon">${STATUS_ICON[c.answer]}</span><span>${esc(c.title)}</span>
      </li>`).join("");

    const group = (title, key, items, empty, collapsible) => {
      const list = items.length
        ? `<ul class="items">${items.map(c => `<li class="${key}"><strong>${esc(c.title)}</strong><p>${esc(c.tips[c.answer])}</p></li>`).join("")}</ul>`
        : `<p class="empty">${esc(empty)}</p>`;
      const head = `<h3>${esc(title)} <span class="chip ${key}">${items.length}</span></h3>`;
      if (collapsible && items.length) {
        return `<section class="card group reveal"><details><summary>${head}</summary>${list}</details></section>`;
      }
      return `<section class="card group reveal">${head}${list}</section>`;
    };

    show(`${stepper(5)}
      <section class="card hero result reveal">
        <div class="glow" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="result-hero">
          <div class="ring-wrap${level.key === "strong" ? " celebrate" : ""}">
            <svg class="ring" viewBox="0 0 120 120" aria-hidden="true">
              <circle class="ring-bg" cx="60" cy="60" r="${R}"/>
              <circle class="ring-fg" cx="60" cy="60" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 60 60)"/>
            </svg>
            <div class="ring-label"><strong id="countUp">0</strong><small>of ${total} strong</small></div>
            ${sparks}
          </div>
          <div class="result-text">
            ${state.contact && state.contact.name && gateOn() ? `<span class="thanks-pill">${ICON.check}<span>${esc(D.gate.thanks.replace("{name}", state.contact.name.split(" ")[0]))}</span></span>` : ""}
            <span class="eyebrow">Your self-check report</span>
            <h1>${esc(level.title)}</h1>
            <p>${esc(level.text)}</p>
            <div class="summary-chips">
              <span class="chip strong">${strong.length} strong</span>
              <span class="chip partial">${partial.length} ${partial.length === 1 ? "needs" : "need"} more proof</span>
              <span class="chip none">${none.length} not yet</span>
              ${acclaimLabel ? `<span class="chip light">${esc(acclaimLabel)} recognition</span>` : ""}
            </div>
          </div>
        </div>
      </section>
      ${banner}

      <section class="card answers reveal">
        <div class="answers-head">
          <div>
            <h2>Your answers</h2>
            <p class="muted">Change any answer and your report updates right away.</p>
          </div>
          <button class="btn btn-ghost btn-sm" id="backBtn">${ICON.back}<span>Back</span></button>
        </div>
        <ul class="answer-list">
          ${answerRow(1, "Field", fieldName)}
          ${answerRow(2, "Major international award", majorLabel)}
          ${answerRow(3, "The 10 criteria", `${strong.length} strong · ${partial.length} somewhat · ${none.length} not yet`)}
          ${answerRow(4, "Recognition", acclaimLabel)}
        </ul>
      </section>

      <section class="card reveal">
        <h2>Your 10 criteria at a glance</h2>
        <div class="accent-line"></div>
        <ul class="tiles">${tiles}</ul>
        <div class="legend"><span class="strong">${ICON.check} Strong</span><span class="partial">${ICON.half} Needs more proof</span><span class="none">${ICON.dash} Not yet</span></div>
      </section>

      ${group("Strong areas", "strong", strong, "No strong areas yet. That's common early on.")}
      ${group("Needs more proof", "partial", partial, "None.")}
      ${group("Not yet", "none", none, "None.", true)}

      ${showNiw ? `
      <section class="card niw reveal">
        <span class="niw-icon">${ICON.path}</span>
        <div>
          <h3>Another path to ask about: EB-2 NIW</h3>
          <p>The EB-2 National Interest Waiver has different requirements, and many engineers, researchers and founders look at it alongside EB-1A. Ask an attorney whether EB-1A, EB-2 NIW or both make sense for you.</p>
        </div>
      </section>` : ""}

      <section class="card reveal">
        <h2>What happens next</h2>
        <div class="accent-line"></div>
        <p>Meeting 3 criteria is only the first step. USCIS then looks at all of your evidence together to decide whether you are among the small group at the very top of your field. Strong, well-documented evidence matters more than the number of criteria.</p>
        <p class="fine">${esc(D.disclaimer)}</p>
      </section>

      ${isLead ? leadV2 : leadV1}`, view => {
      // Ring + count-up
      const fg = view.querySelector(".ring-fg");
      const target = C * (1 - strong.length / total);
      if (reduceMotion || document.hidden) fg.style.strokeDashoffset = target;
      else requestAnimationFrame(() => requestAnimationFrame(() => { fg.style.strokeDashoffset = target; }));
      countUp(view.querySelector("#countUp"), strong.length, 1300);

      // Lead form
      const form = view.querySelector("#leadForm");
      if (form && state.contact) {
        const n = view.querySelector("#lfName"), m = view.querySelector("#lfEmail");
        if (n) n.value = state.contact.name || "";
        if (m) m.value = state.contact.email || "";
      }
      if (form) {
      const btn = view.querySelector("#lfSubmit");
      const err = view.querySelector("#lfError");
      form.addEventListener("submit", e => {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        err.hidden = true;
        btn.classList.add("loading");
        btn.disabled = true;
        const val = id => { const el = view.querySelector(id); return el ? el.value.trim() : ""; };
        const payload = {
          version: version,
          name: val("#lfName"),
          email: val("#lfEmail"),
          phone: val("#lfPhone"),
          best_time: val("#lfWhen"),
          goal: val("#lfGoal"),
          field: state.field,
          major_award: state.major,
          acclaim: state.acclaim,
          level: level.title,
          strong: strong.map(c => c.title),
          needs_more_proof: partial.map(c => c.title),
          not_yet: none.map(c => c.title)
        };
        const send = D.firm.leadEndpoint
          ? fetch(D.firm.leadEndpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify(payload)
            }).then(r => { if (!r.ok) throw new Error("Request failed"); })
          : new Promise(res => setTimeout(res, 900)); // demo: nothing leaves the browser
        send.then(() => {
          view.querySelector("#leadFormWrap").hidden = true;
          const ok = view.querySelector("#leadSuccess");
          ok.hidden = false;
          ok.querySelector("h3").focus();
        }).catch(() => {
          btn.classList.remove("loading");
          btn.disabled = false;
          err.hidden = false;
        });
      });
      }

      const toLead = view.querySelector("#toLead");
      if (toLead) toLead.addEventListener("click", e => {
        e.preventDefault();
        const target = view.querySelector("#lead");
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        setTimeout(() => { const n = view.querySelector("#lfName"); if (n) n.focus({ preventScroll: true }); }, reduceMotion ? 0 : 650);
      });

      view.querySelector("#print").addEventListener("click", () => {
        view.querySelectorAll("details").forEach(d => { d.open = true; });
        window.print();
      });
      view.querySelector("#backBtn").addEventListener("click", () => go(4));
      view.querySelector("#restart").addEventListener("click", () => {
        if (!window.confirm("Start over? All your answers will be cleared.")) return;
        state = fresh();
        try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ }
        go(0);
      });
      view.querySelector("#book").addEventListener("click", e => {
        if (D.firm.bookingUrl.charAt(0) === "#") {
          e.preventDefault();
          alert("Demo: in a live version, this button opens the firm's booking page.");
        }
      });
    });
  }

  function countUp(el, to, dur) {
    if (reduceMotion || to === 0 || document.hidden) { el.textContent = to; return; }
    let start = null;
    const tick = ts => {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    setTimeout(() => requestAnimationFrame(tick), 200);
  }

  /* ---------- Start ---------- */
  document.getElementById("firmName").textContent = D.firm.name;
  document.getElementById("footerDisclaimer").textContent = D.disclaimer;
  initTheme();
  initVersion();

  // Browser Back / Forward move between steps instead of leaving the page.
  if (state.step > 0) state.step = Math.min(state.step, maxStep());
  try { window.history.replaceState({ step: state.step }, "", stepUrl(state.step)); } catch (e) { /* ignore */ }
  window.addEventListener("popstate", e => {
    const s = e.state && typeof e.state.step === "number" ? e.state.step : 0;
    go(s, true);
  });

  render();
})();
