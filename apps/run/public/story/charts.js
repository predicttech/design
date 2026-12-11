// Research charts for runner-r01-story.html. Inlined as a classic <script> by build_story.mjs, after GSAP and before the
// 3D module. Every chart is plain SVG drawn from the "story-charts" JSON (built from the session's own files), with a
// tooltip on hover, tap and arrow keys, an aria-label carrying its values, and a draw-in on scroll (static under reduced
// motion or without GSAP). The gates in build_story.mjs read this file too, so its words follow the page's rules.
(() => {
  const el = document.getElementById("story-charts");
  if (!el) return;
  const C = JSON.parse(el.textContent);
  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (gsap && ST) gsap.registerPlugin(ST);
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MINUS = "−";
  const f = (v, d = 1) => (v == null || !Number.isFinite(+v) ? "–" : (v < 0 ? MINUS : "") + Math.abs(+v).toFixed(d));
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const lin = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
  const ext = (a) => { const v = a.filter((x) => x != null && Number.isFinite(x)); return [Math.min(...v), Math.max(...v)]; };
  const u = (c) => (c.unit ? ` ${c.unit}` : "");
  const col = (c) => `var(--${c || "ink"})`;
  const tipRow = (k, v, c) => `<span class="tk"><i style="background:${col(c)}"></i>${esc(k)}<b>${v}</b></span>`;
  const path = (xs, ys) => xs.map((x, i) => (ys[i] == null ? "" : `${i && ys[i - 1] != null ? "L" : "M"}${x.toFixed(1)},${ys[i].toFixed(1)}`)).join("");
  const sideOf = (k) => (/^L\b|^Left/.test(k) ? "sym-l" : /^R\b|^Right/.test(k) ? "sym-r" : null);

  // ------------------------------------------------------------ chart types: each returns { svg, hits, aria, legend? }
  // hits: [{ x, y, html }] in viewBox units; an element with data-h="i" lights while hit i shows.
  const T = {};

  T.timeline = (c) => {
    const W = 400, H = 78, X = lin(c.range[0], c.range[1], 8, 392);
    const hits = [];
    let s = "";
    c.blocks.forEach((b, i) => {
      const x0 = X(b.t0), w = Math.max(2, X(b.t1) - x0 - 2);
      s += `<rect class="gx hitel" data-h="${i}" x="${x0.toFixed(1)}" y="14" width="${w.toFixed(1)}" height="24" rx="6" style="fill:${col(b.c)}"/>`;
      if (w > 40) s += `<text class="ax fd" x="${(x0 + w / 2).toFixed(1)}" y="52">${esc(b.k)}</text>`;
      hits.push({ x: x0 + w / 2, y: 26, html: `<b>${esc(b.k)}</b><span class="tk">Minute ${f(b.t0)} to ${f(b.t1)}<b>${f(b.t1 - b.t0)} min</b></span>` });
    });
    for (let t = Math.ceil(c.range[0] / 5) * 5; t <= c.range[1]; t += 5) s += `<line class="gl" x1="${X(t)}" x2="${X(t)}" y1="60" y2="64"/><text class="ax" x="${X(t)}" y="75">${t}</text>`;
    return { W, H, svg: s, hits, aria: `${c.blocks.map((b) => `${b.k}, minute ${f(b.t0)} to ${f(b.t1)}`).join("; ")}` };
  };

  T.mirror = (c) => {
    const rh = 22, H = 30 + c.rows.length * rh + 6, W = 400, mx = c.max || Math.max(...c.rows.flatMap((r) => [r.L, r.R]).filter((v) => v != null)) || 1;
    const g = 52, L = lin(0, mx, 200 - g, 34), R = lin(0, mx, 200 + g, 366); // g: half-gap that fits "Outer lower leg"
    let s = `<text class="ax" x="${200 - g}" y="14" text-anchor="end" style="fill:var(--sym-l)">Left</text><text class="ax" x="${200 + g}" y="14" text-anchor="start" style="fill:var(--sym-r)">Right</text>`;
    const hits = [];
    c.rows.forEach((r, i) => {
      const y = 26 + i * rh;
      s += `<g class="hitel" data-h="${i}"><rect class="hb" x="0" y="${y - 2}" width="400" height="${rh}" rx="6"/>`;
      s += `<text class="ax" x="200" y="${y + 13}">${esc(r.k)}</text>`;
      if (r.L != null) s += `<rect class="gx" data-o="100% 50%" x="${L(r.L).toFixed(1)}" y="${y + 3}" width="${(200 - g - L(r.L)).toFixed(1)}" height="12" rx="4" style="fill:var(--sym-l)"/><text class="vl fd" x="${(L(r.L) - 5).toFixed(1)}" y="${y + 13}" text-anchor="end">${f(r.L, c.d)}</text>`;
      else s += `<text class="vl na" x="${194 - g}" y="${y + 13}" text-anchor="end">–</text>`;
      if (r.R != null) s += `<rect class="gx" x="${200 + g}" y="${y + 3}" width="${(R(r.R) - 200 - g).toFixed(1)}" height="12" rx="4" style="fill:var(--sym-r)"/><text class="vl fd" x="${(R(r.R) + 5).toFixed(1)}" y="${y + 13}" text-anchor="start">${f(r.R, c.d)}</text>`;
      else s += `<text class="vl na" x="${206 + g}" y="${y + 13}" text-anchor="start">–</text>`;
      s += `</g>`;
      hits.push({ x: 200, y: y + 8, html: `<b>${esc(r.name || r.k)}</b>${tipRow("Left", r.L == null ? "not recorded" : f(r.L, c.d) + u(c), "sym-l")}${tipRow("Right", r.R == null ? "not recorded" : f(r.R, c.d) + u(c), "sym-r")}` });
    });
    return { W, H, svg: s, hits, aria: c.rows.map((r) => `${r.k}: left ${r.L == null ? "not recorded" : f(r.L, c.d)}, right ${r.R == null ? "not recorded" : f(r.R, c.d)}${u(c)}`).join("; ") };
  };

  T.hbars = (c) => {
    const rh = 30, W = 400, H = 12 + c.items.length * rh + (c.ref ? 22 : 4);
    const mx = c.max || Math.max(...c.items.map((i) => i.v), c.ref ? c.ref.v : 0) * 1.08;
    const X = lin(0, mx, 132, 318);
    let s = "";
    const hits = [];
    c.items.forEach((it, i) => {
      const y = 10 + i * rh, x0 = it.lo != null ? X(it.lo) : 132, c1 = it.c || sideOf(it.k) || "economy";
      const val = (it.pre || "") + (it.lo != null ? `${f(it.lo, c.d)} to ${f(it.v, c.d)}` : f(it.v, c.d));
      s += `<g class="hitel" data-h="${i}"><rect class="hb" x="0" y="${y}" width="400" height="${rh - 4}" rx="6"/><text class="ax" x="124" y="${y + 17}" text-anchor="end">${esc(it.k)}</text>`;
      s += `<rect class="gx" x="${x0.toFixed(1)}" y="${y + 6}" width="${Math.max(3, X(it.v) - x0).toFixed(1)}" height="14" rx="5" style="fill:${col(c1)}"/>`;
      s += `<text class="vl fd" x="${(X(it.v) + 6).toFixed(1)}" y="${y + 17}" text-anchor="start">${esc(val)}</text></g>`;
      hits.push({ x: X(it.v), y: y + 13, html: `<b>${esc(it.k)}</b>${tipRow(it.note || c.title || "", esc(val) + u(c), c1)}` });
    });
    if (c.ref) {
      const xr = X(c.ref.v), yb = 10 + c.items.length * rh;
      s += `<line class="ref fd" x1="${xr}" x2="${xr}" y1="6" y2="${yb}"/><text class="ax fd" x="${Math.min(xr, 300)}" y="${yb + 14}">${esc(c.ref.label)}</text>`;
    }
    return { W, H, svg: s, hits, aria: c.items.map((it) => `${it.k} ${(it.pre || "") + (it.lo != null ? `${f(it.lo, c.d)} to ${f(it.v, c.d)}` : f(it.v, c.d))}${u(c)}`).join("; ") + (c.ref ? `; ${c.ref.label}` : "") };
  };

  T.vbars = (c) => {
    const W = 400, H = 160, y0 = 128, n = c.items.length, bw = Math.min(46, 300 / n - 12);
    const mx = c.max || Math.max(...c.items.map((i) => i.v)) * 1.15;
    const Y = lin(0, mx, y0, 18), X = (i) => 40 + (i + 0.5) * (344 / n);
    let s = `<line class="gl" x1="30" x2="392" y1="${y0}" y2="${y0}"/>`;
    const hits = [];
    c.items.forEach((it, i) => {
      const x = X(i), y = Y(it.v), c1 = it.c || c.c || "economy";
      s += `<g class="hitel" data-h="${i}"><rect class="hb" x="${(x - bw / 2 - 6).toFixed(1)}" y="8" width="${(bw + 12).toFixed(1)}" height="${y0 + 22}" rx="8"/>`;
      s += `<rect class="gy" data-o="50% 100%" x="${(x - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(y0 - y).toFixed(1)}" rx="6" style="fill:${col(c1)}"/>`;
      s += `<text class="vl fd" x="${x.toFixed(1)}" y="${(y - 6).toFixed(1)}">${f(it.v, c.d)}</text><text class="ax" x="${x.toFixed(1)}" y="${y0 + 16}">${esc(it.k)}</text></g>`;
      hits.push({ x, y, html: `<b>${esc(it.k)}</b>${tipRow(c.series || "", f(it.v, c.d) + u(c), c1)}${it.note ? `<span class="tk">${esc(it.note)}</span>` : ""}` });
    });
    return { W, H, svg: s, hits, aria: c.items.map((it) => `${it.k} ${f(it.v, c.d)}${u(c)}`).join("; ") };
  };

  T.curve = (c, small) => {
    const W = small ? 200 : 400, H = small ? 112 : c.h || 170, x0 = small ? 8 : 40, x1 = W - (small ? 10 : 24), yT = small ? 6 : 14, yB = H - (small ? 16 : 30);
    const n = c.series[0].v.length;
    const xs = c.x || Array.from({ length: n }, (_, i) => c.x0 + (i / (n - 1)) * (c.x1 - c.x0));
    const [ya, yb] = c.y || ext(c.series.flatMap((s) => s.v));
    const X = lin(xs[0], xs[n - 1], x0, x1), Y = lin(ya, yb, yB, yT);
    const px = xs.map(X);
    let s = "";
    for (const b of c.bands || []) s += `<rect class="band fd" x="${X(b.x0).toFixed(1)}" y="${yT}" width="${(X(b.x1) - X(b.x0)).toFixed(1)}" height="${yB - yT}" rx="6"/>`;
    if (!small) for (const t of c.yt || []) s += `<line class="gl" x1="${x0}" x2="${x1}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}"/><text class="ax" x="${x0 - 6}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end">${esc(t + (c.yu || ""))}</text>`;
    else s += `<line class="gl" x1="${x0}" x2="${x1}" y1="${yB}" y2="${yB}"/>`;
    if (!small) for (const t of c.xt || []) s += `<text class="ax" x="${X(t).toFixed(1)}" y="${H - 12}">${esc((c.xl && c.xl[t]) || f(t, 0) + (c.xu || ""))}</text>`;
    if (c.overlap && c.series.length === 2) {
      const lo = c.series[0].v.map((v, i) => Math.min(v, c.series[1].v[i]));
      s += `<path class="ov fd" d="${path(px, lo.map(Y))}L${px[n - 1].toFixed(1)},${yB}L${px[0].toFixed(1)},${yB}Z"/>`;
    }
    for (const sr of c.series) {
      const ys = sr.v.map((v) => (v == null ? null : Y(v)));
      if (sr.area) s += `<path class="ar fd" style="fill:${col(sr.c)}" d="${path(px, ys)}L${px[n - 1].toFixed(1)},${yB}L${px[0].toFixed(1)},${yB}Z"/>`;
      s += `<path class="ln draw" style="stroke:${col(sr.c)}${sr.w ? `;stroke-width:${sr.w}` : ""}" d="${path(px, ys)}"/>`;
      if (sr.dots) s += ys.map((y, i) => (y == null ? "" : `<circle class="fd" cx="${px[i].toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" style="fill:${col(sr.c)}"/>`)).join("");
    }
    for (const m of c.marks || []) {
      const x = X(m.x).toFixed(1);
      s += `<g class="fd"><line class="mkl${m.strong ? " st" : ""}" x1="${x}" x2="${x}" y1="${yT - 4}" y2="${yB}"/>${m.label && !small ? `<text class="ax mkt" x="${x}" y="${yT - 2}" text-anchor="${m.anchor || "middle"}">${esc(m.label)}</text>` : ""}</g>`;
    }
    s += `<line class="xh" x1="0" x2="0" y1="${yT}" y2="${yB}"/>${c.series.map((sr, k) => `<circle class="xhd" data-k="${k}" r="4.5" style="fill:${col(sr.c)}"/>`).join("")}<rect class="ovl" x="${x0}" y="0" width="${x1 - x0}" height="${H}"/>`;
    const xlab = (i) => (c.xf ? c.xf.replace("{x}", f(xs[i], c.xd ?? 0)) : f(xs[i], c.xd ?? 0) + (c.xu || ""));
    const hits = xs.map((x, i) => ({
      x: px[i], y: Math.min(...c.series.map((sr) => (sr.v[i] == null ? yB : Y(sr.v[i])))), i,
      html: `${c.t ? `<b>${esc(c.tt || c.t)}</b><span class="tk">${esc(xlab(i))}</span>` : `<b>${esc(xlab(i))}</b>`}${c.series.map((sr) => tipRow(sr.k, sr.v[i] == null ? "–" : f(sr.v[i], c.d ?? 2) + (c.vu || ""), sr.c)).join("")}`,
    }));
    const geo = { px, Y, series: c.series };
    const sum = (sr) => (sr.v.length > 30 ? `${sr.v.length} points from ${f(ext(sr.v)[0], c.d ?? 2)} to ${f(ext(sr.v)[1], c.d ?? 2)}` : sr.v.map((v) => f(v, c.d ?? 2)).join(", "));
    return { W, H, svg: s, hits, geo, aria: (c.t ? (c.tt || c.t) + ": " : "") + c.series.map((sr) => `${sr.k}, ${sum(sr)}${c.vu || ""}`).join("; ") + ((c.marks || []).length ? `; marked: ${c.marks.map((m) => m.label).filter(Boolean).join(", ")}` : "") };
  };

  T.dial = (c) => {
    const W = 400, H = 200, cx = 200, cy = 132, r = 86, a0 = 150, a1 = 390;
    const A = lin(c.min, c.max, a0, a1), P = (a, rr = r) => [cx + rr * Math.cos((a * Math.PI) / 180), cy + rr * Math.sin((a * Math.PI) / 180)];
    const arc = (v0, v1, rr = r) => { const [xa, ya] = P(A(v0), rr), [xb, yb] = P(A(v1), rr); return `M${xa.toFixed(1)},${ya.toFixed(1)}A${rr},${rr} 0 ${A(v1) - A(v0) > 180 ? 1 : 0} 1 ${xb.toFixed(1)},${yb.toFixed(1)}`; };
    let s = `<path class="dbg" d="${arc(c.min, c.max)}"/>`;
    for (const t of c.ticks || []) { const [xa, ya] = P(A(t), r + 16), [xb, yb] = P(A(t), r + 9); s += `<line class="gl" x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}"/><text class="ax" x="${P(A(t), r + 28)[0].toFixed(1)}" y="${(P(A(t), r + 28)[1] + 4).toFixed(1)}">${t}</text>`; }
    s += `<path class="dv draw" style="stroke:${col(c.c)}" d="${arc(c.min, Math.min(c.v, c.max))}"/>`;
    if (c.mark) { const [xa, ya] = P(A(c.mark.v), r - 15), [xb, yb] = P(A(c.mark.v), r + 15); s += `<g class="fd"><line class="dmk" style="stroke:${col(c.mark.c)}" x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}"/></g>`; }
    s += `<text class="dval" x="${cx}" y="${cy + 6}">${f(c.v, c.d)}</text><text class="ax" x="${cx}" y="${cy + 28}">${esc(c.unit || "")}</text>`;
    const html = `<b>${esc(c.label)}</b>${tipRow(c.label, f(c.v, c.d) + u(c), c.c)}${c.mark ? tipRow(c.mark.label, f(c.mark.v, c.d) + u(c), c.mark.c) : ""}`;
    return { W, H, svg: `<g class="hitel" data-h="0"><rect class="hb" x="80" y="0" width="240" height="${H}" rx="16"/>${s}</g>`, hits: [{ x: cx, y: cy - r, html }], aria: `${c.label} ${f(c.v, c.d)}${u(c)} on a scale of ${c.min} to ${c.max}${c.mark ? `; ${c.mark.label} ${f(c.mark.v, c.d)}${u(c)}` : ""}` };
  };

  T.scatter = (c) => {
    const W = 400, H = 200, x0 = 46, x1 = 388, yT = 14, yB = 166;
    const X = lin(c.x[0], c.x[1], x0, x1), Y = lin(c.y[0], c.y[1], yB, yT);
    let s = "";
    for (const t of c.yt) s += `<line class="gl" x1="${x0}" x2="${x1}" y1="${Y(t)}" y2="${Y(t)}"/><text class="ax" x="${x0 - 6}" y="${Y(t) + 4}" text-anchor="end">${t}${c.yu || ""}</text>`;
    for (const t of c.xt) s += `<text class="ax" x="${X(t)}" y="${H - 16}">${t}</text>`;
    s += `<text class="ax" x="${(x0 + x1) / 2}" y="${H - 2}">${esc(c.xlab)}</text>`;
    const hits = [];
    c.sets.forEach((st) => {
      s += `<path class="ln thin draw" style="stroke:${col(st.c)}" d="${path(st.pts.map((p) => X(p.x)), st.pts.map((p) => Y(p.y)))}"/>`;
      st.pts.forEach((p) => {
        const i = hits.length;
        s += `<g class="hitel" data-h="${i}"><circle class="hc" cx="${X(p.x)}" cy="${Y(p.y)}" r="11"/><circle class="fd pt" cx="${X(p.x)}" cy="${Y(p.y)}" r="5" style="fill:${col(st.c)}"/><text class="ax fd" x="${X(p.x) + 9}" y="${Y(p.y) - 7}" text-anchor="start">${esc(p.lab)}</text></g>`;
        hits.push({ x: X(p.x), y: Y(p.y), html: `<b>${esc(st.k)}, ${esc(p.tl || p.lab)}</b>${tipRow(c.ylab, f(p.y, c.yd) + (c.yu || ""), st.c)}${tipRow(c.xlab, f(p.x, c.xd), "ink-2")}` });
      });
    });
    return { W, H, svg: s, hits, aria: c.sets.map((st) => `${st.k}: ${st.pts.map((p) => `${p.tl || p.lab} ${f(p.y, c.yd)}${c.yu || ""} at ${f(p.x, c.xd)}`).join(", ")}`).join("; ") };
  };

  T.dumbbell = (c) => {
    const rh = 22, W = 400, H = 14 + c.rows.length * rh + 26, [lo, hi] = c.range || ext(c.rows.flatMap((r) => [r.a, r.b]));
    const X = lin(lo, hi, 80, 380);
    let s = "";
    const hits = [];
    c.rows.forEach((r, i) => {
      const y = 10 + i * rh + 11, cc = r.side === "L" ? "sym-l" : "sym-r";
      s += `<g class="hitel" data-h="${i}"><rect class="hb" x="0" y="${y - 10}" width="400" height="${rh - 2}" rx="6"/><text class="ax" x="70" y="${y + 4}" text-anchor="end">${esc(r.k)}</text>`;
      s += `<line class="gl" x1="80" x2="380" y1="${y}" y2="${y}"/><line class="db fd" style="stroke:${col(cc)}" x1="${X(r.a)}" x2="${X(r.b)}" y1="${y}" y2="${y}"/>`;
      s += `<circle class="fd" cx="${X(r.a)}" cy="${y}" r="4.5" style="fill:var(--bg);stroke:${col(cc)};stroke-width:2"/><circle class="fd" cx="${X(r.b)}" cy="${y}" r="5" style="fill:${col(cc)}"/></g>`;
      hits.push({ x: X(r.b), y, html: `<b>${esc(r.name || r.k)}</b>${tipRow(c.alab, f(r.a, c.d) + u(c), "ink-2")}${tipRow(c.blab, f(r.b, c.d) + u(c), cc)}` });
    });
    const yb = 14 + c.rows.length * rh;
    for (const t of c.xt || []) s += `<text class="ax" x="${X(t)}" y="${yb + 14}">${t}${c.xu || ""}</text>`;
    return { W, H, svg: s, hits, aria: c.rows.map((r) => `${r.k}: ${c.alab} ${f(r.a, c.d)}, ${c.blab} ${f(r.b, c.d)}${u(c)}`).join("; ") };
  };

  T.grid = (c) => {
    const rh = 20, W = 400, H = 26 + c.rows.length * rh, lw = 128, cw = (396 - lw) / c.cols.length;
    let s = c.cols.map((k, j) => `<text class="ax" x="${(lw + j * cw + cw / 2).toFixed(1)}" y="14">${esc(k)}</text>`).join("");
    const hits = [];
    c.rows.forEach((r, i) => {
      const y = 22 + i * rh, cc = r.side === "L" ? "sym-l" : "sym-r";
      s += `<g class="hitel" data-h="${i}"><rect class="hb" x="0" y="${y - 2}" width="400" height="${rh}" rx="5"/><text class="ax" x="${lw - 8}" y="${y + 12}" text-anchor="end">${esc(r.k)}</text>`;
      r.cells.forEach((on, j) => { s += `<rect class="${on ? "gc lit fd" : "gc"}" x="${(lw + j * cw).toFixed(1)}" y="${y + 1}" width="${(cw - 6).toFixed(1)}" height="${rh - 6}" rx="4"${on ? ` style="fill:${col(cc)}"` : ""}/>`; });
      s += `</g>`;
      const got = r.cells.map((on, j) => (on ? c.cols[j] : null)).filter(Boolean);
      hits.push({ x: 200, y: y + 8, html: `<b>${esc(r.name || r.k)}</b><span class="tk">${got.length ? `${c.onText} ${got.join(", ")}` : c.noneText}</span>` });
    });
    return { W, H, svg: s, hits, aria: c.rows.map((r) => { const got = r.cells.map((on, j) => (on ? c.cols[j] : null)).filter(Boolean); return `${r.k}: ${got.length ? got.join(", ") : c.noneText}`; }).join("; ") };
  };

  // ------------------------------------------------------------ tooltip (glass, shared by every chart)
  const tip = document.createElement("div");
  tip.id = "ctip";
  tip.setAttribute("aria-hidden", "true");
  document.body.appendChild(tip);
  const showTip = (html, x, y) => {
    tip.innerHTML = html;
    tip.classList.add("on");
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const tx = Math.min(Math.max(8, x + 14), innerWidth - w - 8), ty = y - h - 14 < 8 ? y + 16 : y - h - 14;
    tip.style.transform = `translate(${tx}px,${Math.min(ty, innerHeight - h - 8)}px)`;
  };
  const hideTip = () => { tip.classList.remove("on"); document.querySelectorAll(".viz .on-h").forEach((e) => e.classList.remove("on-h")); };
  addEventListener("scroll", hideTip, { passive: true });
  addEventListener("keydown", (e) => e.key === "Escape" && hideTip());
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".viz svg")) hideTip(); });

  // ------------------------------------------------------------ mount one chart into its <figure>
  function wire(svg, r, c) {
    const toClient = (h) => { const b = svg.getBoundingClientRect(); return [b.left + (h.x / r.W) * b.width, b.top + (h.y / r.H) * b.height]; };
    const xh = svg.querySelector(".xh"), xd = [...svg.querySelectorAll(".xhd")];
    const light = (i) => {
      svg.querySelectorAll(".on-h").forEach((e) => e.classList.remove("on-h"));
      const t = svg.querySelector(`[data-h="${i}"]`);
      if (t) t.classList.add("on-h");
      if (xh && r.geo) {
        const x = r.geo.px[i];
        xh.setAttribute("x1", x); xh.setAttribute("x2", x); xh.classList.add("on-h");
        xd.forEach((d, k) => { const v = r.geo.series[k].v[i]; if (v == null) return d.classList.remove("on-h"); d.setAttribute("cx", x); d.setAttribute("cy", r.geo.Y(v)); d.classList.add("on-h"); });
      }
    };
    const show = (i, cx, cy) => { light(i); const p = cx == null ? toClient(r.hits[i]) : [cx, cy]; showTip(r.hits[i].html, p[0], p[1]); };
    let cur = -1;
    const ovl = svg.querySelector(".ovl");
    if (ovl) {
      const near = (e) => { const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * r.W; let best = 0; r.geo.px.forEach((p, i) => { if (Math.abs(p - x) < Math.abs(r.geo.px[best] - x)) best = i; }); return best; };
      const mv = (e) => { cur = near(e); show(cur, e.clientX, e.clientY); };
      ovl.addEventListener("pointermove", mv); ovl.addEventListener("pointerdown", mv); ovl.addEventListener("pointerleave", hideTip);
    } else {
      svg.querySelectorAll(".hitel").forEach((g) => {
        const i = +g.dataset.h, mv = (e) => { cur = i; show(i, e.clientX, e.clientY); };
        g.addEventListener("pointerenter", mv); g.addEventListener("pointermove", mv); g.addEventListener("pointerdown", mv); g.addEventListener("pointerleave", hideTip);
      });
    }
    // keyboard: focus the chart, arrows step through its values
    const step = c.type === "curve" && r.hits.length > 40 ? Math.ceil(r.hits.length / 40) : 1;
    svg.addEventListener("focus", () => { cur = Math.max(0, cur); show(cur); });
    svg.addEventListener("blur", hideTip);
    svg.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      cur = Math.min(r.hits.length - 1, Math.max(0, cur + d * step));
      show(cur);
    });
  }

  function render(c, small) {
    const r = T[c.type](c, small);
    return { r, html: `<svg viewBox="0 0 ${r.W} ${r.H}" class="vsvg" role="img" tabindex="0" aria-label="${esc(`${c.title || c.t || ""}. ${r.aria}`)}">${r.svg}</svg>` };
  }

  function mount(fig) {
    const c = C[fig.dataset.viz];
    if (!c) return;
    let body = "";
    const parts = [];
    if (c.type === "multi") {
      body = `<div class="vmulti">${c.panels.map((p) => { const o = render({ ...c, ...p, type: "curve", title: c.title }, true); parts.push([o, { ...p, type: "curve" }]); return `<div><span class="vmt" title="${esc(p.tt || p.t)}">${esc(p.t)}</span>${o.html}</div>`; }).join("")}</div>`;
    } else { const o = render(c); parts.push([o, c]); body = o.html; }
    const leg = c.legend ? `<div class="vleg">${c.legend.map((l) => `<span><i class="${l.ring ? "ring" : ""}" style="--c:${col(l.c)}"></i>${esc(l.k)}</span>`).join("")}</div>` : "";
    fig.insertAdjacentHTML("beforeend", body + leg + (c.note ? `<p class="vnote">${esc(c.note)}</p>` : ""));
    fig.querySelectorAll("svg.vsvg").forEach((svg, k) => wire(svg, parts[k][0].r, parts[k][1]));
    animate(fig);
  }

  function animate(fig) {
    if (!gsap || !ST || still()) return;
    const draws = [...fig.querySelectorAll(".draw")], gx = [...fig.querySelectorAll(".gx")], gy = [...fig.querySelectorAll(".gy")], fd = [...fig.querySelectorAll(".fd")];
    const prep = () => {
      draws.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; });
      gx.forEach((e) => gsap.set(e, { scaleX: 0, transformOrigin: e.dataset.o || "0% 50%" }));
      gy.forEach((e) => gsap.set(e, { scaleY: 0, transformOrigin: e.dataset.o || "50% 100%" }));
      if (fd.length) gsap.set(fd, { opacity: 0 });
    };
    // a chart in a closed block is set up when the block opens, then drawn as the chart itself comes into view
    const box = fig.closest("details");
    let ready = !box;
    if (box) box.addEventListener("toggle", () => { if (box.open && !ready) { ready = true; prep(); } });
    else prep();
    const go = (list, vars) => list.length && gsap.to(list, vars);
    // drawn when its section comes into view (every block of a section is on screen at once)
    const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); if (!ready) { ready = true; prep(); } run(); }, { threshold: 0.3 });
    io.observe(box ? fig : fig.closest("section") || fig);
    const run = () => {
        go(draws, { strokeDashoffset: 0, duration: 1.3, ease: "power2.out", stagger: 0.12, onComplete() { draws.forEach((p) => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; }); } });
        go(gx, { scaleX: 1, duration: 0.9, ease: "expo.out", stagger: 0.035 });
        go(gy, { scaleY: 1, duration: 0.9, ease: "expo.out", stagger: 0.06 });
        go(fd, { opacity: 1, duration: 0.6, delay: 0.35, ease: "power1.out", stagger: 0.01 });
    };
  }

  document.querySelectorAll("figure.viz[data-viz]").forEach(mount);
})();
