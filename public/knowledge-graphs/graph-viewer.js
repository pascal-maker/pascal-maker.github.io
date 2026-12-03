/* Repository map viewer for pascal-maker.github.io.
 * Data: pascal-maker-repos.json, produced by scripts/graphify/build_site_graph.py from Graphify output.
 * Plain canvas + DOM, no dependencies. */
(function () {
  "use strict";

  const canvas = document.getElementById("graph");
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const panel = $("panel");
  const details = $("details");
  const tip = $("tip");
  const searchInput = $("search");
  const resultsEl = $("results");
  const isMobile = () => window.innerWidth <= 760;

  let data;
  let byId = new Map();
  let adjacency = new Map();
  let repoColor = new Map();
  let repoLabel = new Map();
  let searchIndex = [];

  const cam = { x: 0, y: 0, k: 0.3 };
  let fitK = 0.3;
  let anim = null;
  let width = 0;
  let height = 0;
  let dirty = true;

  let selected = null;
  let hovered = null;
  let focusSet = null;
  let isolated = null;
  const trail = [];
  let activeResult = 0;
  let currentResults = [];

  // ---------- helpers ----------
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  function colorOf(n) {
    return n.kind === "library" ? "#e2e8f0" : repoColor.get(n.repo) || "#94a3b8";
  }

  function baseRadius(n) {
    if (n.kind === "repo") return Math.min(22, 11 + Math.sqrt(n.files) * 0.9);
    if (n.kind === "library") return Math.min(13, 4.5 + Math.sqrt(n.files) * 0.9);
    return Math.min(9, 2.6 + Math.sqrt(n.degree) * 0.85);
  }

  const zoomFactor = () => clamp(Math.sqrt(cam.k / fitK), 0.75, 2.6);
  const toScreen = (n) => ({ x: width / 2 + (n.x - cam.x) * cam.k, y: height / 2 + (n.y - cam.y) * cam.k });
  const toWorld = (sx, sy) => ({ x: (sx - width / 2) / cam.k + cam.x, y: (sy - height / 2) / cam.k + cam.y });

  function isVisible(n) {
    if (!isolated) return true;
    if (n.kind === "library") return (adjacency.get(n.id) || []).some((e) => byId.get(e.id).repo === isolated);
    return n.repo === isolated;
  }

  const neighbors = (id) => adjacency.get(id) || [];
  const nodesOf = (kind) => data.nodes.filter((n) => n.kind === kind);
  const filesOfRepo = (repo) => data.nodes.filter((n) => n.kind === "file" && n.repo === repo);

  function librariesOfRepo(repo) {
    const counts = new Map();
    for (const f of filesOfRepo(repo)) {
      for (const e of neighbors(f.id)) {
        if (e.kind === "library") counts.set(e.id, (counts.get(e.id) || 0) + 1);
      }
    }
    return [...counts].map(([id, c]) => ({ node: byId.get(id), count: c })).sort((a, b) => b.count - a.count);
  }

  function focusFor(n) {
    const set = new Set([n.id]);
    if (n.kind === "repo") {
      for (const f of filesOfRepo(n.repo)) {
        set.add(f.id);
        for (const e of neighbors(f.id)) if (e.kind === "library") set.add(e.id);
      }
    } else if (n.kind === "library") {
      for (const e of neighbors(n.id)) {
        set.add(e.id);
        set.add("repo::" + byId.get(e.id).repo);
      }
    } else {
      for (const e of neighbors(n.id)) set.add(e.id);
    }
    return set;
  }

  // ---------- data ----------
  async function load() {
    const res = await fetch("pascal-maker-repos.json");
    data = await res.json();
    byId = new Map(data.nodes.map((n) => [n.id, n]));
    repoColor = new Map(data.repos.map((r) => [r.key, r.color]));
    repoLabel = new Map(data.repos.map((r) => [r.key, r.label]));
    for (const l of data.links) {
      if (!adjacency.has(l.source)) adjacency.set(l.source, []);
      if (!adjacency.has(l.target)) adjacency.set(l.target, []);
      adjacency.get(l.source).push({ id: l.target, kind: l.kind, weight: l.weight });
      adjacency.get(l.target).push({ id: l.source, kind: l.kind, weight: l.weight });
    }
    for (const n of data.nodes) n.r = baseRadius(n);

    for (const n of data.nodes) {
      const sub = n.kind === "file" ? repoLabel.get(n.repo) + " · " + n.path : n.kind === "repo" ? "Repository" : "Shared library · " + n.repos.length + " repos";
      searchIndex.push({ id: n.id, text: n.label.toLowerCase(), extra: (n.path || "").toLowerCase(), label: n.label, sub, kind: n.kind, rank: n.kind === "repo" ? 0 : n.kind === "library" ? 1 : 2 });
      if (n.kind === "file") {
        for (const s of n.symbols) {
          searchIndex.push({ id: n.id, text: s.toLowerCase(), extra: "", label: s, sub: "in " + n.label + " · " + repoLabel.get(n.repo), kind: "symbol", rank: 3 });
        }
      }
    }

    const s = data.stats;
    $("summary").textContent = s.repos + " repositories, " + s.files + " files and " + s.libraries + " shared libraries in one connected graph. Click anything to see how it connects.";
    renderLegend();
    $("loading").remove();
    resize();
    fit(false);
    const fromHash = decodeURIComponent(location.hash.slice(1));
    if (fromHash && byId.has(fromHash)) select(byId.get(fromHash));
  }

  // ---------- rendering ----------
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const g = ctx.createRadialGradient(width * 0.5, height * 0.45, 0, width * 0.5, height * 0.45, Math.max(width, height) * 0.75);
    g.addColorStop(0, "#0d1420");
    g.addColorStop(1, "#070a0f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    if (!data) return;

    const zf = zoomFactor();
    const focus = focusSet || (hovered ? focusFor(hovered) : null);
    const pos = new Map();
    for (const n of data.nodes) if (isVisible(n)) pos.set(n.id, toScreen(n));

    // edges
    ctx.lineCap = "round";
    for (const l of data.links) {
      const a = pos.get(l.source);
      const b = pos.get(l.target);
      if (!a || !b) continue;
      const src = byId.get(l.source);
      const tgt = byId.get(l.target);
      const anchor = focus && (selected || hovered);
      const touches = anchor && (l.source === anchor.id || l.target === anchor.id || (anchor.kind === "repo" && focus.has(l.source) && focus.has(l.target)));
      let alpha = l.kind === "contains" ? 0.08 : l.kind === "code" ? 0.16 : 0.07;
      let lw = l.kind === "code" ? 0.8 : 0.6;
      if (focus) {
        alpha = touches ? (l.kind === "contains" ? 0.35 : 0.7) : 0.025;
        lw = touches ? 1.4 : 0.5;
      }
      ctx.strokeStyle = l.kind === "library" ? rgba("#cbd5e1", alpha) : rgba(colorOf(src.kind === "library" ? tgt : src), alpha);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // nodes (files first, hubs on top)
    const order = [...data.nodes].filter((n) => pos.has(n.id)).sort((a, b) => (a.kind === "file" ? 0 : a.kind === "library" ? 1 : 2) - (b.kind === "file" ? 0 : b.kind === "library" ? 1 : 2));
    for (const n of order) {
      const p = pos.get(n.id);
      const r = n.r * zf;
      if (p.x < -40 || p.y < -40 || p.x > width + 40 || p.y > height + 40) continue;
      const dim = focus && !focus.has(n.id);
      const c = colorOf(n);
      ctx.globalAlpha = dim ? 0.13 : 1;
      if (n.kind === "repo") {
        ctx.fillStyle = rgba(c, 0.16);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (n.kind === "library") {
        ctx.fillStyle = "#0b1018";
        ctx.strokeStyle = c;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (selected === n || hovered === n) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 3.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    drawLabels(order, pos, focus, zf);
  }

  function drawLabels(order, pos, focus, zf) {
    const candidates = [];
    for (const n of order) {
      const isAnchor = n === selected || n === hovered;
      const inFocus = focus && focus.has(n.id);
      let priority = -1;
      if (isAnchor) priority = 1000;
      else if (n.kind === "repo") priority = focus && !inFocus ? -1 : 500;
      else if (n.kind === "library" && (inFocus || (!focus && zf > 1.05))) priority = 200 + n.files;
      else if (n.kind === "file" && (inFocus || (!focus && zf > 1.9))) priority = (inFocus ? 100 : 0) + n.degree;
      if (priority >= 0) candidates.push({ n, priority });
    }
    candidates.sort((a, b) => b.priority - a.priority);
    const placed = [];
    const maxFileLabels = focus && focus.size > 60 ? 18 : 60;
    let fileLabels = 0;
    const overlaps = (box) => placed.some((b) => box.x < b.x + b.w && box.x + box.w > b.x && box.y < b.y + b.h && box.y + box.h > b.y);
    for (const { n } of candidates) {
      if (n.kind === "file" && ++fileLabels > maxFileLabels) continue;
      const p = pos.get(n.id);
      const r = n.r * zf;
      const size = n.kind === "repo" ? 13 : n.kind === "library" ? 11.5 : 11;
      ctx.font = (n.kind === "repo" ? "600 " : n.kind === "library" ? "500 " : "400 ") + size + "px ui-sans-serif, system-ui, -apple-system, sans-serif";
      const text = n.label;
      const w = ctx.measureText(text).width;
      const x = p.x - w / 2;
      let y = p.y + r + size + 3;
      let box = { x: x - 3, y: y - size, w: w + 6, h: size + 5 };
      const forced = n === selected || n === hovered;
      if (!forced && overlaps(box)) {
        if (n.kind !== "repo") continue;
        y = p.y - r * (n.kind === "repo" ? 1.9 : 1) - 6; // try above the node
        box = { x: x - 3, y: y - size, w: w + 6, h: size + 5 };
        if (overlaps(box)) continue;
      }
      placed.push(box);
      ctx.lineJoin = "round";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(7,10,15,0.9)";
      ctx.strokeText(text, x, y);
      ctx.fillStyle = n.kind === "repo" ? colorOf(n) : n.kind === "library" ? "#f1f5f9" : "#cbd5e1";
      ctx.fillText(text, x, y);
    }
  }

  function loop(t) {
    if (anim) {
      const k = clamp((t - anim.start) / anim.duration, 0, 1);
      const e = ease(k);
      cam.x = anim.from.x + (anim.to.x - anim.from.x) * e;
      cam.y = anim.from.y + (anim.to.y - anim.from.y) * e;
      cam.k = anim.from.k * Math.pow(anim.to.k / anim.from.k, e);
      if (k >= 1) anim = null;
      dirty = true;
    }
    if (dirty) {
      draw();
      dirty = false;
    }
    requestAnimationFrame(loop);
  }

  // ---------- camera ----------
  function flyTo(target, animate = true) {
    if (!animate) {
      Object.assign(cam, target);
      dirty = true;
      return;
    }
    anim = { from: { ...cam }, to: target, start: performance.now(), duration: 550 };
  }

  function boundsFor(ids) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const id of ids) {
      const n = byId.get(id);
      if (!n || !isVisible(n)) continue;
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y);
    }
    return { minX, minY, maxX, maxY };
  }

  function viewport() {
    // usable area, leaving room for whichever panels are actually on screen
    const intro = $("intro").getBoundingClientRect();
    const open = panel.classList.contains("open");
    if (isMobile()) return { left: 0, right: 0, top: intro.height ? intro.bottom + 10 : 20, bottom: open ? height * 0.55 + 20 : 60 };
    return { left: intro.width ? intro.right + 16 : 30, right: open ? 392 : 70, top: 30, bottom: 70 };
  }

  function frame(ids, animate = true, maxK = 3) {
    const b = boundsFor(ids);
    if (!isFinite(b.minX)) return;
    const vp = viewport();
    const w = Math.max(120, width - vp.left - vp.right);
    const h = Math.max(120, height - vp.top - vp.bottom);
    const k = clamp(Math.min(w / Math.max(60, b.maxX - b.minX), h / Math.max(60, b.maxY - b.minY)) * 0.85, 0.05, maxK);
    const cx = (b.minX + b.maxX) / 2 - (vp.left - vp.right) / 2 / k;
    const cy = (b.minY + b.maxY) / 2 - (vp.top - vp.bottom) / 2 / k;
    flyTo({ x: cx, y: cy, k }, animate);
  }

  function fit(animate = true) {
    const ids = data.nodes.filter(isVisible).map((n) => n.id);
    const vp = viewport();
    const w = Math.max(120, width - vp.left - vp.right);
    const h = Math.max(120, height - vp.top - vp.bottom);
    const b = boundsFor(ids);
    fitK = clamp(Math.min(w / Math.max(60, b.maxX - b.minX), h / Math.max(60, b.maxY - b.minY)) * 0.85, 0.02, 3);
    frame(ids, animate, 3);
  }

  function zoomAt(sx, sy, factor) {
    anim = null;
    const before = toWorld(sx, sy);
    cam.k = clamp(cam.k * factor, fitK * 0.4, fitK * 14);
    const after = toWorld(sx, sy);
    cam.x += before.x - after.x;
    cam.y += before.y - after.y;
    dirty = true;
  }

  // ---------- selection & details ----------
  function select(n, opts = {}) {
    if (!n) return;
    if (opts.push !== false && selected && selected !== n) trail.push(selected.id);
    selected = n;
    focusSet = focusFor(n);
    renderDetails(n);
    panel.classList.add("open");
    $("back").disabled = trail.length === 0;
    window.history.replaceState(null, "", "#" + encodeURIComponent(n.id));
    hideTip();
    frame([...focusSet], true, fitK * 5);
    dirty = true;
  }

  function clearSelection() {
    selected = null;
    focusSet = null;
    panel.classList.remove("open");
    window.history.replaceState(null, "", location.pathname);
    dirty = true;
  }

  const dotHtml = (n) => '<span class="dot' + (n.kind === "library" ? " lib" : "") + '" style="background:' + colorOf(n) + '"></span>';

  function itemHtml(n, meta, count) {
    return '<button class="item" type="button" data-id="' + esc(n.id) + '">' + dotHtml(n) + "<span><b>" + esc(n.label) + "</b>" + (meta ? "<small>" + esc(meta) + "</small>" : "") + "</span>" + (count !== undefined ? "<em>" + esc(count) + "</em>" : "<em></em>") + "</button>";
  }

  function chipHtml(n, extra) {
    return '<button class="chip" type="button" data-id="' + esc(n.id) + '">' + dotHtml(n) + esc(n.label) + (extra ? " <small>" + esc(extra) + "</small>" : "") + "</button>";
  }

  const ghIcon = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.88.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';

  function ghLink(url, text) {
    return url ? '<a class="gh" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + ghIcon + esc(text) + "</a>" : '<p class="more">Private repository, source not public.</p>';
  }

  function renderDetails(n) {
    let html = "";
    if (n.kind === "repo") {
      const files = filesOfRepo(n.repo);
      const libs = librariesOfRepo(n.repo);
      const symbols = files.reduce((s, f) => s + f.symbolCount, 0);
      const shared = new Map();
      for (const { node: lib } of libs) {
        for (const r of lib.repos) if (r !== n.repo) shared.set(r, (shared.get(r) || 0) + 1);
      }
      const related = [...shared].sort((a, b) => b[1] - a[1]);
      const top = [...files].sort((a, b) => b.degree - a.degree).slice(0, 8);
      html =
        '<span class="kind">' + dotHtml(n) + "Repository</span><h2>" + esc(n.label) + '</h2><p class="desc">' + esc(n.description) + "</p>" +
        '<div class="stats"><div class="stat"><b>' + files.length + '</b><span>files</span></div><div class="stat"><b>' + symbols.toLocaleString("en-US") + '</b><span>functions &amp; classes</span></div><div class="stat"><b>' + libs.length + "</b><span>shared libs</span></div></div>" +
        ghLink(n.url, "View on GitHub") +
        ' <button class="gh" type="button" id="isolate">' + (isolated === n.repo ? "Show all repos" : "Show only this repo") + "</button>" +
        (related.length ? '<div class="section"><span class="label">Connected repositories</span><div class="list">' + related.map(([r, c]) => itemHtml(byId.get("repo::" + r), c + " shared " + (c === 1 ? "library" : "libraries"))).join("") + "</div></div>" : "") +
        (libs.length ? '<div class="section"><span class="label">Shared libraries</span><div class="chips">' + libs.map((l) => chipHtml(l.node, l.count)).join("") + "</div></div>" : "") +
        '<div class="section"><span class="label">Most connected files</span><div class="list">' + top.map((f) => itemHtml(f, f.path, f.degree)).join("") + "</div></div>";
    } else if (n.kind === "library") {
      const users = neighbors(n.id).map((e) => byId.get(e.id));
      const perRepo = new Map();
      for (const f of users) perRepo.set(f.repo, (perRepo.get(f.repo) || 0) + 1);
      html =
        '<span class="kind">' + dotHtml(n) + "Shared library</span><h2>" + esc(n.label) + '</h2><p class="desc">Imported by ' + users.length + " files across " + perRepo.size + " repositories.</p>" +
        '<div class="section"><span class="label">Repositories</span><div class="list">' + [...perRepo].sort((a, b) => b[1] - a[1]).map(([r, c]) => itemHtml(byId.get("repo::" + r), null, c + (c === 1 ? " file" : " files"))).join("") + "</div></div>" +
        '<div class="section"><span class="label">Files</span><div class="list">' + users.sort((a, b) => b.degree - a.degree).slice(0, 14).map((f) => itemHtml(f, repoLabel.get(f.repo))).join("") + "</div>" + (users.length > 14 ? '<p class="more">+' + (users.length - 14) + " more</p>" : "") + "</div>";
    } else {
      const nb = neighbors(n.id);
      const code = nb.filter((e) => e.kind === "code").sort((a, b) => b.weight - a.weight).map((e) => ({ node: byId.get(e.id), w: e.weight }));
      const libs = nb.filter((e) => e.kind === "library").map((e) => byId.get(e.id));
      const repo = byId.get("repo::" + n.repo);
      html =
        '<span class="kind">' + dotHtml(n) + "File</span><h2>" + esc(n.label) + '</h2><p class="path">' + esc(n.path) + "</p>" +
        '<div class="section" style="margin-top:12px"><div class="chips">' + chipHtml(repo) + "</div></div>" +
        ghLink(n.url, "View source") +
        (n.symbols.length ? '<div class="section"><span class="label">Defines (' + n.symbolCount + ')</span><div class="chips">' + n.symbols.map((s) => '<span class="chip static">' + esc(s) + "</span>").join("") + "</div>" + (n.symbolCount > n.symbols.length ? '<p class="more">+' + (n.symbolCount - n.symbols.length) + " more</p>" : "") + "</div>" : "") +
        (code.length ? '<div class="section"><span class="label">Connected files (' + code.length + ')</span><div class="list">' + code.slice(0, 16).map((c) => itemHtml(c.node, c.node.repo === n.repo ? c.node.path : repoLabel.get(c.node.repo) + " · " + c.node.path, c.w)).join("") + "</div>" + (code.length > 16 ? '<p class="more">+' + (code.length - 16) + " more</p>" : "") + "</div>" : '<div class="section"><p class="more">No direct code links to other files.</p></div>') +
        (libs.length ? '<div class="section"><span class="label">Libraries</span><div class="chips">' + libs.map((l) => chipHtml(l, l.repos.length + " repos")).join("") + "</div></div>" : "");
    }
    details.innerHTML = html;
    details.scrollTop = 0;
    panel.scrollTop = 0;
    details.querySelectorAll("[data-id]").forEach((el) => el.addEventListener("click", () => select(byId.get(el.dataset.id))));
    const iso = $("isolate");
    if (iso) iso.addEventListener("click", () => setIsolated(isolated === n.repo ? null : n.repo));
  }

  function setIsolated(repo) {
    isolated = repo;
    renderLegend();
    if (selected) {
      if (!isVisible(selected)) clearSelection();
      else renderDetails(selected);
    }
    fit(true);
    dirty = true;
  }

  function renderLegend() {
    const counts = new Map();
    for (const n of nodesOf("file")) counts.set(n.repo, (counts.get(n.repo) || 0) + 1);
    $("repos").innerHTML = data.repos
      .map((r) => '<button class="repo-row' + (isolated && isolated !== r.key ? " off" : "") + '" type="button" data-id="repo::' + esc(r.key) + '"><span class="dot" style="background:' + r.color + '"></span><span>' + esc(r.label) + "</span><small>" + (counts.get(r.key) || 0) + "</small></button>")
      .join("");
    $("repos").querySelectorAll("[data-id]").forEach((el) =>
      el.addEventListener("click", () => {
        if (isolated && isolated !== el.dataset.id.slice(6)) setIsolated(null);
        select(byId.get(el.dataset.id));
        if (isMobile()) $("intro").classList.remove("expanded");
      })
    );
    $("show-all").style.visibility = isolated ? "visible" : "hidden";
  }

  // ---------- search ----------
  function runSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) {
      resultsEl.classList.remove("open");
      currentResults = [];
      return;
    }
    const seen = new Set();
    currentResults = searchIndex
      .map((e) => {
        const i = e.text.indexOf(q);
        const j = e.extra.indexOf(q);
        if (i < 0 && j < 0) return null;
        return { e, score: (i === 0 ? 0 : i > 0 ? 10 : 20) + e.rank * 3 + Math.min(e.text.length, 40) / 40 };
      })
      .filter(Boolean)
      .sort((a, b) => a.score - b.score)
      .filter(({ e }) => {
        const key = e.id + "|" + e.label;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 12)
      .map((r) => r.e);
    activeResult = 0;
    resultsEl.innerHTML = currentResults.length
      ? currentResults.map((e, i) => '<button class="result' + (i === 0 ? " active" : "") + '" type="button" data-i="' + i + '">' + dotHtml(byId.get(e.id)) + "<span><b>" + esc(e.label) + "</b><small>" + esc(e.kind === "symbol" ? e.sub : e.sub) + "</small></span></button>").join("")
      : '<div class="result" style="cursor:default"><span><small>No matches</small></span></div>';
    resultsEl.classList.add("open");
    resultsEl.querySelectorAll("[data-i]").forEach((el) => el.addEventListener("click", () => pickResult(+el.dataset.i)));
  }

  function pickResult(i) {
    const e = currentResults[i];
    if (!e) return;
    const n = byId.get(e.id);
    if (isolated && !isVisible(n)) setIsolated(null);
    select(n);
    resultsEl.classList.remove("open");
    searchInput.blur();
  }

  // ---------- input ----------
  const pointers = new Map();
  let drag = null;
  let pinch = null;

  function hit(sx, sy) {
    let best = null;
    let bestD = Infinity;
    const zf = zoomFactor();
    for (const n of data.nodes) {
      if (!isVisible(n)) continue;
      const p = toScreen(n);
      const d = Math.hypot(p.x - sx, p.y - sy);
      const reach = n.r * zf + (isMobile() ? 10 : 5);
      const score = d - (n.kind === "repo" ? 4 : 0);
      if (d <= reach && score < bestD) {
        best = n;
        bestD = score;
      }
    }
    return best;
  }

  function showTip(n, sx, sy) {
    const sub = n.kind === "file" ? repoLabel.get(n.repo) + " · " + n.symbolCount + " symbols" : n.kind === "repo" ? n.files + " files · click to explore" : "Shared by " + n.repos.length + " repos";
    tip.innerHTML = esc(n.label) + "<small>" + esc(sub) + "</small>";
    tip.style.left = Math.min(sx + 14, width - 290) + "px";
    tip.style.top = sy + 14 + "px";
    tip.classList.add("show");
  }

  function hideTip() {
    tip.classList.remove("show");
  }

  canvas.addEventListener("pointerdown", (ev) => {
    canvas.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    anim = null;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) };
      drag = null;
    } else {
      drag = { x: ev.clientX, y: ev.clientY, camX: cam.x, camY: cam.y, moved: false };
    }
  });

  canvas.addEventListener("pointermove", (ev) => {
    if (!data) return;
    if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch.d);
      pinch.d = d;
      return;
    }
    if (drag) {
      const dx = ev.clientX - drag.x;
      const dy = ev.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        canvas.classList.add("panning");
        hideTip();
      }
      if (drag.moved) {
        cam.x = drag.camX - dx / cam.k;
        cam.y = drag.camY - dy / cam.k;
        dirty = true;
      }
      return;
    }
    if (ev.pointerType === "touch") return;
    const n = hit(ev.clientX, ev.clientY);
    if (n !== hovered) {
      hovered = n;
      dirty = true;
    }
    canvas.classList.toggle("pointing", !!n);
    if (n) showTip(n, ev.clientX, ev.clientY);
    else hideTip();
  });

  function endPointer(ev) {
    pointers.delete(ev.pointerId);
    if (pinch && pointers.size < 2) {
      pinch = null;
      drag = null;
      return;
    }
    if (drag && !drag.moved && ev.type === "pointerup") {
      const n = hit(ev.clientX, ev.clientY);
      if (n) select(n);
      else if (selected) clearSelection();
    }
    drag = null;
    canvas.classList.remove("panning");
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("pointerleave", () => {
    if (hovered) {
      hovered = null;
      dirty = true;
    }
    hideTip();
  });

  canvas.addEventListener(
    "wheel",
    (ev) => {
      ev.preventDefault();
      const intensity = ev.ctrlKey ? 0.012 : 0.0018;
      zoomAt(ev.clientX, ev.clientY, Math.exp(-ev.deltaY * intensity));
    },
    { passive: false }
  );

  searchInput.addEventListener("input", () => runSearch(searchInput.value));
  searchInput.addEventListener("focus", () => runSearch(searchInput.value));
  searchInput.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      if (!currentResults.length) return;
      activeResult = (activeResult + (ev.key === "ArrowDown" ? 1 : currentResults.length - 1)) % currentResults.length;
      resultsEl.querySelectorAll(".result").forEach((el, i) => el.classList.toggle("active", i === activeResult));
      resultsEl.querySelector(".result.active")?.scrollIntoView({ block: "nearest" });
    } else if (ev.key === "Enter") {
      pickResult(activeResult);
    } else if (ev.key === "Escape") {
      searchInput.value = "";
      runSearch("");
      searchInput.blur();
    }
  });
  document.addEventListener("click", (ev) => {
    if (!resultsEl.contains(ev.target) && ev.target !== searchInput) resultsEl.classList.remove("open");
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "/" && document.activeElement !== searchInput) {
      ev.preventDefault();
      searchInput.focus();
    } else if (ev.key === "Escape" && document.activeElement !== searchInput) {
      clearSelection();
    }
  });

  $("close").addEventListener("click", clearSelection);
  $("back").addEventListener("click", () => {
    const id = trail.pop();
    if (id) select(byId.get(id), { push: false });
  });
  $("fit").addEventListener("click", () => fit(true));
  $("zoom-in").addEventListener("click", () => zoomAt(width / 2, height / 2, 1.4));
  $("zoom-out").addEventListener("click", () => zoomAt(width / 2, height / 2, 1 / 1.4));
  $("show-all").addEventListener("click", () => setIsolated(null));
  $("toggle-legend").addEventListener("click", () => {
    const el = $("intro");
    el.classList.toggle("expanded");
    $("toggle-legend").textContent = el.classList.contains("expanded") ? "Hide repositories" : "Show repositories";
  });
  window.addEventListener("resize", () => {
    resize();
    if (!selected) fit(false);
  });

  requestAnimationFrame(loop);
  load().catch((err) => {
    $("loading").textContent = "Could not load the graph data.";
    console.error(err);
  });
})();
