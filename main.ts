// CodeType: a typing test that uses real code instead of random words.
import { LANGS, SNIPPETS, type Lang, type Snippet } from "./snippets";

type Run = { lang: Lang; title: string; wpm: number; acc: number; secs: number; at: number };

const STORE = "codetype:v1";
const $ = (id: string) => document.getElementById(id)!;

// ---------- Persistence ----------
function loadRuns(): Run[] {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? "[]") as Run[];
  } catch {
    return [];
  }
}
function saveRuns() {
  try {
    localStorage.setItem(STORE, JSON.stringify(runs.slice(0, 50)));
  } catch {
    /* ignore: private mode */
  }
}
let runs = loadRuns();

// ---------- State ----------
let lang: Lang = (localStorage.getItem("codetype:lang") as Lang) || "typescript";
let snippet: Snippet;
let text = "";
let spans: HTMLSpanElement[] = [];
let typed: (string | null)[] = []; // what the user typed at each position; "auto" marks skipped indentation
let auto: boolean[] = [];
let pos = 0;
let keystrokes = 0;
let mistakes = 0;
let startedAt = 0;
let finished = false;
let ticker = 0;

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

// ---------- Setup ----------
function renderLangs() {
  $("langs").innerHTML = LANGS.map(
    (l) => `<button role="tab" data-lang="${l.id}" aria-selected="${l.id === lang}" class="${l.id === lang ? "on" : ""}">${l.label}</button>`
  ).join("");
}

function pick(prev?: Snippet): Snippet {
  const pool = SNIPPETS.filter((s) => s.lang === lang && s !== prev);
  return pool[Math.floor(Math.random() * pool.length)] ?? SNIPPETS[0];
}

function load(s: Snippet) {
  snippet = s;
  text = s.code.replace(/\t/g, "    ");
  typed = new Array(text.length).fill(null);
  auto = new Array(text.length).fill(false);
  pos = 0;
  keystrokes = 0;
  mistakes = 0;
  startedAt = 0;
  finished = false;
  clearInterval(ticker);
  $("file").textContent = s.file;
  const code = $("code");
  code.innerHTML = "";
  spans = [...text].map((ch) => {
    const span = document.createElement("span");
    if (ch === "\n") {
      span.className = "nl";
      span.innerHTML = "↵\n";
    } else {
      span.innerHTML = esc(ch);
    }
    code.appendChild(span);
    return span;
  });
  skipIndent();
  $("result").hidden = true;
  $("hint").hidden = false;
  $("editor").classList.remove("done");
  updateCaret();
  updateStats();
  updateBest();
}

// After a newline, jump over leading spaces so nobody has to count indentation.
function skipIndent() {
  if (pos > 0 && text[pos - 1] !== "\n") return;
  while (pos < text.length && text[pos] === " ") {
    typed[pos] = " ";
    auto[pos] = true;
    spans[pos].className = "auto";
    pos++;
  }
}

function updateCaret() {
  spans.forEach((s) => s.classList.remove("caret"));
  if (pos < spans.length) {
    spans[pos].classList.add("caret");
    const box = $("editor");
    const top = spans[pos].offsetTop;
    if (top > box.scrollTop + box.clientHeight - 60 || top < box.scrollTop) box.scrollTop = top - 80;
  }
}

// ---------- Typing ----------
function typeChar(ch: string) {
  if (finished || pos >= text.length) return;
  if (!startedAt) {
    startedAt = performance.now();
    $("hint").hidden = true;
    ticker = window.setInterval(updateStats, 100);
  }
  keystrokes++;
  const ok = ch === text[pos];
  if (!ok) mistakes++;
  typed[pos] = ch;
  spans[pos].className = (text[pos] === "\n" ? "nl " : "") + (ok ? "ok" : "bad");
  pos++;
  skipIndent();
  updateCaret();
  if (pos >= text.length) finish();
}

function backspace(word: boolean) {
  if (finished || pos === 0) return;
  do {
    // step back over auto-filled indentation as one unit
    while (pos > 0 && auto[pos - 1]) {
      pos--;
      auto[pos] = false;
      typed[pos] = null;
      spans[pos].className = "";
    }
    if (pos === 0) break;
    pos--;
    typed[pos] = null;
    spans[pos].className = text[pos] === "\n" ? "nl" : "";
  } while (word && pos > 0 && /\w/.test(text[pos - 1]));
  // if we landed at the start of a line, re-skip its indentation
  skipIndent();
  updateCaret();
}

function correctTyped() {
  let n = 0;
  for (let i = 0; i < pos; i++) if (!auto[i] && typed[i] === text[i]) n++;
  return n;
}

function elapsed() {
  return startedAt ? (performance.now() - startedAt) / 1000 : 0;
}

function metrics() {
  const secs = elapsed();
  const wpm = secs > 0.5 ? Math.round(correctTyped() / 5 / (secs / 60)) : 0;
  const acc = keystrokes ? Math.max(0, Math.round(((keystrokes - mistakes) / keystrokes) * 100)) : 100;
  return { secs, wpm, acc };
}

function updateStats() {
  const m = metrics();
  $("wpm").textContent = String(m.wpm);
  $("acc").textContent = String(m.acc);
  $("time").textContent = m.secs.toFixed(1);
}

function updateBest() {
  const best = runs.filter((r) => r.lang === lang).reduce((b, r) => Math.max(b, r.wpm), 0);
  $("best").textContent = best ? String(best) : "-";
}

function finish() {
  finished = true;
  clearInterval(ticker);
  updateStats();
  const m = metrics();
  const prevBest = runs.filter((r) => r.lang === lang).reduce((b, r) => Math.max(b, r.wpm), 0);
  runs.unshift({ lang, title: snippet.title, wpm: m.wpm, acc: m.acc, secs: Math.round(m.secs * 10) / 10, at: Date.now() });
  saveRuns();
  renderRuns();
  updateBest();
  const errorsLeft = typed.filter((t, i) => !auto[i] && t !== text[i]).length;
  $("editor").classList.add("done");
  const r = $("result");
  r.hidden = false;
  r.innerHTML = `
    <div class="big">${m.wpm} <small>wpm</small></div>
    <div class="facts">
      <span><b>${m.acc}%</b> accuracy</span>
      <span><b>${m.secs.toFixed(1)}s</b> time</span>
      <span><b>${mistakes}</b> mistakes</span>
      <span><b>${errorsLeft}</b> left uncorrected</span>
    </div>
    ${m.wpm > prevBest && prevBest > 0 ? `<p class="pb">New personal best for ${LANGS.find((l) => l.id === lang)!.label}! Previous: ${prevBest} wpm.</p>` : ""}
    <div class="row"><button id="again" class="primary">Next snippet <kbd>Enter</kbd></button><button id="retry" class="ghost">Retry this one</button></div>`;
  $("again").onclick = () => load(pick(snippet));
  $("retry").onclick = () => load(snippet);
}

function renderRuns() {
  const label = (l: Lang) => LANGS.find((x) => x.id === l)?.label ?? l;
  $("runs").innerHTML = runs.length
    ? runs
        .slice(0, 10)
        .map((r) => `<tr><td>${label(r.lang)}</td><td>${esc(r.title)}</td><td><b>${r.wpm}</b></td><td>${r.acc}%</td><td>${r.secs}s</td></tr>`)
        .join("")
    : `<tr><td colspan="5" class="muted">No runs yet. Finish a snippet to see it here.</td></tr>`;
}

// ---------- Input wiring ----------
const sink = $("input") as HTMLTextAreaElement;
const focus = () => sink.focus({ preventScroll: true });

$("editor").addEventListener("click", focus);
$("editor").addEventListener("focus", focus);

sink.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key !== "Backspace") return; // leave browser shortcuts alone
  if (e.metaKey || e.altKey) return;
  if (e.key === "Escape") {
    e.preventDefault();
    load(pick(snippet));
    return;
  }
  if (finished) {
    if (e.key === "Enter") {
      e.preventDefault();
      load(pick(snippet));
    }
    return;
  }
  if (e.key === "Tab") {
    e.preventDefault();
    return;
  }
  if (e.key === "Backspace") {
    e.preventDefault();
    backspace(e.ctrlKey);
    return;
  }
  if (e.key === "Enter") {
    e.preventDefault();
    typeChar("\n");
    return;
  }
  if (e.key.length === 1) {
    e.preventDefault();
    typeChar(e.key);
  }
});

// Mobile keyboards often skip keydown details; catch text from input events instead.
sink.addEventListener("input", () => {
  for (const ch of sink.value) typeChar(ch === "\r" ? "\n" : ch);
  sink.value = "";
});

// Typing anywhere on the page goes to the test.
document.addEventListener("keydown", (e) => {
  if (document.activeElement !== sink && !(e.target as HTMLElement).closest("button, input, textarea, select")) {
    if (e.key.length === 1 || ["Enter", "Backspace", "Escape"].includes(e.key)) {
      focus();
      sink.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, ctrlKey: e.ctrlKey, bubbles: true }));
      e.preventDefault();
    }
  }
});

$("langs").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-lang]");
  if (!b) return;
  lang = b.dataset.lang as Lang;
  try {
    localStorage.setItem("codetype:lang", lang);
  } catch {
    /* ignore */
  }
  renderLangs();
  load(pick());
  focus();
});

$("next").addEventListener("click", () => {
  load(pick(snippet));
  focus();
});

renderLangs();
renderRuns();
load(pick());
focus();
