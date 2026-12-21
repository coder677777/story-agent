import {
  STYLES, TWEAKS, ideasPrompt, ideasFromPromptPrompt, scriptPrompt, nextPartPrompt, tweakPrompt, memeIdeasPrompt, jigMemesPrompt,
} from "./prompts.js?v=1.18";
import { setupVideo } from "./video.js?v=1.18";
import { setupMyCaption } from "./mycap.js?v=1.18";
import { VOCAB, DANCE_PRESETS } from "./anim3d.js?v=1.18";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// ---------- storage (this browser only)
const LS = {
  get(k, d) { try { const v = localStorage.getItem("sa." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("sa." + k, JSON.stringify(v)); } catch { toast("Couldn't save (browser storage is full or blocked)."); } },
};
const cfg = Object.assign({ key: "", model: "", provider: "gemini" }, LS.get("cfg", {}));
const state = {
  mode: LS.get("mode", "auto"),
  style: LS.get("style", "town"),
  count: LS.get("count", 6),
  length: LS.get("length", 75),
  ideas: LS.get("ideas", []),
  memes: LS.get("memes", []), memeSource: LS.get("memeSource", null), memeSeen: LS.get("memeSeen", []),
  jigs: LS.get("jigs", []), jigDance: LS.get("jigDance", "jig"), jigSeen: LS.get("jigSeen", []), jigSource: LS.get("jigSource", null),
  ideasSource: LS.get("ideasSource", null),
  seen: LS.get("seen", []),
  scripts: LS.get("scripts", []),
  current: null,
};

// ---------- small helpers
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
let toastT;
function toast(msg) {
  let t = $(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.append(t); }
  t.textContent = msg;
  clearTimeout(toastT);
  toastT = setTimeout(() => t.remove(), 2200);
}
async function copy(text, what = "Copied") {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement("textarea"); ta.value = text; document.body.append(ta); ta.select();
    document.execCommand("copy"); ta.remove();
  }
  toast(what);
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- AI: Gemini (free key) with automatic model fallback, or paste from Claude
const FALLBACK_MODELS = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-flash-lite-latest", "gemini-2.5-flash-lite"];
const SKIP = ["image", "tts", "audio", "live", "embedding", "native", "computer", "robotics", "vision", "learnlm", "aqa", "omni"];
const GBASE = "https://generativelanguage.googleapis.com/v1beta/";
let modelList = null;
const doneToday = LS.get("doneToday", {});

async function listModels(key) {
  if (modelList && Date.now() - modelList.t < 6 * 3600e3) return modelList.names;
  try {
    const r = await fetch(GBASE + "models?pageSize=1000&key=" + encodeURIComponent(key));
    if (r.status === 400 || r.status === 401 || r.status === 403) {
      const t = (await r.text()).toLowerCase();
      if (t.includes("api key") || t.includes("api_key") || t.includes("permission")) throw new KeyError();
    }
    if (!r.ok) return FALLBACK_MODELS;
    const data = await r.json();
    const names = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => m.name.split("/").pop())
      .filter((n) => n.includes("flash") && !SKIP.some((w) => n.includes(w)));
    const ver = (n) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
    names.sort((a, b) => (a.includes("lite") - b.includes("lite")) || (ver(b) - ver(a))
      || ((a.includes("preview") || a.includes("exp")) - (b.includes("preview") || b.includes("exp")))
      || (a.includes("latest") - b.includes("latest")) || a.localeCompare(b));
    if (names.length) { modelList = { t: Date.now(), names: [...new Set(names)] }; return modelList.names; }
  } catch (e) { if (e instanceof KeyError) throw e; }
  return FALLBACK_MODELS;
}
class KeyError extends Error { constructor() { super("Gemini rejected the API key. Check it in Settings (it starts with \"AIza\")."); } }
class QuotaError extends Error {}

// ---------- activity log (saved in this browser so you can copy it for Claude)
const VERSION = "1.18";
const LOG = LS.get("log", []);
function log(msg, bad = false) {
  const line = `${new Date().toLocaleTimeString()}  ${bad ? "✗ " : ""}${msg}`;
  LOG.push(line);
  if (LOG.length > 400) LOG.splice(0, LOG.length - 400);
  LS.set("log", LOG);
  if (job) {
    const el = $("#progLog");
    el.textContent += (el.textContent ? "\n" : "") + line;
    el.scrollTop = el.scrollHeight;
  }
}

// ---------- progress window: real steps, a timer, cancel, retry, and a report to copy
const STEPS = [
  ["model", "Connect to Gemini"],
  ["send", "Send your request"],
  ["think", "AI is thinking"],
  ["recv", "Writing it out"],
  ["check", "Check the answer"],
];
// How long to wait before giving up on a step (can be changed for testing via localStorage "sa.timeouts")
const T = Object.assign({ headers: 45e3, first: 150e3, idle: 45e3 }, LS.get("timeouts", {}));
let job = null;
let video = null;
const fmt = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
class Cancelled extends Error { constructor() { super("CANCELLED"); } }

function startJob(title) {
  job = { title, t0: Date.now(), stepT: Date.now(), cur: null, cancelled: false, abort: null, err: null };
  $("#progH").textContent = title;
  $("#progSteps").innerHTML = STEPS.map(([k, l]) =>
    `<li data-step="${k}"><span class="ic"></span><span class="lb">${l}</span><span class="sub"></span></li>`).join("");
  $("#progLog").textContent = "";
  $("#progHint").textContent = "";
  hide("#progErr"); show("#progRun"); hide("#progDone");
  $("#progress").classList.remove("failed");
  clearInterval(job.tick);
  job.tick = setInterval(tickJob, 500);
  tickJob();
  show("#progress");
  log(`— ${title}  (Story Agent v${VERSION})`);
}
function tickJob() {
  if (!job || job.err) return;
  $("#progTime").textContent = fmt(Date.now() - job.t0);
  const inStep = Date.now() - job.stepT;
  let hint = "";
  if (job.cur === "think" && inStep > 25e3) hint = `Long scripts can take Google 1–2 minutes. It gives up and tries another model at ${fmt(T.first)}.`;
  if (job.cur === "send" && inStep > 15e3) hint = "Google is slow to pick up. Hang on…";
  $("#progHint").textContent = hint;
}
function step(k, sub) {
  if (!job) return;
  const keys = STEPS.map((s) => s[0]);
  const idx = keys.indexOf(k);
  if (k !== job.cur) { job.cur = k; job.stepT = Date.now(); }
  keys.forEach((kk, i) => {
    const li = $(`#progSteps [data-step="${kk}"]`);
    li.className = i < idx ? "done" : i === idx ? "on" : "";
  });
  if (sub !== undefined) stepSub(k, sub);
}
function stepSub(k, sub) { const el = job && $(`#progSteps [data-step="${k}"] .sub`); if (el) el.textContent = sub; }
function endJob() { if (job) clearInterval(job.tick); job = null; hide("#progress"); }
function cancelJob() { if (!job) return; job.cancelled = true; log("You pressed Cancel"); job.abort?.(); job.onChoice?.("close"); }
function report() {
  const label = (STEPS.find((s) => s[0] === job?.cur) || [])[1] || "";
  const sub = job?.cur ? $(`#progSteps [data-step="${job.cur}"] .sub`)?.textContent : "";
  return [
    `Story Agent v${VERSION} report`,
    `When: ${new Date().toLocaleString()}`,
    job ? `Task: ${job.title}` : "",
    job ? `Step: ${label}${sub ? ` (${sub})` : ""} after ${fmt(Date.now() - job.t0)}` : "",
    job?.err ? `Error: ${job.err.message}` : "",
    `Browser: ${navigator.userAgent}`,
    "", "Log:", ...LOG.slice(-60),
  ].filter((l) => l !== "").join("\n");
}
// Show the error in the window and wait for Try again / Close
function failJob(e) {
  job.err = e;
  clearInterval(job.tick);
  const li = job.cur && $(`#progSteps [data-step="${job.cur}"]`);
  if (li) li.className = "bad";
  $("#progress").classList.add("failed");
  $("#progErrMsg").textContent = e.message || String(e);
  show("#progErr"); hide("#progRun"); show("#progDone");
  $("#progHint").textContent = "";
  log(e.message || String(e), true);
  return new Promise((res) => { job.onChoice = res; });
}
$("#progCancel").onclick = cancelJob;
$("#progClose").onclick = () => job?.onChoice?.("close");
$("#progRetry").onclick = () => job?.onChoice?.("retry");
$$(".progCopy").forEach((b) => b.onclick = () => copy(report(), "Report copied. Paste it to Claude."));

// Read Gemini's streamed answer piece by piece so we can show real progress
async function readStream(r, watch, unit) {
  const reader = r.body.getReader();
  const dec = new TextDecoder();
  let buf = "", out = "", finish = "", blocked = "";
  const t0 = Date.now();
  const handle = (line) => {
    line = line.trim();
    if (!line.startsWith("data:")) return;
    let d;
    try { d = JSON.parse(line.slice(5)); } catch { return; }
    if (d.error) throw new Error(`Gemini error: ${d.error.message || JSON.stringify(d.error).slice(0, 200)}`);
    if (d.promptFeedback?.blockReason) blocked = d.promptFeedback.blockReason;
    const c = d.candidates?.[0];
    if (c?.finishReason) finish = c.finishReason;
    const t = (c?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
    if (!t) return;
    if (!out) { step("recv"); log(`First words arrived after ${Math.round((Date.now() - t0) / 1000)}s of thinking`); }
    out += t;
    watch(T.idle, "idle");
    const n = unit ? (out.match(unit.re) || []).length : 0;
    stepSub("recv", `${out.length.toLocaleString()} characters${unit ? ` · ${n} ${unit.label}` : ""}`);
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) { handle(buf.slice(0, i)); buf = buf.slice(i + 1); }
  }
  handle(buf);
  log(`Finished: ${out.length.toLocaleString()} characters, reason ${finish || "none given"}`);
  if (blocked) throw new Error(`Google blocked this request (${blocked}). Try rewording your prompt.`);
  if (finish === "MAX_TOKENS") throw new Error("The answer got cut off because it was too long. Press Try again, or pick a shorter video length.");
  if (finish && !["STOP", "FINISH_REASON_UNSPECIFIED"].includes(finish)) throw new Error(`Gemini stopped early (reason: ${finish}). Try again or reword your prompt.`);
  if (!out.trim()) throw new Error("Gemini sent back an empty answer. Press Try again.");
  return out;
}

async function gemini(prompt, temperature, unit) {
  if (!cfg.key) throw new Error("NO_KEY");
  step("model", "Checking your key…");
  for (const [m, t] of Object.entries(doneToday)) if (Date.now() - t > 6 * 3600e3) delete doneToday[m];
  const avail = await listModels(cfg.key);
  let order = [...new Set([LS.get("goodModel", ""), cfg.model.trim(), ...avail].filter(Boolean))];
  order = order.filter((m) => !doneToday[m]).length ? order.filter((m) => !doneToday[m]) : order;
  log(`Models to try: ${order.slice(0, 4).join(", ")}${order.length > 4 ? "…" : ""}`);
  stepSub("model", `${order.length} models ready`);
  const body = JSON.stringify({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature },
  });
  let limited = false, gone = [], slow = [];
  for (const m of order) {
    let minuteWaits = 0;
    for (let attempt = 1; attempt <= 5; attempt++) {
      if (job?.cancelled) throw new Cancelled();
      step("send", m + (attempt > 1 ? ` (try ${attempt})` : ""));
      log(`Sending to ${m}${attempt > 1 ? ` (try ${attempt})` : ""}`);
      const ctrl = new AbortController();
      let timer, why = "";
      const watch = (ms, w) => { clearTimeout(timer); timer = setTimeout(() => { why = w; ctrl.abort(); }, ms); };
      job.abort = () => ctrl.abort();
      watch(T.headers, "headers");
      let r;
      try {
        r = await fetch(`${GBASE}models/${m}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cfg.key)}`,
          { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: ctrl.signal });
      } catch {
        clearTimeout(timer);
        if (job?.cancelled) throw new Cancelled();
        if (why) { log(`${m} didn't pick up within ${T.headers / 1000}s`, true); slow.push(m); break; }
        log(`Couldn't reach Google (try ${attempt})`, true);
        if (attempt >= 4) throw new Error("Couldn't reach Google's AI. Check your internet and press Try again.");
        stepSub("send", "Connection hiccup, retrying…"); await sleep(4000 * attempt); continue;
      }
      log(`${m} replied: HTTP ${r.status}`);
      if (r.ok) {
        step("think", "Waiting for the first words…");
        watch(T.first, "first");
        try {
          const text = await readStream(r, watch, unit);
          clearTimeout(timer);
          LS.set("goodModel", m);
          return text;
        } catch (e) {
          clearTimeout(timer);
          if (job?.cancelled) throw new Cancelled();
          if (why === "first") { log(`${m} thought for ${T.first / 1000}s without writing anything. Trying the next model.`, true); slow.push(m); break; }
          if (why === "idle") { log(`${m} stopped mid-answer for ${T.idle / 1000}s. Trying the next model.`, true); slow.push(m); break; }
          if (e.name === "AbortError" || e.name === "TypeError") {
            log(`Connection dropped while ${m} was answering`, true);
            if (attempt >= 3) { slow.push(m); break; }
            await sleep(2000); continue;
          }
          throw e;
        }
      }
      clearTimeout(timer);
      const detail = await r.text();
      const low = detail.toLowerCase();
      log(`Google said: ${detail.replace(/\s+/g, " ").slice(0, 220)}`, true);
      if (r.status === 429) {
        const daily = /per ?day|perday|requestsperday/.test(low) || /limit:\s*0\b/.test(low);
        if (daily || minuteWaits >= 2) { doneToday[m] = Date.now(); LS.set("doneToday", doneToday); limited = true; log(`${m} is out of free uses for today`); break; }
        const d = parseInt((detail.match(/"retryDelay":\s*"(\d+)/) || [])[1] || "20", 10);
        minuteWaits++;
        for (let s = Math.min(Math.max(d, 5), 60) + 2; s > 0; s--) {
          if (job?.cancelled) throw new Cancelled();
          stepSub("send", `Free tier limit, waiting ${s}s…`); await sleep(1000);
        }
        continue;
      }
      if (r.status >= 500) { if (attempt >= 3) break; stepSub("send", "Google is busy, retrying…"); await sleep(5000 * attempt); continue; }
      if (r.status === 404 || (r.status === 400 && low.includes("model") && /not found|not supported|not available|deprecated|no longer/.test(low))) { gone.push(m); break; }
      if ([400, 401, 403].includes(r.status) && (low.includes("api key") || low.includes("api_key") || low.includes("permission"))) throw new KeyError();
      throw new Error(`Gemini error ${r.status}: ${detail.slice(0, 240)}`);
    }
  }
  if (limited && !slow.length) throw new QuotaError("Your free Gemini key has used up today's requests. Google resets them at midnight Pacific (2 AM in Texas).");
  if (slow.length) throw new Error(`Google's AI was too slow to answer (${slow.join(", ")}). Press Try again in a minute.`);
  throw new Error(`None of Gemini's models answered${gone.length ? ` (${gone.join(", ")} unavailable)` : ""}. Try again in a minute, or set a model in Settings > Advanced.`);
}

function manualAnswer(prompt, why) {
  return new Promise((resolve, reject) => {
    $("#manWhy").textContent = why;
    $("#manAnswer").value = "";
    $("#manStatus").textContent = "";
    show("#manual");
    $("#manCopy").onclick = () => copy(prompt + "\n\nReply with the JSON only.", "Prompt copied. Paste it into Claude.");
    $("#manCancel").onclick = () => { hide("#manual"); reject(new Cancelled()); };
    $("#manUse").onclick = () => {
      const t = $("#manAnswer").value.trim();
      try { parseJSON(t); } catch { $("#manStatus").textContent = "That doesn't look like the full answer. Copy everything Claude wrote, including the { } brackets."; return; }
      hide("#manual"); resolve(t);
    };
  });
}

// unit: what to count while it writes, e.g. scenes. norm: turns the answer into ideas/script (its errors show in "Check the answer").
async function ask(prompt, { temperature = 0.85, title = "Writing…", unit = null, norm = (d) => d } = {}) {
  if (cfg.provider === "manual") return norm(parseJSON(await manualAnswer(prompt, "You chose \"Paste from Claude\" in Settings.")));
  if (!cfg.key) { openSettings("Add your free Gemini key first (or switch to \"Paste from Claude\")."); throw new Cancelled(); }
  for (;;) {
    startJob(title);
    try {
      const text = await gemini(prompt, temperature, unit);
      step("check", "Reading the answer…");
      const out = norm(parseJSON(text));
      log(`Done in ${fmt(Date.now() - job.t0)}`);
      endJob();
      return out;
    } catch (e) {
      if (e instanceof Cancelled || job?.cancelled) { endJob(); throw new Cancelled(); }
      if (e instanceof QuotaError) { log(e.message, true); endJob(); return norm(parseJSON(await manualAnswer(prompt, e.message + " You can still finish this one with Claude:"))); }
      if (e instanceof KeyError) { log(e.message, true); endJob(); openSettings(e.message); throw new Cancelled(); }
      if (e?.message === "NO_KEY") { endJob(); throw e; }
      const choice = await failJob(e);
      if (choice === "retry") { log("You pressed Try again"); continue; }
      endJob(); throw new Cancelled();
    }
  }
}

function parseJSON(text) {
  const t = String(text).replace(/^```(?:json)?\s*|\s*```\s*$/g, "").trim();
  try { return JSON.parse(t); } catch {}
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  throw new Error("The AI's answer wasn't readable (it may have been cut off). Press Try again.");
}

function show(s) { $(s).classList.remove("hidden"); }
function hide(s) { $(s).classList.add("hidden"); }

function showError(where, e) {
  if (e?.message === "CANCELLED") return;
  const box = $(where);
  box.textContent = e?.message === "NO_KEY" ? "Add your Gemini key in Settings first." : (e?.message || String(e));
  box.classList.remove("hidden");
  if (e instanceof KeyError) openSettings(e.message);
}

// ---------- normalizing AI output
const UNIT_SCENES = { re: /"vo"\s*:/g, label: "scenes" };
const UNIT_IDEAS = { re: /"twist"\s*:/g, label: "ideas" };
function normIdeas(d) {
  const arr = Array.isArray(d) ? d : d.ideas || [];
  return arr.filter((x) => x && (x.title || x.hook)).map((x) => ({
    id: uid(), title: x.title || "Untitled", hook: x.hook || "", story: x.story || "", twist: x.twist || "",
    clue: x.clue || "", emotion: x.emotion || "", why: x.why || "", characters: x.characters || "",
    cover_text: Array.isArray(x.cover_text) ? x.cover_text : [],
  }));
}
function normScript(d, extra = {}) {
  const s = d.script || d;
  if (!Array.isArray(s.scenes) || !s.scenes.length) throw new Error("The AI's script came back without scenes. Press the button again.");
  return {
    id: extra.id || uid(),
    created: extra.created || Date.now(),
    updated: Date.now(),
    style: extra.style || state.style,
    series: extra.series || s.title || "Untitled",
    title: s.title || extra.series || "Untitled",
    part: Number(s.part) || extra.part || 1,
    length: Number(s.length_seconds) || state.length,
    cover_text: Array.isArray(s.cover_text) ? s.cover_text : [s.hook || ""],
    hook: s.hook || s.scenes[0]?.vo || "",
    scenes: s.scenes.map((x) => ({
      time: x.time || "", visual: x.visual || "", camera: x.camera || "", vo: x.vo || "",
      text: /^\s*(empty( string)?|none|null|n\/?a|blank|no text|-+|—)\s*$/i.test(x.text || "") ? "" : (x.text || ""), sound: x.sound || "", clue: x.clue || "",
    })),
    clues: Array.isArray(s.clues) ? s.clues : [],
    twist: s.twist || "", ending_text: s.ending_text || "", caption: s.caption || "",
    hashtags: Array.isArray(s.hashtags) ? s.hashtags : [], pinned_comment: s.pinned_comment || "",
    next_part: s.next_part || "", why_it_works: s.why_it_works || "",
    source: extra.source || null, prev: extra.prev || [],
  };
}

// ---------- views
function setHash(h) {
  const now = location.hash || "";
  if (now === h) return;
  history.pushState(null, "", h || location.pathname + location.search);
}
function route() {
  const h = location.hash;
  if (h.startsWith("#s=")) openScript(h.slice(3));
  else if (h.startsWith("#v=")) openVideo(h.slice(3));
  else if (h === "#library") go("library");
  else go("home");
}
window.addEventListener("popstate", () => { if (!$("#settings").classList.contains("hidden")) hide("#settings"); route(); });
function go(view) {
  for (const v of ["home", "script", "library", "video"]) $("#view-" + v).classList.toggle("hidden", v !== view);
  if (view !== "video") video?.stop();
  $$("header nav [data-go]").forEach((b) => b.classList.toggle("on", b.dataset.go === view));
  if (view === "library") renderLibrary();
  if (view !== "script") state.current = null;
  if (view === "home") setHash(""); else if (view === "library") setHash("#library");
  window.scrollTo(0, 0);
}
$$("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));

// ---------- home
function renderStyles() {
  $("#styles").innerHTML = Object.entries(STYLES).map(([k, s]) =>
    `<button class="style${k === state.style ? " on" : ""}" data-style="${k}"><b>${esc(s.name)} <i>${esc(s.tag)}</i></b><span>${esc(s.blurb)}</span></button>`).join("");
  $$("#styles .style").forEach((b) => b.onclick = () => { state.style = b.dataset.style; LS.set("style", state.style); renderStyles(); });
}
function setMode(m) {
  state.mode = m; LS.set("mode", m);
  $$(".mode").forEach((b) => b.classList.toggle("on", b.dataset.mode === m));
  $("#autoFields").classList.toggle("hidden", m !== "auto");
  $("#promptFields").classList.toggle("hidden", m !== "prompt");
  $("#memeFields").classList.toggle("hidden", m !== "meme");
  $("#jigFields").classList.toggle("hidden", m !== "jig");
  $("#capFields").classList.toggle("hidden", m !== "mycap");
  $("#countRow").classList.toggle("hidden", m === "mycap");
  $("#goRow").classList.toggle("hidden", m === "mycap");
  if (m === "mycap") { $("#ideasWrap").classList.add("hidden"); $("#styleField").classList.add("hidden"); return; }
  $("#styleField").classList.toggle("hidden", m === "meme" || m === "jig");
  $("#lenWrap").classList.toggle("hidden", m === "meme" || m === "jig");
  $("#goScript").classList.toggle("hidden", m !== "prompt");
  $("#goIdeas").textContent = m === "auto" ? "✨ Give me ideas" : m === "meme" ? "😂 Give me meme ideas" : m === "jig" ? "🕺 Give me lil jig memes" : "✨ Turn it into ideas";
  renderIdeas();
}
$$(".mode").forEach((b) => b.onclick = () => setMode(b.dataset.mode));
const STARTER_CAPS = ["When the teacher says pick a partner but your bestie absent so you hit a lil jig to let everyone know you good", "When yo mom says we got food at home but you smell pizza downstairs so you hit a lil jig", "You failing math but the sub just said free day so you hit a sick lil jig", "When you hear the garage door open and the dishes still not done so you gotta hit some emotes before its over 😂", "When the bus driver skip your stop but you live close anyway so you hit a lil jig to let everyone know u ight", "When yo little brother snitch on you but mom too tired to care so you hit a lil jig", "When you lose 3 games in a row but the 4th one finally hits so you hit a sick lil jig to celebrate", "When yo mom yelling your full name but your headphones still in so you gotta hit some emotes before she comes up 😂", "When your phone at 1% but you find a charger in the back of class so you hit a lil jig", "When you get picked last in PE but you still score so you hit a sick lil jig to let everyone know", "When you walk into class late but the teacher ain't even there yet so you hit a lil jig to let gang know you good", "When the group project due tomorrow and you the only one who did something so you hit a sick lil jig to cope", "When you hear yo mom on the phone saying I'm on my way so you gotta hit some emotes before she gets home 😂", "When it's Christmas Eve and you hear wrapping paper in the other room so you hit a lil jig", "When your grandma slide you 20 dollars and says don't tell your cousins so you hit a lil jig", "When you get a game for Christmas but the console still updating so you hit a sick lil jig while you wait", "When the whole family asking about your grades at Christmas dinner so you gotta hit some emotes before its your turn 😂", "When you trip in the hallway but nobody saw it so you hit a lil jig to let everyone know u ight", "When you finally beat that one level after 2 hours so you hit a sick lil jig to let gang know", "When yo sister eat your leftovers but mom made more so you hit a lil jig in the kitchen", "When the wifi comes back after 3 days so you hit a lil jig to let everyone know you good", "When yo mom says clean your room before she gets back so you gotta hit some emotes before she checks 😂", "When you stay up till 3am on winter break and nobody can stop you so you hit a sick lil jig", "When the dentist asks if you been flossing and you say yes so you hit a lil jig to look confident", "When your dad says hand me that and points at nothing so you hit a sick lil jig while you figure it out", "When you realize winter break almost over and you ain't do the homework so you gotta hit some emotes to cope 😂", "When the substitute can't say your name but you answer anyway so you hit a lil jig", "When you on call with gang and yo mom walk in so you hit a sick lil jig to act normal", "When you check your bank account after Christmas but grandma money still there so you hit a lil jig"];
setupMyCaption($("#capFields"), { getCaptions: () => [...new Set([...(state.jigs || []).map((m) => m?.caption), ...STARTER_CAPS].filter(Boolean))] });
function seg(id, key) {
  const btns = $$(`#${id} button`);
  btns.forEach((b) => {
    b.classList.toggle("on", Number(b.dataset.v) === state[key]);
    b.onclick = () => { state[key] = Number(b.dataset.v); LS.set(key, state[key]); btns.forEach((x) => x.classList.toggle("on", x === b)); };
  });
}

// ---------- memes
async function getMemes(more = false) {
  hide("#homeErr");
  const topic = more && state.memeSource ? state.memeSource.topic : $("#memeTopic").value.trim();
  const avoid = (state.memeSeen || []).slice(-30);
  try {
    const dance = more && state.memeSource ? state.memeSource.dance || "" : $("#memeDance").value.trim();
    const memes = await ask(memeIdeasPrompt({ topic, dance, presets: Object.keys(DANCE_PRESETS), count: state.count, vocab: VOCAB, avoid: more ? avoid : [] }), { temperature: 1.0, title: "Coming up with memes…",
      unit: { re: /"caption"\s*:/g, label: "memes" },
      norm: (d) => {
        let list = (Array.isArray(d.memes) ? d.memes : Array.isArray(d) ? d : []).filter((m) => m && m.caption && Array.isArray(m.shots) && m.shots.length)
          .map((m) => ({ ...m, caption: String(m.caption).trim().replace(/\.$/, ""), id: "m" + Math.random().toString(36).slice(2, 9) }));
        // keep captions short: drop anything over 16 words (unless that would leave almost nothing)
        const words = (c) => c.split(/\s+/).filter(Boolean).length;
        const short = list.filter((m) => words(m.caption) <= 16);
        if (short.length >= Math.min(2, list.length)) list = short;
        list.sort((m1, m2) => words(m1.caption) - words(m2.caption));
        if (!list.length) throw new Error("No memes came back. Press Try again.");
        return list;
      } });
    state.memes = more ? [...memes, ...(state.memes || [])].slice(0, 30) : memes;
    state.memeSource = { topic, dance };
    state.memeSeen = [...new Set([...(state.memeSeen || []), ...memes.map((m) => m.caption)])].slice(-60);
    LS.set("memes", state.memes); LS.set("memeSource", state.memeSource); LS.set("memeSeen", state.memeSeen);
    renderIdeas();
    $("#ideasWrap").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { showError("#homeErr", e); }
}
function renderMemes() {
  const wrap = $("#ideasWrap");
  const list = state.memes || [];
  if (!list.length) { wrap.classList.add("hidden"); return; }
  wrap.classList.remove("hidden");
  $("#ideasTitle").textContent = state.memeSource?.topic ? `Memes: ${state.memeSource.topic}` : "Pick a meme";
  $("#ideas").innerHTML = list.map((m) => `
    <article class="idea">
      <div class="meta"><span class="pill yellow">Meme</span><span class="pill">${(m.shots || []).reduce((a, s) => a + (Number(s.dur) || 3.5), 0).toFixed(0)}s</span></div>
      <div class="meme-cap">${esc(m.caption)}</div>
      <ol class="shotlist">${(m.shots || []).map((s) => `<li>${esc(s.what || `${s.set}: ${s.characters?.[0]?.action || ""}`)}</li>`).join("")}</ol>
      ${m.music ? `<p class="muted">🎵 ${esc(m.music)}</p>` : ""}
      <button class="btn primary" data-meme="${m.id}">🎬 Make this meme →</button>
    </article>`).join("");
  $$("[data-meme]").forEach((b) => b.onclick = () => makeMeme(state.memes.find((m) => m.id === b.dataset.meme)));
}
function makeMeme(m) {
  const now = Date.now();
  const shots = m.shots.map((s, i) => ({ ...s, i, dur: Math.min(m.shots.length === 1 ? 9 : 6, Math.max(2, Number(s.dur) || 3.5)) }));
  const s = {
    id: "s" + now.toString(36) + Math.random().toString(36).slice(2, 6), kind: "meme", created: now, updated: now,
    title: m.title || m.caption.split(/\s+/).slice(0, 5).join(" "), series: m.jig ? "🕺 Lil Jig" : "😂 Memes", part: 1, style: "meme",
    length: Math.round(shots.reduce((a, x) => a + x.dur, 0)), caption: m.caption, capStyle: ["box", "tiktok"].includes(m.capStyle) ? m.capStyle : "outline", capY: m.capY || null, hook: m.caption, cover_text: [m.caption],
    music: m.music || "", description: m.description || "", hashtags: Array.isArray(m.hashtags) ? m.hashtags : [],
    cast: m.cast || [], shots, scenes: shots.map((x) => ({ time: "", visual: x.what || "", camera: x.camera?.shot || "", vo: "", text: "", sound: "", clue: "" })),
    twist: "", ending_text: "", next_part: "", caption_text: "", prev: [], source: m.jig ? { meme: true, jig: m.jig } : { meme: true },
  };
  saveScript(s); openVideo(s.id);
}

// ---------- 🕺 Lil Jig: the three dances keyed from the viral videos, each with its own look, and captions written like the real ones
const JIGS = {
  jig: { name: "Lil jig", dur: 7, capStyle: "box", set: "suburb", action: "dance_jig", shot: "wide", tag: "#liljig",
    cast: [{ id: "kid", name: "Kid", age: "teen", skin: "#b27b55", hair: { style: "messy", color: "#141012" }, shirt: "#1d5f73", pants: "#14161f", shoes: "#f2f2f2", extra: "jacket" }] },
  stage: { name: "Sick lil jig", dur: 8.8, capStyle: "tiktok", set: "stage", action: "dance_stage", shot: "medium", tag: "#liljig",
    cast: [{ id: "kid", name: "Kid", age: "teen", skin: "#a8714c", hair: { style: "messy", color: "#141012" }, shirt: "#1c7a72", pants: "#14161f", shoes: "#f2f2f2", extra: "jacket" }] },
  swipe: { name: "Arm swipe", dur: 7.2, capStyle: "tiktok", capY: 0.5, set: "white_room", action: "dance_swipe", shot: "medium", tag: "#emotes",
    cast: [{ id: "kid", name: "Kid", age: "teen", skin: "#5a3a26", hair: { style: "cap", color: "#43c5d6" }, shirt: "#f4f4f4", pants: "#e8edf5", shoes: "#16181d", extra: "none" },
      { id: "sis", name: "Sis", age: "teen", skin: "#6b4630", hair: { style: "long", color: "#141012" }, shirt: "#3e5a2a", pants: "#2b2b2b", shoes: "#222", extra: "none" }] },
};
function pickJig(k) {
  state.jigDance = JIGS[k] ? k : "jig"; LS.set("jigDance", state.jigDance);
  $$("#jigPick button").forEach((b) => b.classList.toggle("on", b.dataset.jig === state.jigDance));
}
$$("#jigPick button").forEach((b) => (b.onclick = () => pickJig(b.dataset.jig)));
pickJig(state.jigDance);
async function getJigs(more = false) {
  hide("#homeErr");
  const src = more && state.jigSource ? state.jigSource : { dance: state.jigDance, topic: $("#jigTopic").value.trim() };
  try {
    const list = await ask(jigMemesPrompt({ dance: src.dance, topic: src.topic, count: state.count, avoid: more ? state.jigSeen.slice(-30) : [] }), { temperature: 1.0, title: "Writing lil jig memes…",
      unit: { re: /"caption"\s*:/g, label: "memes" },
      norm: (d) => {
        const l = (Array.isArray(d.memes) ? d.memes : Array.isArray(d) ? d : []).filter((m) => m && m.caption)
          .map((m) => ({ caption: String(m.caption).trim().replace(/\.$/, ""), description: m.description || "", hashtags: Array.isArray(m.hashtags) ? m.hashtags : [], dance: src.dance, id: "j" + Math.random().toString(36).slice(2, 9) }))
          .filter((m) => m.caption.split(/\s+/).length <= 32);
        if (!l.length) throw new Error("No memes came back. Press Try again.");
        return l;
      } });
    state.jigs = more ? [...list, ...state.jigs].slice(0, 30) : list;
    state.jigSource = src;
    state.jigSeen = [...new Set([...state.jigSeen, ...list.map((m) => m.caption)])].slice(-60);
    LS.set("jigs", state.jigs); LS.set("jigSource", src); LS.set("jigSeen", state.jigSeen);
    renderIdeas();
    $("#ideasWrap").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { showError("#homeErr", e); }
}
function renderJigs() {
  const wrap = $("#ideasWrap"), list = state.jigs || [];
  if (!list.length) { wrap.classList.add("hidden"); return; }
  wrap.classList.remove("hidden");
  $("#ideasTitle").textContent = state.jigSource?.topic ? `Lil jig memes: ${state.jigSource.topic}` : "Pick a lil jig meme";
  $("#ideas").innerHTML = list.map((m) => `
    <article class="idea">
      <div class="meta"><span class="pill yellow">🕺 ${esc(JIGS[m.dance]?.name || "Lil jig")}</span><span class="pill">${Math.round(JIGS[m.dance]?.dur || 7)}s</span></div>
      <div class="meme-cap">${esc(m.caption)}</div>
      ${m.description ? `<p class="muted">${esc(m.description)} ${esc((m.hashtags || []).join(" "))}</p>` : ""}
      <div class="row" style="gap:8px"><button class="btn primary" data-jigmake="${m.id}">🎬 Make this →</button>
      <select class="text" data-jigswap="${m.id}" style="width:auto">${Object.entries(JIGS).map(([k, j]) => `<option value="${k}"${k === m.dance ? " selected" : ""}>${esc(j.name)}</option>`).join("")}</select></div>
    </article>`).join("");
  $$("[data-jigmake]").forEach((b) => (b.onclick = () => makeJig(state.jigs.find((m) => m.id === b.dataset.jigmake))));
  $$("[data-jigswap]").forEach((s) => (s.onchange = () => { const m = state.jigs.find((x) => x.id === s.dataset.jigswap); m.dance = s.value; LS.set("jigs", state.jigs); renderJigs(); }));
}
function makeJig(m) {
  const J = JIGS[m.dance] || JIGS.jig, main = J.cast[0];
  const chars = [{ id: main.id, pos: "center", pose: "stand", facing: "camera", action: J.action, expression: "smile", holding: "none" }];
  if (J.cast[1]) chars.push({ id: J.cast[1].id, pos: "back_left", pose: "stand", facing: main.id, action: "stare", expression: "shocked", holding: "none" });
  makeMeme({ jig: m.dance || "jig", capY: J.capY, caption: m.caption, capStyle: J.capStyle, title: m.caption.split(/\s+/).slice(0, 5).join(" "), music: "", cast: J.cast,
    shots: [{ dur: J.dur, what: `${main.name} hits the ${J.name.toLowerCase()}`, set: J.set, time: "day", weather: "clear", mood_light: "normal", characters: chars, props: [],
      camera: { shot: J.shot, target: main.id, move: "static" }, fx: [] }],
    description: m.description || "fr 😭", hashtags: m.hashtags?.length ? m.hashtags : ["#fyp", "#roblox", J.tag, "#relatable"] });
}
$("#jigOwnGo").onclick = () => {
  const c = $("#jigOwn").value.trim();
  if (!c) { showError("#homeErr", new Error("Type your caption first.")); return; }
  makeJig({ caption: c, dance: state.jigDance, description: "", hashtags: [] });
};

async function getIdeas(more = false) {
  if (state.mode === "meme") return getMemes(more);
  if (state.mode === "jig") return getJigs(more);
  hide("#homeErr");
  const text = $("#promptText").value.trim();
  if (state.mode === "prompt" && !text) { showError("#homeErr", new Error("Paste a comment or idea first.")); return; }
  const source = more && state.ideasSource ? state.ideasSource
    : { mode: state.mode, style: state.style, theme: $("#theme").value.trim(), text };
  const avoid = [...state.seen].slice(-40);
  const prompt = source.mode === "prompt"
    ? ideasFromPromptPrompt({ style: source.style, text: source.text, count: state.count }) +
      (more && avoid.length ? `\nDo NOT reuse these earlier ideas: ${avoid.map((t) => `"${t}"`).join(", ")}.` : "")
    : ideasPrompt({ style: source.style, count: state.count, theme: source.theme, avoid });
  try {
    const ideas = await ask(prompt, { temperature: 1.0, title: "Coming up with ideas…", unit: UNIT_IDEAS,
      norm: (d) => { const x = normIdeas(d); if (!x.length) throw new Error("No ideas came back. Press Try again."); return x; } });
    state.ideas = more ? [...ideas, ...state.ideas].slice(0, 30) : ideas;
    state.ideasSource = source;
    state.seen = [...new Set([...state.seen, ...ideas.map((i) => i.title)])].slice(-80);
    LS.set("ideas", state.ideas); LS.set("ideasSource", source); LS.set("seen", state.seen);
    renderIdeas();
    $("#ideasWrap").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { showError("#homeErr", e); }
}
function renderIdeas() {
  if (state.mode === "meme") return renderMemes();
  if (state.mode === "jig") return renderJigs();
  const wrap = $("#ideasWrap");
  if (!state.ideas.length) { wrap.classList.add("hidden"); return; }
  wrap.classList.remove("hidden");
  const src = state.ideasSource;
  $("#ideasTitle").textContent = src?.mode === "prompt" ? "Ideas from your prompt" : src?.theme ? `Ideas: ${src.theme}` : "Pick one";
  $("#ideas").innerHTML = state.ideas.map((i) => `
    <article class="idea">
      <div class="meta"><span class="pill yellow">${esc(STYLES[src?.style || state.style]?.name || "")}</span>${i.emotion ? `<span class="pill">${esc(i.emotion)}</span>` : ""}</div>
      <h3>${esc(i.title)}</h3>
      <div class="hook">“${esc(i.hook)}”</div>
      ${i.characters ? `<p>${esc(i.characters)}</p>` : ""}
      <details class="spoil"><summary>Show the story + twist</summary><div>${esc(i.story)}${i.twist ? `<br><br><b>Twist:</b> ${esc(i.twist)}` : ""}${i.clue ? `<br><br><b>Hidden clue:</b> ${esc(i.clue)}` : ""}</div></details>
      ${i.why ? `<p class="muted">💡 ${esc(i.why)}</p>` : ""}
      <button class="btn primary" data-idea="${i.id}">Write this script →</button>
    </article>`).join("");
  $$("[data-idea]").forEach((b) => b.onclick = () => writeFromIdea(state.ideas.find((i) => i.id === b.dataset.idea)));
}
async function writeFromIdea(idea) {
  hide("#homeErr");
  const style = state.ideasSource?.style || state.style;
  const { id, ...clean } = idea;
  try {
    const s = await ask(scriptPrompt({ style, idea: clean, length: state.length }), { temperature: 0.8, title: `Writing “${idea.title}”…`, unit: UNIT_SCENES,
      norm: (d) => normScript(d, { style, series: idea.title, source: { idea: clean } }) });
    saveScript(s); openScript(s.id);
  } catch (e) { showError("#homeErr", e); }
}
async function writeFromPrompt() {
  hide("#homeErr");
  const text = $("#promptText").value.trim();
  if (!text) { showError("#homeErr", new Error("Paste a comment or idea first.")); return; }
  try {
    const s = await ask(scriptPrompt({ style: state.style, text, length: state.length }), { temperature: 0.8, title: "Writing your script…", unit: UNIT_SCENES,
      norm: (d) => normScript(d, { style: state.style, source: { prompt: text } }) });
    saveScript(s); openScript(s.id);
  } catch (e) { showError("#homeErr", e); }
}
$("#goIdeas").onclick = () => getIdeas(false);
$("#moreIdeas").onclick = () => getIdeas(true);
$("#goScript").onclick = writeFromPrompt;

// ---------- scripts
function saveScript(s) {
  const i = state.scripts.findIndex((x) => x.id === s.id);
  if (i >= 0) state.scripts[i] = s; else state.scripts.unshift(s);
  LS.set("scripts", state.scripts);
  $("#libCount").textContent = state.scripts.length;
}
function openScript(id) {
  const s = state.scripts.find((x) => x.id === id);
  if (!s) { go("home"); return; }
  if (s.kind === "meme") { openVideo(id); return; }
  go("script");
  state.current = s;
  setHash("#s=" + s.id);
  renderScript();
}
function renderScript() {
  const s = state.current;
  $("#sPart").textContent = "PART " + s.part;
  $("#sStyle").textContent = STYLES[s.style]?.name || "";
  $("#sLen").textContent = "~" + s.length + "s";
  $("#sTitle").textContent = s.title;
  $("#sHook").textContent = s.hook;
  $("#c1").textContent = s.cover_text[0] || "";
  $("#c2").textContent = s.cover_text[1] || "";
  $("#nextPart").textContent = `➡️ Write Part ${s.part + 1}`;
  $("#undo").classList.toggle("hidden", !s.prev.length);
  $("#sceneCount").textContent = `${s.scenes.length} scenes`;
  $("#scenes").innerHTML = s.scenes.map((x) => `
    <div class="scene${x.clue ? " has-clue" : ""}">
      <div class="time">${esc(x.time)}</div>
      <div>
        <div class="vo">${esc(x.vo) || '<span class="muted">(no voiceover)</span>'}</div>
        <dl>
          ${x.visual ? `<dt>Visual</dt><dd>${esc(x.visual)}</dd>` : ""}
          ${x.camera ? `<dt>Camera</dt><dd>${esc(x.camera)}</dd>` : ""}
          ${x.text ? `<dt>On screen</dt><dd class="ost">${esc(x.text)}</dd>` : ""}
          ${x.sound ? `<dt>Sound</dt><dd>${esc(x.sound)}</dd>` : ""}
          ${x.clue ? `<dt>🔍 Clue</dt><dd class="clue">${esc(x.clue)}</dd>` : ""}
        </dl>
      </div>
    </div>`).join("");
  $("#sClues").innerHTML = s.clues.length
    ? s.clues.map((c) => `<li><b>${esc(c.time)}</b> ${esc(c.what)}${c.means ? ` <span class="muted">→ ${esc(c.means)}</span>` : ""}</li>`).join("")
    : '<li class="muted">No clues listed.</li>';
  $("#sTwist").textContent = s.twist;
  $("#sEnd").textContent = s.ending_text;
  $("#sCaption").textContent = captionText(s);
  $("#sPinned").textContent = s.pinned_comment;
  $("#sNext").textContent = s.next_part || "Stands alone.";
  $("#sWhy").textContent = s.why_it_works;
  $$("#view-script details.spoil").forEach((d) => { d.open = false; });
}
function captionText(s) { return [s.caption, s.hashtags.join(" ")].filter(Boolean).join("\n\n"); }
function voText(s) { return s.scenes.map((x) => x.vo).filter(Boolean).join("\n"); }
function fullText(s) {
  const L = [];
  L.push(`${s.title.toUpperCase()} — PART ${s.part} (~${s.length}s, ${STYLES[s.style]?.name || ""})`, "");
  L.push(`COVER TEXT: ${s.cover_text.join(" / ")}`, `HOOK: ${s.hook}`, "", "SCENES");
  for (const x of s.scenes) {
    L.push(`[${x.time}] VO: ${x.vo}`);
    for (const [k, v] of [["Visual", x.visual], ["Camera", x.camera], ["On screen", x.text], ["Sound", x.sound], ["CLUE", x.clue]]) if (v) L.push(`   ${k}: ${v}`);
  }
  L.push("", "HIDDEN CLUES", ...s.clues.map((c) => `- ${c.time} ${c.what}${c.means ? ` → ${c.means}` : ""}`));
  L.push("", `TWIST: ${s.twist}`, `LAST LINE ON SCREEN: ${s.ending_text}`, "", "CAPTION", captionText(s), "", `PINNED COMMENT: ${s.pinned_comment}`);
  if (s.next_part) L.push(`NEXT PART: ${s.next_part}`);
  L.push("", "VOICEOVER ONLY", voText(s));
  return L.join("\n");
}
function openVideo(id) {
  const s = state.scripts.find((x) => x.id === id);
  if (!s) { go("home"); return; }
  go("video"); setHash("#v=" + s.id); video.open(s);
}
$("#makeVideo").onclick = () => openVideo(state.current.id);
$("#copyVO").onclick = () => copy(voText(state.current), "Voiceover copied");
$("#copyAll").onclick = () => copy(fullText(state.current), "Full script copied");
$("#download").onclick = () => {
  const s = state.current;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([fullText(s)], { type: "text/plain" }));
  a.download = `${s.title.replace(/[^\w\- ]+/g, "").trim() || "story"} - Part ${s.part}.txt`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$$("[data-copy]").forEach((b) => b.onclick = () => {
  const s = state.current;
  copy(b.dataset.copy === "caption" ? captionText(s) : s.pinned_comment, "Copied");
});

async function tweak(askText) {
  const s = state.current;
  try {
    const { prev, source, ...plain } = s;
    const n = await ask(tweakPrompt({ style: s.style, script: plain, ask: askText }), { temperature: 0.8, title: "Rewriting…", unit: UNIT_SCENES,
      norm: (d) => normScript(d, { id: s.id, created: s.created, style: s.style, series: s.series, part: s.part, source: s.source,
        prev: [...s.prev, plain].slice(-5) }) });
    n.part = s.part;
    saveScript(n); state.current = n; renderScript(); toast("Updated. Press Undo to go back.");
  } catch (e) { if (e?.message !== "CANCELLED") toast(e.message || String(e)); }
}
$$("[data-tweak]").forEach((b) => b.onclick = () => tweak(TWEAKS[b.dataset.tweak]));
$("#tweakGo").onclick = () => { const t = $("#tweakText").value.trim(); if (t) { tweak(t); $("#tweakText").value = ""; } };
$("#tweakText").onkeydown = (e) => { if (e.key === "Enter") $("#tweakGo").click(); };
$("#undo").onclick = () => {
  const s = state.current; if (!s.prev.length) return;
  const last = s.prev[s.prev.length - 1];
  const r = { ...last, id: s.id, prev: s.prev.slice(0, -1), source: s.source, updated: Date.now() };
  saveScript(r); state.current = r; renderScript(); toast("Went back one version");
};
$("#nextPart").onclick = async () => {
  const s = state.current;
  const note = prompt(`Anything you want in Part ${s.part + 1}? (optional, e.g. a viewer comment)`, "");
  if (note === null) return;
  try {
    const { prev, source, ...plain } = s;
    const n = await ask(nextPartPrompt({ style: s.style, script: plain, length: s.length, note: note.trim() }), { temperature: 0.85, title: `Writing Part ${s.part + 1}…`, unit: UNIT_SCENES,
      norm: (d) => normScript(d, { style: s.style, series: s.series, part: s.part + 1, source: { after: s.id } }) });
    n.part = s.part + 1;
    n.series = s.series;
    saveScript(n); openScript(n.id);
  } catch (e) { if (e?.message !== "CANCELLED") toast(e.message || String(e)); }
};
$("#deleteScript").onclick = () => {
  if (!confirm("Delete this script?")) return;
  state.scripts = state.scripts.filter((x) => x.id !== state.current.id);
  LS.set("scripts", state.scripts); $("#libCount").textContent = state.scripts.length;
  go("library");
};

// ---------- library
function renderLibrary() {
  const lib = $("#lib");
  if (!state.scripts.length) { lib.innerHTML = '<div class="empty">No scripts yet. Make your first one on the New story page.</div>'; return; }
  const sorted = [...state.scripts].sort((a, b) => a.series.localeCompare(b.series) || a.part - b.part);
  const groups = {};
  for (const s of sorted) (groups[s.series] ||= []).push(s);
  const order = Object.keys(groups).sort((a, b) => Math.max(...groups[b].map((s) => s.updated)) - Math.max(...groups[a].map((s) => s.updated)));
  lib.innerHTML = order.flatMap((g) => groups[g]).map((s) => `
    <div class="libitem" data-open="${s.id}" tabindex="0">
      <span class="pill ${s.kind === "meme" ? "yellow" : "red"}">${s.kind === "meme" ? "MEME" : `PART ${s.part}`}</span>
      <div class="grow"><b>${esc(s.title)}</b><div class="sub">${esc(s.hook)}</div></div>
      <span class="muted" style="font-size:13px">${new Date(s.updated).toLocaleDateString()}</span>
    </div>`).join("");
  $$("[data-open]").forEach((el) => {
    el.onclick = () => openScript(el.dataset.open);
    el.onkeydown = (e) => { if (e.key === "Enter") openScript(el.dataset.open); };
  });
}

// ---------- settings
function openSettings(msg) {
  $("#keyInput").value = cfg.key;
  $("#modelInput").value = cfg.model;
  $$("#provSeg button").forEach((b) => b.classList.toggle("on", b.dataset.v === cfg.provider));
  const st = $("#keyStatus");
  st.textContent = msg || ""; st.className = "status" + (msg ? " bad" : "");
  show("#settings");
  setTimeout(() => $("#keyInput").focus(), 50);
}
$("#openSettings").onclick = () => openSettings();
function renderLog() { $("#logBox").textContent = LOG.length ? LOG.slice(-150).join("\n") : "Nothing yet."; }
$("#logDetails").ontoggle = renderLog;
$("#logCopy").onclick = () => copy(report(), "Report copied. Paste it to Claude.");
$("#logClear").onclick = () => { LOG.length = 0; LS.set("log", LOG); renderLog(); };
$("#verLabel").textContent = "Story Agent v" + VERSION;
$("#closeSettings").onclick = () => hide("#settings");
$$("#provSeg button").forEach((b) => b.onclick = () => $$("#provSeg button").forEach((x) => x.classList.toggle("on", x === b)));
$("#saveSettings").onclick = () => {
  cfg.key = $("#keyInput").value.trim();
  cfg.model = $("#modelInput").value.trim();
  cfg.provider = $("#provSeg button.on")?.dataset.v || "gemini";
  LS.set("cfg", cfg); modelList = null;
  hide("#settings"); toast("Saved");
};
$("#testKey").onclick = async () => {
  const st = $("#keyStatus");
  const key = $("#keyInput").value.trim();
  if (!key) { st.textContent = "Paste a key first."; st.className = "status bad"; return; }
  st.textContent = "Checking…"; st.className = "status";
  try {
    const r = await fetch(GBASE + "models?pageSize=5&key=" + encodeURIComponent(key));
    if (r.ok) { st.textContent = "✓ Key works."; st.className = "status ok"; }
    else { st.textContent = "Google rejected this key. Copy it again from AI Studio."; st.className = "status bad"; }
  } catch { st.textContent = "Couldn't reach Google. Check your internet."; st.className = "status bad"; }
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#settings").classList.contains("hidden")) hide("#settings");
});

// ---------- start
video = setupVideo({ $, $$, LS, log, copy, toast, esc, ask, cfg, GBASE, report, sleep, fmt, Cancelled, openScript, saveScript,
  backToMemes: (s) => { setMode(s?.source?.jig ? "jig" : "meme"); go("home"); } });
renderStyles();
setMode(state.mode);
seg("countSeg", "count");
seg("lenSeg", "length");
renderIdeas();
$("#libCount").textContent = state.scripts.length;
route();
if (!cfg.key && cfg.provider === "gemini" && state.mode !== "mycap") setTimeout(() => openSettings(), 400);   // captioning your own video needs no key
