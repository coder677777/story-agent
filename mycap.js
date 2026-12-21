// "Caption my video": put a caption on the user's own video. The picture stays the same apart from the caption,
// and the video's own sound (its music) is kept: nothing is added, cut or changed.
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LSK = "mycap.settings";
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
const STYLES = {
  tiktok: { name: "Plain TikTok text", y: 0.19 },
  box: { name: "White on black box", y: 0.62 },
  outline: { name: "White with black outline", y: 0.6 },
};

// draws the caption onto a canvas context of size W x H (same look as the Lil Jig memes)
export function drawCaption(g, W, H, text, { style = "tiktok", y = 0.19, size = 1 } = {}) {
  text = String(text || "").trim(); if (!text) return;
  const wrap = (t, maxW) => {
    const out = [];
    for (const para of t.split(/\n/)) {
      const words = para.split(/\s+/).filter(Boolean); let line = "";
      for (const w of words) { const tl = line ? line + " " + w : w; if (g.measureText(tl).width > maxW && line) { out.push(line); line = w; } else line = tl; }
      if (line) out.push(line);
    }
    return out;
  };
  const base = Math.min(W, H * 0.5625);   // keeps text the same size on landscape and square videos
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (style === "box") {
    const fs = Math.round(base * 0.062 * size), lh = fs * 1.36, pad = fs * 0.36, r = fs * 0.2;
    g.font = `500 ${fs}px "TikTok Sans", Poppins, ${EMOJI}, sans-serif`;
    const L = wrap(text, W * 0.82), y0 = H * y - ((L.length - 1) * lh) / 2;
    g.fillStyle = "#000";
    L.forEach((l, k) => { const w = g.measureText(l).width + pad * 2, yy = y0 + k * lh; g.beginPath(); g.roundRect(W / 2 - w / 2, yy - lh / 2 - 0.5, w, lh + 1, r); g.fill(); });
    g.fillStyle = "#fff"; L.forEach((l, k) => g.fillText(l, W / 2, y0 + k * lh + fs * 0.04));
  } else if (style === "outline") {
    const fs = Math.round(base * 0.068 * size), lh = fs * 1.2;
    g.font = `600 ${fs}px Poppins, "Segoe UI", ${EMOJI}, sans-serif`;
    const L = wrap(text, W * 0.8), y0 = H * y - ((L.length - 1) * lh) / 2;
    g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = fs * 0.25; g.shadowOffsetY = fs * 0.06;
    g.lineWidth = fs * 0.13; g.strokeStyle = "#000"; L.forEach((l, k) => g.strokeText(l, W / 2, y0 + k * lh));
    g.shadowColor = "transparent"; g.fillStyle = "#fff"; L.forEach((l, k) => g.fillText(l, W / 2, y0 + k * lh));
  } else {
    const fs = Math.round(base * 0.06 * size), lh = fs * 1.22;
    g.font = `500 ${fs}px "TikTok Sans", Poppins, ${EMOJI}, sans-serif`;
    const L = wrap(text, W * 0.84), y0 = H * y - ((L.length - 1) * lh) / 2;
    g.shadowColor = "rgba(0,0,0,0.75)"; g.shadowBlur = fs * 0.22; g.shadowOffsetY = fs * 0.04;
    g.lineWidth = fs * 0.12; g.strokeStyle = "rgba(0,0,0,0.85)"; L.forEach((l, k) => g.strokeText(l, W / 2, y0 + k * lh));
    g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = "#fff"; L.forEach((l, k) => g.fillText(l, W / 2, y0 + k * lh));
  }
  g.restore();
}

export function setupMyCaption(root, { getCaptions } = {}) {
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(LSK) || "{}"); } catch {}
  const st = { style: saved.style || "tiktok", y: saved.y ?? STYLES[saved.style || "tiktok"].y, size: saved.size || 1, text: saved.text || "" };
  let file = null, url = null, busy = null;
  root.innerHTML = `
    <div class="field">
      <p class="label">1. Your video</p>
      <div class="jigpick" id="capPresets">
        <button data-v="neighborhood"><img src="vids/neighborhood.jpg" alt=""><b>Neighborhood</b><span>Street dance · 5.6s</span></button>
        <button data-v="indoor"><img src="vids/indoor.jpg" alt=""><b>Indoor duo</b><span>Two dancers inside · 5.3s</span></button>
        <button data-v="holiday"><img src="vids/holiday.jpg" alt=""><b>Holiday</b><span>Christmas scene · 6.6s</span></button>
      </div>
      <p class="hint" style="margin:10px 0">Pick one of your dances above, or upload a new one:</p>
      <label class="capdrop" id="capDrop"><input type="file" id="capFile" accept="video/*" hidden>
        <b>📁 Choose your dance video</b><span>or drop it here · MP4 or MOV · its music stays exactly as it is</span></label>
    </div>
    <div id="capWork" class="hidden">
      <div class="capgrid">
        <div class="capprev"><video id="capVid" playsinline controls loop></video><canvas id="capOver"></canvas></div>
        <div>
          <div class="field"><p class="label">2. Caption</p>
            <textarea id="capText" maxlength="300" placeholder="When … so you hit a lil jig to …" style="min-height:96px"></textarea>
            <div class="row" style="gap:8px;margin-top:8px"><button class="btn small" id="capIdeas">💡 Use one of my lil jig captions</button></div>
            <div id="capPick" class="cappick hidden"></div>
          </div>
          <div class="field"><p class="label">3. Look</p>
            <select class="text" id="capStyle">${Object.entries(STYLES).map(([k, s]) => `<option value="${k}">${s.name}</option>`).join("")}</select>
            <label class="caprange">Height <input type="range" id="capY" min="0.06" max="0.94" step="0.01"></label>
            <label class="caprange">Size <input type="range" id="capSize" min="0.6" max="1.6" step="0.05"></label>
            <p class="hint">Drag the caption up or down right on the video too.</p>
          </div>
          <div class="go" style="margin-top:6px">
            <button class="btn primary" id="capGo">🎬 Add caption & export</button>
            <button class="btn hidden" id="capStop">Stop</button>
            <button class="btn ghost" id="capNew">Use another video</button>
          </div>
          <div class="barwrap hidden" id="capBarWrap"><div class="bar" id="capBar"></div></div>
          <p class="hint" id="capHint"></p>
          <div id="capErr" class="err hidden"></div>
        </div>
      </div>
      <div id="capOut" class="capout"></div>
    </div>`;
  const vid = $("#capVid", root), over = $("#capOver", root), og = over.getContext("2d");
  $("#capText", root).value = st.text; $("#capStyle", root).value = st.style; $("#capY", root).value = st.y; $("#capSize", root).value = st.size;
  const save = () => { try { localStorage.setItem(LSK, JSON.stringify(st)); } catch {} };
  const err = (m) => { const e = $("#capErr", root); e.textContent = m || ""; e.classList.toggle("hidden", !m); };

  // live preview: the caption is drawn on a see-through canvas laid over the video
  function paint() {
    const r = vid.getBoundingClientRect(); if (!vid.videoWidth || !r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(vid.videoWidth), H = Math.round(vid.videoHeight);
    const sc = Math.min(r.width / W, r.height / H), w = W * sc, h = H * sc;   // the area the picture fills inside the player
    over.style.width = `${w}px`; over.style.height = `${h}px`; over.style.left = `${(r.width - w) / 2}px`; over.style.top = `${(r.height - h) / 2}px`;
    over.width = Math.round(w * dpr); over.height = Math.round(h * dpr);
    og.clearRect(0, 0, over.width, over.height); drawCaption(og, over.width, over.height, st.text, st);
  }
  document.fonts?.load?.('500 20px "TikTok Sans"').then(paint).catch(() => {});
  document.fonts?.load?.("600 20px Poppins").then(paint).catch(() => {});
  new ResizeObserver(paint).observe(vid);
  vid.addEventListener("loadedmetadata", paint);
  const upd = () => { st.text = $("#capText", root).value; st.style = $("#capStyle", root).value; st.y = Number($("#capY", root).value); st.size = Number($("#capSize", root).value); save(); paint(); };
  $("#capText", root).oninput = upd; $("#capY", root).oninput = upd; $("#capSize", root).oninput = upd;
  $("#capStyle", root).onchange = () => { $("#capY", root).value = STYLES[$("#capStyle", root).value].y; upd(); };
  // drag the caption on the video
  let drag = false;
  const dragTo = (e) => { const r = over.getBoundingClientRect(); st.y = Math.min(0.94, Math.max(0.06, (e.clientY - r.top) / r.height)); $("#capY", root).value = st.y; save(); paint(); };
  over.addEventListener("pointerdown", (e) => { drag = true; over.setPointerCapture(e.pointerId); dragTo(e); });
  over.addEventListener("pointermove", (e) => { if (drag) dragTo(e); });
  over.addEventListener("pointerup", () => { drag = false; });

  $("#capIdeas", root).onclick = () => {
    const box = $("#capPick", root), list = (getCaptions?.() || []).filter(Boolean);
    if (!list.length) { box.innerHTML = `<p class="hint">No lil jig captions yet. Open 🕺 Lil Jig and press "Give me lil jig memes" first, or type your own.</p>`; box.classList.remove("hidden"); return; }
    box.innerHTML = list.slice(0, 30).map((c, i) => `<button data-i="${i}">${esc(c)}</button>`).join("");
    box.classList.toggle("hidden");
    box.querySelectorAll("button").forEach((b) => (b.onclick = () => { $("#capText", root).value = list[Number(b.dataset.i)]; box.classList.add("hidden"); upd(); }));
  };

  function load(f) {
    if (!f || !/^video\//.test(f.type) && !/\.(mp4|mov|m4v|webm)$/i.test(f.name)) { err("That isn't a video file."); return; }
    err(""); file = f; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f);
    vid.src = url; $("#capWork", root).classList.remove("hidden"); $("#capDrop", root).classList.add("hidden"); $("#capPresets", root).classList.add("hidden"); $("#capOut", root).innerHTML = ""; $("#capHint", root).textContent = "";
  }
  root.querySelectorAll("#capPresets button").forEach((b) => (b.onclick = async () => {
    b.disabled = true;
    try { const r = await fetch(`vids/${b.dataset.v}.mp4`); const bl = await r.blob(); load(new File([bl], `${b.dataset.v}.mp4`, { type: "video/mp4" })); }
    catch { err("Couldn't load that video. Check your connection."); } finally { b.disabled = false; }
  }));
  $("#capFile", root).onchange = (e) => load(e.target.files[0]);
  const drop = $("#capDrop", root);
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("on"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("on"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("on"); load(e.dataTransfer.files[0]); });
  $("#capNew", root).onclick = () => { if (busy) return; vid.pause(); vid.removeAttribute("src"); vid.load(); file = null; $("#capFile", root).value = ""; $("#capWork", root).classList.add("hidden"); $("#capDrop", root).classList.remove("hidden"); $("#capPresets", root).classList.remove("hidden"); };
  $("#capStop", root).onclick = () => { if (busy) busy.cancelled = true; };

  // ---------- export
  const yieldUI = () => new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
  const hint = (t) => ($("#capHint", root).textContent = t);
  async function detectFps(v) {   // watch a moment of playback to learn the video's frame rate
    if (!v.requestVideoFrameCallback) return 30;
    const times = []; v.muted = true; v.currentTime = 0;
    await new Promise((r) => v.addEventListener("seeked", r, { once: true }));
    await new Promise((res) => {
      const stop = setTimeout(res, 1500);
      const cb = (_, m) => { times.push(m.mediaTime); if (times.length >= 14) { clearTimeout(stop); res(); } else v.requestVideoFrameCallback(cb); };
      v.requestVideoFrameCallback(cb); v.play().catch(res);
    });
    v.pause();
    const d = []; for (let i = 1; i < times.length; i++) { const x = times[i] - times[i - 1]; if (x > 0.005) d.push(x); }
    if (d.length < 4) return 30;
    d.sort((a, b) => a - b); const f = 1 / d[Math.floor(d.length / 2)];
    return [24, 25, 30, 48, 50, 60].reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a), 30);
  }
  function outSize(w, h) {   // keep the size, but no side over 1920 and both even (encoders need even sizes)
    const s = Math.min(1, 1920 / Math.max(w, h)); return [Math.round((w * s) / 2) * 2, Math.round((h * s) / 2) * 2];
  }
  async function exportFrames() {
    const { Muxer, ArrayBufferTarget } = await import("./lib/mp4-muxer.mjs");
    const ev = document.createElement("video"); ev.muted = true; ev.playsInline = true; ev.preload = "auto"; ev.src = url;
    await new Promise((res, rej) => { ev.onloadeddata = res; ev.onerror = () => rej(new Error("This browser can't open that video file.")); });
    const [W, H] = outSize(ev.videoWidth, ev.videoHeight), dur = ev.duration;
    hint("Checking the frame rate…");
    const fps = await detectFps(ev), N = Math.max(1, Math.round(dur * fps));
    let vcfg = null;
    for (const codec of ["avc1.640034", "avc1.640032", "avc1.640028", "avc1.4d4028", "avc1.42e01f"]) for (const hw of ["prefer-hardware", "no-preference"]) {
      const c = { codec, width: W, height: H, bitrate: Math.round(W * H * fps * 0.22), framerate: fps, hardwareAcceleration: hw, avc: { format: "avc" } };
      try { if (!vcfg && (await VideoEncoder.isConfigSupported(c)).supported) vcfg = c; } catch {}
    }
    if (!vcfg) throw new Error("NO_WEBCODECS");
    // the sound, taken straight from your file
    hint("Reading the sound…");
    let mix = null;
    try { const buf = await file.arrayBuffer(); mix = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(buf); } catch { mix = null; }
    let acfg = null, aMux = null;
    if (mix) for (const [c, m] of [[{ codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 256000 }, "aac"], [{ codec: "opus", sampleRate: 48000, numberOfChannels: 2, bitrate: 256000 }, "opus"]]) {
      try { if (!acfg && window.AudioEncoder && (await AudioEncoder.isConfigSupported(c)).supported) { acfg = c; aMux = m; } } catch {}
    }
    if (mix && !acfg) throw new Error("NO_WEBCODECS");   // would lose the music: use live recording instead
    const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: "avc", width: W, height: H, frameRate: fps },
      ...(acfg ? { audio: { codec: aMux, numberOfChannels: 2, sampleRate: 48000 } } : {}), fastStart: "in-memory", firstTimestampBehavior: "offset" });
    let encErr = null;
    if (acfg) {
      const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => (encErr = e) });
      aenc.configure(acfg);
      const L = mix.getChannelData(0), R = mix.numberOfChannels > 1 ? mix.getChannelData(1) : L, end = Math.min(mix.length, Math.ceil(dur * 48000));
      for (let i = 0; i < end; i += 1024) {
        const n = Math.min(1024, end - i), data = new Float32Array(n * 2);
        data.set(L.subarray(i, i + n), 0); data.set(R.subarray(i, i + n), n);
        const ad = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((i / 48000) * 1e6), data });
        aenc.encode(ad); ad.close();
      }
      await aenc.flush(); aenc.close();
    }
    const cv = new OffscreenCanvas(W, H), g = cv.getContext("2d");
    const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => (encErr = e) });
    venc.configure(vcfg);
    const seek = (t) => new Promise((res) => { if (Math.abs(ev.currentTime - t) < 1e-4) return res(); const f = () => { ev.removeEventListener("seeked", f); res(); }; ev.addEventListener("seeked", f); setTimeout(f, 2000); ev.currentTime = t; });
    const t0 = performance.now();
    for (let n = 0; n < N; n++) {
      if (busy.cancelled) { try { venc.close(); } catch {} throw new Error("STOPPED"); }
      if (encErr) throw encErr;
      await seek(Math.min((n + 0.5) / fps, dur - 0.001));   // middle of each frame, so every original frame is used once
      g.drawImage(ev, 0, 0, W, H);
      drawCaption(g, W, H, st.text, st);
      const vf = new VideoFrame(cv, { timestamp: Math.round((n * 1e6) / fps), duration: Math.round(1e6 / fps) });
      venc.encode(vf, { keyFrame: n % (fps * 2) === 0 }); vf.close();
      while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 5));
      if (n % 3 === 0) {
        const rate = (n + 1) / Math.max((performance.now() - t0) / 1000, 0.001);
        $("#capBar", root).style.width = `${((n + 1) / N) * 100}%`;
        hint(`Frame ${n + 1} of ${N} · about ${Math.ceil((N - n - 1) / Math.max(rate, 0.1))}s left. Keep this tab open.`);
        await yieldUI();
      }
    }
    await venc.flush(); venc.close();
    if (encErr) throw encErr;
    muxer.finalize();
    return { blob: new Blob([muxer.target.buffer], { type: "video/mp4" }), ext: "mp4", silent: !acfg };
  }
  // fallback for browsers without frame-by-frame encoding: play the video once and record it with the caption
  async function exportRealtime() {
    const mime = ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"', "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => window.MediaRecorder?.isTypeSupported?.(m));
    if (!mime) throw new Error("This browser can't make videos. Use Chrome or Edge on a computer.");
    const ev = document.createElement("video"); ev.playsInline = true; ev.src = url; ev.crossOrigin = "anonymous";
    await new Promise((res, rej) => { ev.onloadeddata = res; ev.onerror = () => rej(new Error("This browser can't open that video file.")); });
    const [W, H] = outSize(ev.videoWidth, ev.videoHeight), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    const ac = new AudioContext(); await ac.resume();
    const src = ac.createMediaElementSource(ev), dest = ac.createMediaStreamDestination(); src.connect(dest);
    const stream = new MediaStream([...cv.captureStream(60).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10e6, audioBitsPerSecond: 256e3 }), parts = [];
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const stopped = new Promise((r) => (rec.onstop = r));
    const frame = () => { g.drawImage(ev, 0, 0, W, H); drawCaption(g, W, H, st.text, st); };
    frame(); rec.start(500);
    await new Promise((res) => {
      const tick = () => { frame(); $("#capBar", root).style.width = `${(ev.currentTime / ev.duration) * 100}%`; hint(`Recording ${ev.currentTime.toFixed(1)}s of ${ev.duration.toFixed(1)}s. Keep this tab open and in front.`);
        if (busy.cancelled || ev.ended) return res(); ev.requestVideoFrameCallback ? ev.requestVideoFrameCallback(tick) : requestAnimationFrame(tick); };
      ev.play().then(tick, res);
    });
    frame(); await new Promise((r) => setTimeout(r, 200)); rec.stop(); await stopped; stream.getTracks().forEach((t) => t.stop()); ac.close();
    if (busy.cancelled) throw new Error("STOPPED");
    const type = mime.split(";")[0];
    return { blob: new Blob(parts, { type }), ext: type.includes("mp4") ? "mp4" : "webm", silent: false };
  }
  $("#capGo", root).onclick = async () => {
    if (busy || !file) return;
    upd(); err("");
    if (!st.text.trim()) { err("Type a caption first."); return; }
    busy = { cancelled: false }; vid.pause();
    $("#capGo", root).disabled = true; $("#capStop", root).classList.remove("hidden"); $("#capBarWrap", root).classList.remove("hidden"); $("#capBar", root).style.width = "0"; $("#capOut", root).innerHTML = "";
    try {
      await document.fonts?.ready;
      let r;
      try { r = window.VideoEncoder && window.VideoFrame ? await exportFrames() : null; }
      catch (e) { if (e.message !== "NO_WEBCODECS") throw e; r = null; }
      if (!r) r = await exportRealtime();
      const out = URL.createObjectURL(r.blob);
      const name = `${(st.text.replace(/[^\w\- ]+/g, "").trim().split(/\s+/).slice(0, 6).join(" ") || "video")} - captioned.${r.ext}`;
      $("#capOut", root).innerHTML = `<video src="${out}" controls playsinline class="vresult"></video>
        <a class="btn primary" href="${out}" download="${esc(name)}">⬇️ Download ${r.ext.toUpperCase()} (${(r.blob.size / 1e6).toFixed(1)} MB)</a>`;
      hint(r.silent ? "Done. Your video had no sound, so the export has none either." : "Done. Same video and the same music, with your caption on top.");
    } catch (e) {
      if (e.message === "STOPPED") hint("Export stopped."); else err(`Export failed: ${e.message || e}`);
    } finally {
      busy = null; $("#capGo", root).disabled = false; $("#capStop", root).classList.add("hidden"); $("#capBarWrap", root).classList.add("hidden");
    }
  };
}
