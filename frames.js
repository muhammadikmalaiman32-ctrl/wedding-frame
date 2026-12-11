/* Shared frame renderer — used by the home gallery (thumbnails) and the editor.
   Add a new frame: add an entry to FRAME_LIST and a shape function in SHAPES. */
(function () {
  const W = 1080, H = 1920;

  const FRAME_LIST = [
    { id: 'classic', name: 'Classic', desc: 'Rounded line border, monogram breaking the top line.' },
    { id: 'quote', name: 'Quote', desc: 'Big title on top, quote at the bottom, no border.',
      thumbBg: 'linear-gradient(180deg, #f3e9dc 0%, #ead3b9 42%, #b89676 66%, #5a473a 82%, #3a2e27 100%)' },
    { id: 'senja', name: 'Sunset', desc: 'Two-line script title with quote marks and a subtitle.',
      thumbBg: 'linear-gradient(180deg, #4b5672 0%, #8a7f98 20%, #d99a8e 32%, #e7b48f 38%, #6f6e70 52%, #4a4a4d 75%, #2a2a2c 100%)' },
    { id: 'setem', name: 'Stamp', desc: 'Full coloured background, video inside a perforated stamp.',
      thumbBg: 'radial-gradient(60% 40% at 50% 45%, #6b5a4a 0%, #3b2c24 60%, #1d1512 100%)' },
    { id: 'kolaj', name: 'Collage', desc: 'Five white-bordered photo slots, names and credit on top.',
      thumbBg: 'radial-gradient(80% 60% at 60% 40%, #8a8f84 0%, #55604f 45%, #2c3329 100%)' },
    { id: 'momen', name: 'Moment', desc: 'Dark green background, nine photo slots, big script names.',
      thumbBg: 'radial-gradient(70% 50% at 50% 50%, #7d8a80 0%, #4b5a50 60%, #2a332d 100%)' },
    { id: 'flourish', name: 'Flourish', desc: 'Thin line border with scroll corners, names joined by a heart.',
      thumbBg: 'radial-gradient(70% 55% at 45% 40%, #8a8475 0%, #5b5547 55%, #2f2b24 100%)' },
    { id: 'poster', name: 'Movie Poster', desc: 'Handwritten film title, starring line and film credits in yellow.',
      thumbBg: 'radial-gradient(60% 45% at 50% 42%, #e9e2b8 0%, #9c9467 35%, #4b4a2e 70%, #1e2014 100%)' },
    { id: 'story', name: 'Story', desc: 'Solid colour page, video in a window, title and a short story below.',
      thumbBg: 'radial-gradient(60% 30% at 50% 28%, #6f8f55 0%, #3e5a30 60%, #24361c 100%)' },
    { id: 'trio', name: 'Trio', desc: 'Three photo/video boxes side by side over a blurred background, line of text below.',
      thumbBg: 'radial-gradient(70% 50% at 45% 40%, #9a9a9a 0%, #555 55%, #222 100%)' },
    { id: 'amour', name: 'Amour', desc: 'Three boxes across the top, a big title and a short caption below.',
      thumbBg: 'linear-gradient(180deg, #e4e6df 0%, #cfd3c6 30%, #7d9468 60%, #4f6b3c 100%)' },
    { id: 'grid', name: 'Grid 3×3', desc: 'Nine 9:16 cells filling the screen, each with its own photo or video.',
      thumbBg: 'repeating-linear-gradient(90deg, #4c5c3e 0 32%, #1b1b1b 32% 33.5%), #4c5c3e' },
    { id: 'strip', name: 'Filmstrip', desc: 'Three stacked wide boxes with dark borders, slanted script and a save-the-date line.',
      thumbBg: 'radial-gradient(80% 60% at 50% 45%, #4f7a3a 0%, #2f5224 55%, #1a2e14 100%)' },
    { id: 'booth', name: 'Photo Strip', desc: 'Photo-booth strip of three boxes on a dark panel, names written across it.',
      thumbBg: 'linear-gradient(180deg, #4d7896 0%, #3c6582 60%, #6b7a4a 100%)' },
    { id: 'quad', name: 'Quad 2×2', desc: 'Four 9:16 cells, some black & white, with a see-through info card on one of them.',
      thumbBg: 'conic-gradient(from 90deg at 50% 50%, #6d0f1c 0 25%, #3a3a3a 0 50%, #6d0f1c 0 75%, #222 0)' },
    { id: 'cascade', name: 'Cascade', desc: 'Four staggered white-bordered photos, monogram on top, names either side.',
      thumbBg: 'radial-gradient(70% 50% at 50% 45%, #5a5a5a 0%, #2d2d2d 60%, #121212 100%)' },
    { id: 'split', name: 'Split', desc: 'One big photo on half the screen; a coloured panel with three numbered photos on the other.',
      thumbBg: 'linear-gradient(90deg, #6a6f74 0 50%, #4a080b 50%)' },
    { id: 'mosaic', name: 'Mosaic', desc: 'Nine photos in three staggered columns on white; black & white sides, colour middle, script text.',
      thumbBg: '#ffffff' },
  ];

  // Momen photo slots (x, y, w, h) on the 1080x1920 canvas.
  // Six portrait slots, all exactly 9:16 (270 x 480) like a phone video, in three staggered columns.
  const MOMEN_SLOTS = [
    [100, 480, 270, 480], [405, 570, 270, 480], [710, 480, 270, 480],   // top row: 1 left, 2 middle (lower), 3 right
    [100, 990, 270, 480], [405, 1080, 270, 480], [710, 990, 270, 480],  // bottom row: 4 left, 5 middle, 6 right
  ];

  // Older iPhones (iOS 15 and below) lack roundRect: draw the same rounded box by hand, so every
  // device shows the same picture.
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.max(0, Math.min(Array.isArray(r) ? r[0] : +r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
      this.moveTo(x + r, y); this.lineTo(x + w - r, y); this.arcTo(x + w, y, x + w, y + r, r);
      this.lineTo(x + w, y + h - r); this.arcTo(x + w, y + h, x + w - r, y + h, r);
      this.lineTo(x + r, y + h); this.arcTo(x, y + h, x, y + h - r, r);
      this.lineTo(x, y + r); this.arcTo(x, y, x + r, y, r); this.closePath();
    };
  }
  // Editor preview only: number the empty slots so it is clear which upload goes where.
  function slotNumber(ctx, n, x, y, w, h, color) {
    ctx.save();
    ctx.globalAlpha = 0.55; ctx.fillStyle = color;
    ctx.font = `600 ${Math.min(64, w * 0.3, h * 0.3)}px "Segoe UI", system-ui, sans-serif`;   // n may be a number or a word
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(n), x + w / 2, y + h / 2);
    ctx.restore();
  }

  // Works for <img> and <video>: their pixel size lives in different properties.
  const mediaW = m => m ? (m.videoWidth || m.naturalWidth || m.width || 0) : 0;
  const mediaH = m => m ? (m.videoHeight || m.naturalHeight || m.height || 0) : 0;
  const ready = m => mediaW(m) > 0 && mediaH(m) > 0;
  // A video that is seeking or stalled (on loop, restart, iPhone hiccups) draws as nothing, which flashes.
  // Keep a small copy of its last good frame and draw that until the video has a frame again.
  const isVid = m => !!m && m.tagName === 'VIDEO';
  function still(m) {
    const ov = window.FRAMES_frameOf;   // export: the exact captured frame for this moment
    if (ov && ov.has(m)) return ov.get(m);
    if (!isVid(m)) return m;
    if (m.readyState >= 2 && !m.seeking) {
      const now = performance.now();
      if (!m._still || now - m._stillT > 250) {
        const k = Math.min(1, 480 / Math.max(m.videoWidth, m.videoHeight)), w = Math.max(1, Math.round(m.videoWidth * k)), h = Math.max(1, Math.round(m.videoHeight * k));
        const c = m._still || document.createElement('canvas');
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        try { c.getContext('2d').drawImage(m, 0, 0, w, h); m._still = c; m._stillT = now; } catch (e) {}
      }
      return m;
    }
    return m._still || null;
  }

  // One blur for every device: a true gaussian done in JavaScript (three box passes) on a small
  // copy, then stretched back. It does not use canvas "filter" (missing on many iPhones), so a
  // phone draws exactly the same picture as a PC. Colours are premultiplied, and outside the
  // copy counts as transparent, like the canvas filter it replaces.
  const RD = { willReadFrequently: true };
  let small = null, gbufN = 0, gch = null, gtmp = null;
  let stage = null;
  function stageBuf(w, h) {   // GPU canvas: shrinking the big photo/video happens here, fast
    stage = stage || document.createElement('canvas');
    if (stage.width !== w || stage.height !== h) { stage.width = w; stage.height = h; } else stage.getContext('2d').clearRect(0, 0, w, h);
    return stage;
  }
  function smallBuf(w, h) {
    small = small || document.createElement('canvas');
    if (small.width !== w || small.height !== h) { small.width = w; small.height = h; }
    return small;
  }
  function boxes(sigma) {   // three box widths that add up to a gaussian
    const wi = Math.sqrt(12 * sigma * sigma / 3 + 1); let wl = Math.floor(wi); if (wl % 2 === 0) wl--;
    const m = Math.round((12 * sigma * sigma - 3 * wl * wl - 12 * wl - 9) / (-4 * wl - 4));
    return [0, 1, 2].map(i => (i < m ? wl : wl + 2));
  }
  // box blur on 4 interleaved channels at once (r, g, b, a premultiplied); outside = transparent
  function boxH4(a, t, w, h, r) {
    const inv = 1 / (r + r + 1);
    for (let y = 0; y < h; y++) {
      const row = y * w * 4; let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
      for (let x = 0; x <= r && x < w; x++) { const o = row + x * 4; s0 += a[o]; s1 += a[o + 1]; s2 += a[o + 2]; s3 += a[o + 3]; }
      for (let x = 0; x < w; x++) {
        const o = row + x * 4; t[o] = s0 * inv; t[o + 1] = s1 * inv; t[o + 2] = s2 * inv; t[o + 3] = s3 * inv;
        if (x + r + 1 < w) { const q = o + (r + 1) * 4; s0 += a[q]; s1 += a[q + 1]; s2 += a[q + 2]; s3 += a[q + 3]; }
        if (x - r >= 0) { const q = o - r * 4; s0 -= a[q]; s1 -= a[q + 1]; s2 -= a[q + 2]; s3 -= a[q + 3]; }
      }
    }
  }
  function boxV4(a, t, w, h, r) {
    const inv = 1 / (r + r + 1), st = w * 4;
    for (let x = 0; x < w; x++) {
      const c = x * 4; let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
      for (let y = 0; y <= r && y < h; y++) { const o = y * st + c; s0 += a[o]; s1 += a[o + 1]; s2 += a[o + 2]; s3 += a[o + 3]; }
      for (let y = 0; y < h; y++) {
        const o = y * st + c; t[o] = s0 * inv; t[o + 1] = s1 * inv; t[o + 2] = s2 * inv; t[o + 3] = s3 * inv;
        if (y + r + 1 < h) { const q = o + (r + 1) * st; s0 += a[q]; s1 += a[q + 1]; s2 += a[q + 2]; s3 += a[q + 3]; }
        if (y - r >= 0) { const q = o - r * st; s0 -= a[q]; s1 -= a[q + 1]; s2 -= a[q + 2]; s3 -= a[q + 3]; }
      }
    }
  }
  // lut: optional 256-entry colour change (unpremultiplied) applied before blurring
  function gaussCanvas(c, sigma, lut) {
    const w = c.width, h = c.height, x = c.getContext('2d', RD), img = x.getImageData(0, 0, w, h), d = img.data, n = w * h * 4;
    if (gbufN < n) { gbufN = n; gch = new Float32Array(n); gtmp = new Float32Array(n); }
    const A = gch, T = gtmp;
    for (let o = 0; o < n; o += 4) {
      const a = d[o + 3] / 255;
      if (lut) { A[o] = lut[d[o]] * a; A[o + 1] = lut[d[o + 1]] * a; A[o + 2] = lut[d[o + 2]] * a; }
      else { A[o] = d[o] * a; A[o + 1] = d[o + 1] * a; A[o + 2] = d[o + 2] * a; }
      A[o + 3] = d[o + 3];
    }
    if (sigma >= 0.5) for (const bs of boxes(sigma)) { const r = (bs - 1) >> 1; boxH4(A, T, w, h, r); boxV4(T, A, w, h, r); }
    for (let o = 0; o < n; o += 4) {
      const a = A[o + 3], k = a > 0 ? 255 / a : 0;
      d[o] = A[o] * k; d[o + 1] = A[o + 1] * k; d[o + 2] = A[o + 2] * k; d[o + 3] = a;
    }
    x.putImageData(img, 0, 0);
    return c;
  }
  const shrink = b => Math.min(6, Math.max(1, b / 8));   // copy is at most 6× smaller; blur there stays >= 8 px, so stretching is smooth
  // Very faint fixed grain over blurred areas: breaks up colour banding (the "stepped" look in
  // smooth gradients, worst after video compression). Invisible as texture.
  let grainPat = null;
  function grain(ctx, x, y, w, h) {
    if (!grainPat) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), d = g.createImageData(128, 128);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      g.putImageData(d, 0, 0); grainPat = ctx.createPattern(c, 'repeat');
    }
    ctx.save(); ctx.globalAlpha = 0.022; ctx.fillStyle = grainPat; ctx.fillRect(x, y, w, h); ctx.restore();
  }
  function blurCover(ctx, im, x, y, w, h, amount, scale = 1) {
    if (!ready(im)) return;
    im = still(im); if (!im) return;
    if (!(amount > 0)) { coverImage(ctx, im, x, y, w, h); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const b = amount * scale, q = shrink(b);
    const sw = Math.max(4, Math.ceil(w * scale / q)), sh = Math.max(4, Math.ceil(h * scale / q)), pad = b / q * 2;
    const sg = stageBuf(sw, sh), t = smallBuf(sw, sh), tx = t.getContext('2d', RD);
    coverImage(sg.getContext('2d'), im, -pad, -pad, sw + pad * 2, sh + pad * 2);   // draw past the edges so the blur doesn't fade them
    tx.clearRect(0, 0, sw, sh); tx.drawImage(sg, 0, 0);
    gaussCanvas(t, b / q);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(t, 0, 0, sw, sh, x, y, w, h);
    grain(ctx, x, y, w, h);
    ctx.restore();
  }

  // Place a photo/video in a box with the user's own sizing instead of an automatic crop.
  // adj = { mode: 'fit' (whole picture, no crop) | 'fill' (cover), zoom: 1 = 100%, x, y: shift in % of the box }
  // fillEmpty: in fit mode, paint the empty space with a blurred copy so it isn't bare.
  // Camera-lens look on top of the plain blur (like a photo shot wide open): light parts bloom
  // into a soft glow and the brightest spots become round bokeh discs with a faint brighter rim.
  let glowBuf = null, sampBuf = null;
  const GLOW_LUT = new Float32Array(256).map((_, v) => Math.max(0, Math.min(255, ((v * 0.75) / 255 - 0.5) * 2.6 * 255 + 127.5)));   // brightness 0.75, contrast 2.6
  const SW = 18, SH = 32;
  function lens(ctx, t, im, gx, gy, gw, gh, dx, dy, dw, dh, amount, bpx) {
    const k = Math.min(1, amount / 50);   // light blur = light effect
    if (k <= 0.05) return;
    // 1) bloom: only the bright parts, blurred again and added with "screen"
    const gw2 = Math.max(2, Math.round(t.width / 2)), gh2 = Math.max(2, Math.round(t.height / 2));   // half size: the glow is very soft anyway
    glowBuf = glowBuf || document.createElement('canvas');
    if (glowBuf.width !== gw2 || glowBuf.height !== gh2) { glowBuf.width = gw2; glowBuf.height = gh2; }
    const g = glowBuf.getContext('2d', RD);
    g.clearRect(0, 0, gw2, gh2); g.drawImage(t, 0, 0, gw2, gh2);
    gaussCanvas(glowBuf, Math.max(1, bpx * 0.4), GLOW_LUT);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.7 * k; ctx.drawImage(glowBuf, gx, gy, gw, gh);
    // 2) bokeh discs from the brightest spots of a tiny copy
    sampBuf = sampBuf || document.createElement('canvas'); sampBuf.width = SW; sampBuf.height = SH;
    const sc = sampBuf.getContext('2d', { willReadFrequently: true });
    let px;
    try { sc.imageSmoothingEnabled = true; sc.imageSmoothingQuality = 'high'; sc.drawImage(im[0], im[1], im[2], im[3], im[4], 0, 0, SW, SH); px = sc.getImageData(0, 0, SW, SH).data; } catch (e) { ctx.restore(); return; }
    const spots = [];
    for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
      const o = (j * SW + i) * 4, l = 0.299 * px[o] + 0.587 * px[o + 1] + 0.114 * px[o + 2];
      if (l > 120) spots.push([l, i, j, px[o], px[o + 1], px[o + 2]]);
    }
    spots.sort((a, b) => b[0] - a[0]);
    const R0 = Math.min(140, amount * 1.3), n = Math.min(22, spots.length);
    ctx.globalAlpha = 1;
    for (let s = 0; s < n; s++) {
      const [l, i, j, r, gg, bb] = spots[s];
      const h = ((i * 73856093) ^ (j * 19349663)) >>> 0, jit = (h % 1000) / 1000;   // fixed per spot: no flicker
      const cx = dx + (i + 0.5) / SW * dw + (jit - 0.5) * dw / SW, cy = dy + (j + 0.5) / SH * dh + ((h >> 10) % 1000 / 1000 - 0.5) * dh / SH;
      const R = R0 * (0.7 + jit * 0.7), a = Math.min(1, (l - 120) / 110) * 0.16 * k;
      const c = `${Math.min(255, r + 30)},${Math.min(255, gg + 30)},${Math.min(255, bb + 30)}`;
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      rg.addColorStop(0, `rgba(${c},${a * 0.7})`); rg.addColorStop(0.82, `rgba(${c},${a})`);
      rg.addColorStop(0.93, `rgba(${c},${a * 1.6})`); rg.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawAt(ctx, im, dx, dy, dw, dh, blur, scale) {
    if (blur > 0) {   // blur on a small copy, then stretch it back (same look on every device, much faster)
      const b = blur * scale, q = shrink(b), p = Math.ceil(b / q * 2);
      const tw = Math.max(2, Math.ceil(dw * scale / q)), th = Math.max(2, Math.ceil(dh * scale / q));
      const sg = stageBuf(tw + p * 2, th + p * 2), sx = sg.getContext('2d');
      sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'high'; sx.drawImage(im, p, p, tw, th);
      const t = smallBuf(tw + p * 2, th + p * 2), tx = t.getContext('2d', RD);
      tx.clearRect(0, 0, t.width, t.height); tx.drawImage(sg, 0, 0);
      gaussCanvas(t, b / q);
      const u = q / scale; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(t, dx - p * u, dy - p * u, (tw + p * 2) * u, (th + p * 2) * u);
      lens(ctx, t, [sg, p, p, tw, th], dx - p * u, dy - p * u, (tw + p * 2) * u, (th + p * 2) * u, dx, dy, dw, dh, blur, b / q);
      grain(ctx, dx, dy, dw, dh);
    }
    else ctx.drawImage(im, dx, dy, dw, dh);
  }
  function placeMedia(ctx, im, x, y, w, h, adj, blur = 0, scale = 1, fillEmpty = true, gray = false) {
    if (!ready(im)) return;
    const src = still(im); if (!src) return;
    const a = Object.assign({ mode: 'fill', zoom: 1, x: 0, y: 0 }, adj || {});
    const mw = mediaW(im), mh = mediaH(im);
    const base = a.mode === 'fill' ? Math.max(w / mw, h / mh) : Math.min(w / mw, h / mh);
    const k = base * a.zoom, iw = mw * k, ih = mh * k;
    const dx = x + (w - iw) / 2 + a.x / 100 * w, dy = y + (h - ih) / 2 + a.y / 100 * h;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const covers = dx <= x + 0.5 && dy <= y + 0.5 && dx + iw >= x + w - 0.5 && dy + ih >= y + h - 0.5;
    if (fillEmpty && a.blurFill !== false && !covers) blurCover(ctx, src, x, y, w, h, Math.max(blur, 40), scale);
    drawAt(ctx, src, dx, dy, iw, ih, blur, scale);
    if (gray) {   // black & white: take away all colour, keep light and dark
      ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  function coverImage(ctx, im, x, y, w, h) {
    const mw = mediaW(im), mh = mediaH(im);
    const k = Math.max(w / mw, h / mh), iw = mw * k, ih = mh * k;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
    ctx.restore();
  }

  // Kolaj photo slots (x, y, w, h) on the 1080x1920 canvas.
  const KOLAJ_SLOTS = [
    [406, 264, 396, 613],   // 1 big, top right
    [201, 579, 197, 298],   // 2 small, left
    [173, 886, 428, 299],   // 3 wide, middle left
    [609, 886, 298, 459],   // 4 tall, middle right
    [304, 1194, 297, 459],  // 5 tall, bottom
  ];

  const DEFAULTS = {
    bgBlur: 70, bgBlurOn: true, _scale: 1,
    style: 'classic', mono1: 'A', mono2: 'J', monoSize: 180, showMono: true,
    title: 'WEDDING', names: 'Anna e Junior', date: '15.05.2026',
    nameSize: 100, textY: 1610, gapTitle: 100, gapDate: 95,
    handle: '@YOURHANDLE', showHandle: true, handleSize: 30, handlePos: 'left', handleEdge: 139,
    handleShift: 0, handleColor: '#ffffff', handleOpacity: 92, handleCaps: true,
    scriptFont: 'Great Vibes', serifFont: 'Cormorant Garamond',
    color: '#ffffff', lineW: 3, margin: 69, radius: 24, shade: false,
    qLabel: 'Quote by', qBy: 'Aiman & Farah', qTitle: 'TOGETHER FOREVER', qSub: 'In one prayer',
    qBody: 'We did not meet by chance,\nbut by His will, at exactly the right time.\n" May we stay together until paradise "',
    qFooter: 'Instagram.com/yourhandle', qSans: 'Jost',
    qTitleSize: 96, qTitleY: 467, qGapSub: 80, qBodyY: 1650, qBodySize: 21,
    qColorTop: '#3b2414', qColorBottom: '#ffffff',
    sLine1: 'Watching', sLine2: 'Sunset', sSub: 'collecting memories\nwith every kilometre',
    sTitleSize: 190, sTitleY: 270, sGap: 215, sQuotes: true, sColor: '#ffffff', sSans: 'Poppins',
    tLine1: 'A Love That Brought', tLine2: 'Us Home Together', tBg1: '#5c1016', tBg2: '#260407',
    tBgImg: null, tBgTint: 55, tStampW: 620, tStampY: 900, tBorder: 44, tPerf: 13,
    tTextSize: 30, tTextColor: '#f3e6e0', tSwoosh: true,
    kFrom: "The wedding of'", kName1: 'Aiman', kJoin: 'and', kName2: 'Farah',
    kRole: 'Makeup', kCredit: 'Makeup Artist Name',
    kPara: 'Two hearts brought together by His will,\nand today we begin\na new journey together.\nThank you for the prayers\nand the love of\neveryone who came.',
    kBrand1: '@photographer', kBrand2: 'STUDIO NAME', kShowBrands: true,
    kNameSize: 80, kShiftY: 0, kColor: '#ffffff', kBorder: 3, kImgs: [],
    mLabel: 'Wedding Moment', mName1: 'Aiman &', mName2: 'Farah', mNameSize: 110,
    mNote: 'The best thing\nto hold onto in life\nis each other',
    mPara: 'The best love is the kind that\ncalms the soul, pushes us\nto become better, and brings\npeace into our hearts',
    mBrand: 'Studio Name', mShowBrand: true, mSans: 'Montserrat', mColor: '#ffffff', mBorder: 3,
    mBgOn: true, mBg1: '#24463a', mBg2: '#0e221b', mBgImg: null, mBgTint: 60, mShiftY: 0, mImgs: [],
    fName1: 'Aiman', fName2: 'Farah', fDate: '22.04.2026', fColor: '#ffffff', fNameSize: 100,
    fTextY: 1632, fGapDate: 128, fHeartLine: true, fOpenSides: true, fMargin: 80, fOrn: 100, fLineW: 3, fDouble: true,
    pLine1: 'And', pLine2: 'Happily', pLine3: 'Ever', pLine4: 'After', pTitleFont: 'Nothing You Could Do',
    pTitleSize: 170, pTitleY: 860, pSwash: true, pGlow: true, pColor: '#f2e93c',
    pStarLabel: 'STARRING', pStars: 'AIMAN × FARAH', pStarGap: 330,
    pTag: 'POSTWEDDING // SESSION', pTagY: 1560,
    vSide: 'right', vPanel: '#4a080b', vBorder: 4, vLabels: true, vColor: '#ffffff', vBig: null, vImgs: [],
    vQuote: 'Every step\nwas part of\nthe journey', vQuoteSize: 46, vShift: 0,
    wTitle: 'Wedding Day', wDate: '20 · 06 · 26', wNames: 'Aiman & Farah', wTextSize: 64, wColor: '#222222',
    wPaper: '#ffffff', wPaperOn: true, wRatio: '2:3', wGap: 26, wSideGray: true, wMidGray: false, wBorder: 0, wImgs: [],
    xMono1: 'A', xMono2: 'F', xMonoSize: 130, xLabel1: 'Story of Love', xLabel2: 'Wedding Story',
    xName1: 'AIMAN', xName2: 'FARAH', xNameSize: 40, xBorder: 5, xColor: '#ffffff', xImgs: [],
    xQuote: 'The best things in life are better with you.\nEvery day with you is the best day of my life.',
    xFooter: 'YOURSTUDIO_PHOTOGRAPHY', xTagline: 'capture beautiful moments',
    uGap: 3, uGapColor: '#000000', uImgs: [], uGray: [true, false, false, true],
    uCardOn: true, uCard: 2, uName1: 'AIMAN', uName2: 'FARAH', uLeft: 'Dowry RM 300', uRight: 'Gold Ring 5 g',
    uDate: '15 August 2026', uNameSize: 64, uCardY: 50, uCardText: '#ffffff', uCardBg: '#000000', uCardAlpha: 18,
    bShape: '4:5', bW: 420, bPad: 16, bPanel: '#1c2836', bPanelAlpha: 88, bY: 960, bImgs: [],
    bName1: 'Aiman', bName2: 'Farah', bFont: 'Babylonica', bNameSize: 170, bName1Y: 960, bName2Y: 1330,
    bTop: 'ENGAGEMENTS', bFooter: 'YOURSTUDIO.COM', bColor: '#ffffff',
    lTop: 270, lW: 720, lGap: 14, lH1: 192, lH2: 322, lH3: 200, lBorder: 4, lBorderColor: '#111111', lImgs: [],
    lFont: 'Babylonica', lLine1: 'All because', lLine2: 'two people fall in love', lScriptSize: 130, lTextY: 1150, lAngle: -16,
    lColor: '#ffffff', lDate: '26.06.2026', lSave: 'SAVE THE DATE', lDateSize: 30,
    gGap: 3, gMargin: 0, gGapOn: true, gGapColor: '#000000', gImgs: [], gGray: [true, false, true, false, true, false, true, false, true],
    aShape: '9:16', aSize: 316, aGap: 6, aTop: 150, aTitle: 'LAMOUR', aTitleFont: 'Italiana', aTitleSize: 190,
    aTitleY: 1520, aSpark: true, aBodySize: 23, aColor: '#ffffff', aLine: true, aImgs: [],
    aBody: 'Under a sky full of rain, two hearts found shelter in each other. The world went quiet, the moment stayed, and forever quietly began.',
    zShape: '9:16', zSize: 290, zGap: 15, zY: 940, zTag: 'EVERY DAY WITH YOU IS MY FAVOURITE DAY',
    zTagSize: 24, zTagGap: 70, zFooter: 'www.yourstudio.com', zColor: '#e8e8e8', zBorder: 0, zImgs: [],
    rBg: '#4b0f12', rWinY: 300, rWinW: 868, rWinH: 760, rTitle: 'Hold The Moments', rTitleFont: 'Italiana',
    rTitleSize: 96, rTextGap: 175, rBodySize: 30, rColor: '#f4e9e4', rFooter: 'stories by yourname',
    rBody: 'Some moments ask nothing of us except to be held a little longer. A hand reaching for yours, a quiet laugh, a promise made without words. We kept this one so that years from now, we can return to it and remember exactly how it felt to begin.',
    pCredit1: 'PHOTOGRAPHER // NAME', pCredit2: 'A FILM BY // STUDIO', pCredit3: 'VIDEOGRAPHER // NAME', pCreditY: 1790,
  };

  function spaced(ctx, txt, x, y, spacing) {
    const chars = [...txt];
    const widths = chars.map(ch => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let cx = x - total / 2;
    ctx.textAlign = 'left';
    chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += widths[i] + spacing; });
    ctx.textAlign = 'center';
  }

  // Cut a gap in the top line(s) so the monogram sits in it.
  function cutGap(ctx, y, half, h) {
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(W / 2 - half, y - h / 2, half * 2, h); ctx.restore();
  }

  function monogram(ctx, o, y) {
    const ms = o.monoSize;
    ctx.font = `400 ${ms}px ${o._serif}`;
    ctx.fillText(o.mono1, W / 2 - ms * 0.05, y);
    ctx.font = `${ms * 0.8}px ${o._script}`;
    ctx.fillText(o.mono2, W / 2 + ms * 0.1, y - ms * 0.02);
  }

  // Each shape draws its border and monogram; returns the box used for side text.
  const SHAPES = {
    classic(ctx, o, b) {
      ctx.beginPath(); ctx.roundRect(b.L, b.T, b.R - b.L, b.B - b.T, o.radius); ctx.stroke();
      if (o._mono) { cutGap(ctx, b.T, o.monoSize * 0.7, 24); monogram(ctx, o, b.T - o.monoSize * 0.04); }
    },
  };

  // "Quote" frame: no border. Header + big title at top, quote block + footer at bottom.
  function renderQuote(ctx, o) {
    const sans = `"${o.qSans}", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    ctx.fillStyle = o.qColorTop;
    if (o.qLabel) { ctx.font = `600 23px ${sans}`; ctx.fillText(o.qLabel, W / 2, 95); }
    if (o.qBy) { ctx.font = `36px ${o._script}`; ctx.fillText(o.qBy, W / 2, 142); }
    if (o.qTitle) {
      ctx.font = `500 ${o.qTitleSize}px ${sans}`;
      const tw = ctx.measureText(o.qTitle).width, maxW = W - 120;
      if (tw > maxW) ctx.font = `500 ${o.qTitleSize * maxW / tw}px ${sans}`;
      spaced(ctx, o.qTitle, W / 2, o.qTitleY, o.qTitleSize * 0.02);
    }
    if (o.qSub) { ctx.font = `${o.qTitleSize * 0.55}px ${o._script}`; ctx.fillText(o.qSub, W / 2, o.qTitleY + o.qGapSub); }

    ctx.fillStyle = o.qColorBottom;
    const lines = String(o.qBody || '').split('\n'), lh = o.qBodySize * 1.3;
    ctx.font = `500 ${o.qBodySize}px ${sans}`;
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, o.qBodyY + (i - (lines.length - 1) / 2) * lh));
    if (o.qFooter) {
      ctx.save(); ctx.globalAlpha = 0.85;
      ctx.font = `400 17px "IBM Plex Mono", Consolas, monospace`;
      spaced(ctx, o.qFooter, W / 2, H - 86, 1.5);
      ctx.restore();
    }
  }

  // "Senja" frame: two-line script title with quote marks and a small subtitle.
  function renderSenja(ctx, o) {
    const sans = `"${o.sSans}", "Segoe UI", sans-serif`, T = o.sTitleY, fs = o.sTitleSize;
    ctx.fillStyle = o.sColor; ctx.strokeStyle = o.sColor;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    ctx.font = `${fs}px ${o._script}`;
    ctx.fillText(o.sLine1, W / 2 - fs * 0.18, T);
    ctx.fillText(o.sLine2, W / 2 + fs * 0.32, T + o.sGap);
    if (o.sQuotes) {
      const w1 = ctx.measureText(o.sLine1).width, w2 = ctx.measureText(o.sLine2).width;
      ctx.font = `700 ${fs * 0.75}px Georgia, "Times New Roman", serif`;
      ctx.fillText('“', W / 2 - fs * 0.18 - w1 / 2 - fs * 0.12, T - fs * 0.32);
      ctx.fillText('”', W / 2 + fs * 0.32 + w2 / 2 + fs * 0.14, T + o.sGap - fs * 0.22);
    }
    if (o.sSub) {
      ctx.font = `400 ${Math.round(fs * 0.13)}px ${sans}`;
      const lines = String(o.sSub).split('\n'), lh = fs * 0.2;
      lines.forEach((ln, i) => ctx.fillText(ln, W / 2 - fs * 0.45, T + o.sGap + fs * 0.62 + i * lh));
    }

  }

  // "Setem" frame: opaque background, white stamp with perforated edges,
  // transparent window inside the stamp where the video shows through.
  function renderSetem(ctx, o) {
    const sw = o.tStampW, sh = sw * 1.277, x = (W - sw) / 2, y = o.tStampY - sh / 2;
    const r = o.tPerf, step = r * 2.55;

    // 1. stamp paper
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, sw, sh);
    // 2. perforations: half-circles bitten out along every edge
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    const bite = (cx, cy) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); };
    const nx = Math.max(2, Math.round(sw / step)), ny = Math.max(2, Math.round(sh / step));
    for (let i = 0; i <= nx; i++) { const cx = x + sw * i / nx; bite(cx, y); bite(cx, y + sh); }
    for (let j = 1; j < ny; j++) { const cy = y + sh * j / ny; bite(x, cy); bite(x + sw, cy); }
    ctx.restore();
    // 3. background everywhere outside the stamp (drawn behind it)
    ctx.save(); ctx.globalCompositeOperation = 'destination-over';
    if (ready(o.tBgImg)) {
      ctx.fillStyle = `rgba(0,0,0,${o.tBgTint / 100})`; ctx.fillRect(0, 0, W, H);
      placeMedia(ctx, o.tBgImg, 0, 0, W, H, o.adj && o.adj['setem.bg'], o.bgBlurOn === false ? 0 : o.bgBlur, o._scale);
    } else {
      const g = ctx.createRadialGradient(W * 0.45, H * 0.4, 50, W / 2, H / 2, H * 0.75);
      g.addColorStop(0, o.tBg1); g.addColorStop(1, o.tBg2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    // 4. window for the video
    const b = o.tBorder;
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(x + b, y + b, sw - b * 2, sh - b * 2);
    ctx.restore();

    // 5. caption under the stamp, right of centre
    const ts = o.tTextSize, tx = W / 2 + sw * 0.18, ty = y + sh + ts * 1.5;
    ctx.fillStyle = o.tTextColor; ctx.strokeStyle = o.tTextColor;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = `italic 500 ${ts}px ${o._serif}`;
    const ls = ts * 0.12;
    const drawLs = (t, yy) => { let cx = tx; for (const ch of t) { ctx.fillText(ch, cx, yy); cx += ctx.measureText(ch).width + ls; } return cx - ls; };
    drawLs(o.tLine1, ty);
    const end = o.tLine2 ? drawLs(o.tLine2, ty + ts * 1.25) : tx;
    if (o.tSwoosh && o.tLine2) {
      const sy = ty + ts * 1.95, sx = tx + (end - tx) * 0.45;
      ctx.save(); ctx.lineWidth = Math.max(1.5, ts * 0.06); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy + ts * 0.1);
      ctx.bezierCurveTo(sx + (end - sx) * 0.35, sy - ts * 0.25, sx + (end - sx) * 0.7, sy + ts * 0.15, end + ts * 0.1, sy - ts * 0.12);
      ctx.stroke(); ctx.restore();
    }
    ctx.textAlign = 'center';
  }

  // "Kolaj" frame: five bordered photo slots (photos optional; empty slots stay
  // transparent so the video shows), names + credit top-left, note top-right, credits at the bottom.
  // ---- Editable layouts (Collage, Moment): slot rectangles and text anchors ----
  const LAYOUT_DEFAULTS = {
    kolaj: () => ({ slots: KOLAJ_SLOTS.map(r => r.slice()), names: [92, 122], note: [983, 140], brands: [396, 1795] }),
    cascade: () => ({ v: 2, ratio: 4 / 3, slots: [[330, 386, 204, 272], [542, 549, 339, 452], [176, 682, 341, 455], [448, 1160, 261, 348]],
                      mono: [540, 235], label1: [200, 640], label2: [700, 510], name1: [300, 1215], name2: [830, 1066],
                      quote: [540, 1600], footer: [540, 1850] }),
    momen: () => ({ v: 3, ratio: 16 / 9, slots: MOMEN_SLOTS.map(r => r.slice()), label: [232, 145], names: [100, 145],
                    note: [759, 300], para: [79, 1640], brand: [540, 1870] }),
  };
  function layoutOf(o, id) {
    const d = LAYOUT_DEFAULTS[id](), L = o.layouts && o.layouts[id];
    if (!L || (d.v && L.v !== d.v)) return d;   // a layout saved for an older design is ignored
    for (const k in d) if (L[k] && !(k === 'slots' && L[k].length !== d[k].length)) d[k] = JSON.parse(JSON.stringify(L[k]));
    return d;
  }
  // Remember where each movable thing was drawn, for drag-to-move in the editor.
  function hit(o, id, label, x, y, w, h, resizable) { if (o._hits) o._hits.push({ id, label, x, y, w, h, resizable: !!resizable }); }
  const widest = (ctx, lines) => Math.max(1, ...lines.map(l => ctx.measureText(l).width));

  function renderKolaj(ctx, o) {
    const dy = o.kShiftY, imgs = o.kImgs || [], lay = LAYOUT_DEFAULTS.kolaj();
    ctx.strokeStyle = o.kColor; ctx.fillStyle = o.kColor;

    lay.slots.forEach(([x, y, w, h], i) => {
      y += dy;
      const im = imgs[i];
      if (ready(im)) placeMedia(ctx, im, x, y, w, h, o.adj && o.adj['kolaj.' + (i + 1)], 0, o._scale);
      else if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, o.kColor);
      ctx.lineWidth = o.kBorder; ctx.strokeRect(x, y, w, h);
      hit(o, 'slots.' + i, 'Slot ' + (i + 1), x, y, w, h, true);
    });

    // top-left: names and credit
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const [L, T] = lay.names, ns = o.kNameSize;
    const ws = [];
    ctx.font = `400 25px ${o._serif}`; ctx.fillText(o.kFrom, L, T); ws.push(ctx.measureText(o.kFrom).width);
    ctx.font = `${ns}px ${o._script}`; ctx.fillText(o.kName1, L + 4, T + ns * 1.15); ws.push(4 + ctx.measureText(o.kName1).width);
    ctx.font = `${ns * 0.38}px ${o._script}`; ctx.fillText(o.kJoin, L + 6, T + ns * 1.7);
    ctx.font = `${ns}px ${o._script}`; ctx.fillText(o.kName2, L + ns * 0.55, T + ns * 1.95); ws.push(ns * 0.55 + ctx.measureText(o.kName2).width);
    const cy = T + ns * 1.95 + 58;
    ctx.font = `400 25px ${o._serif}`;
    ctx.fillText('-', L, cy); ctx.fillText('-', L, cy + 32);
    ctx.fillText(o.kRole, L, cy + 72); ws.push(ctx.measureText(o.kRole).width);
    ctx.font = `700 27px ${o._serif}`; ctx.fillText(o.kCredit, L, cy + 104); ws.push(ctx.measureText(o.kCredit).width);
    hit(o, 'names', 'Names & credit', L - 6, T - 28, Math.max(...ws) + 16, cy + 104 + 14 - (T - 28));

    // top-right: short note, right aligned
    ctx.textAlign = 'right'; ctx.font = `400 17px ${o._serif}`;
    const [nx, ny] = lay.note, nl = String(o.kPara || '').split('\n'), nw = widest(ctx, nl);
    nl.forEach((ln, i) => ctx.fillText(ln, nx, ny + i * 21));
    hit(o, 'note', 'Note', nx - nw - 6, ny - 18, nw + 12, nl.length * 21 + 10);

    // bottom: credits (anchor = left credit's centre)
    if (o.kShowBrands) {
      const [bx, by] = lay.brands;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      ctx.font = `italic 600 22px ${o._serif}`; ctx.fillText(o.kBrand1, bx, by);
      const w1 = ctx.measureText(o.kBrand1).width;
      ctx.font = `400 22px ${o._serif}`; ctx.fillText('x', bx + 176, by);
      ctx.font = `500 26px ${o._serif}`; spaced(ctx, o.kBrand2, bx + 324, by, 2);
      const w2 = ctx.measureText(o.kBrand2).width + 2 * o.kBrand2.length;
      hit(o, 'brands', 'Bottom credits', bx - w1 / 2 - 8, by - 22, 324 + w2 / 2 + w1 / 2 + 16, 44);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  }
  function renderMomen(ctx, o) {
    const dy = o.mShiftY, imgs = o.mImgs || [], sans = `"${o.mSans}", "Segoe UI", sans-serif`;
    const lay = layoutOf(o, 'momen'), S = lay.slots;
    if (o.mBgOn) {
      if (ready(o.mBgImg)) {
        placeMedia(ctx, o.mBgImg, 0, 0, W, H, o.adj && o.adj['momen.bg'], o.bgBlurOn === false ? 0 : o.bgBlur, o._scale);
        ctx.fillStyle = `rgba(0,0,0,${o.mBgTint / 100})`; ctx.fillRect(0, 0, W, H);
      } else {
        const g = ctx.createRadialGradient(W * 0.55, H * 0.35, 80, W / 2, H / 2, H * 0.8);
        g.addColorStop(0, o.mBg1); g.addColorStop(1, o.mBg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
    }
    const has = i => ready(imgs[i]);
    if (o.mBgOn) {   // empty slots become see-through holes
      ctx.save(); ctx.globalCompositeOperation = 'destination-out';
      S.forEach(([x, y, w, h], i) => { if (!has(i)) ctx.fillRect(x, y + dy, w, h); });
      ctx.restore();
    }
    ctx.strokeStyle = o.mColor; ctx.lineWidth = o.mBorder;
    S.forEach(([x, y, w, h], i) => {   // in order, so a later photo overlaps an earlier one
      if (has(i)) placeMedia(ctx, imgs[i], x, y + dy, w, h, o.adj && o.adj['momen.' + (i + 1)], 0, o._scale);
      else if (o._preview) slotNumber(ctx, i + 1, x, y + dy, w, h, o.mColor);
      ctx.strokeRect(x, y + dy, w, h);
      hit(o, 'slots.' + i, 'Slot ' + (i + 1), x, y + dy, w, h, true);
    });

    ctx.fillStyle = o.mColor; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const ns = o.mNameSize;
    const [lx, ly] = lay.label;
    ctx.font = `500 24px ${sans}`; ctx.fillText(o.mLabel, lx, ly);
    hit(o, 'label', 'Top label', lx - 6, ly - 26, ctx.measureText(o.mLabel).width + 12, 36);
    const [nx, ny] = lay.names;
    ctx.font = `${ns}px ${o._script}`;
    ctx.fillText(o.mName1, nx, ny + ns * 1.0);
    ctx.fillText(o.mName2, nx + ns * 3.1, ny + ns * 1.95);
    const nW = Math.max(ctx.measureText(o.mName1).width, ns * 3.1 + ctx.measureText(o.mName2).width);
    hit(o, 'names', 'Names', nx - 6, ny + ns * 0.25, nW + 12, ns * 1.95);

    ctx.font = `400 19px ${sans}`;
    const [tx, ty] = lay.note, tl = String(o.mNote || '').split('\n');
    tl.forEach((ln, i) => ctx.fillText(ln, tx, ty + dy + i * 28));
    hit(o, 'note', 'Right note', tx - 6, ty + dy - 22, widest(ctx, tl) + 12, tl.length * 28 + 8);
    const [px, py] = lay.para, pl = String(o.mPara || '').split('\n');
    pl.forEach((ln, i) => ctx.fillText(ln, px, py + dy + i * 28));
    hit(o, 'para', 'Bottom note', px - 6, py + dy - 22, widest(ctx, pl) + 12, pl.length * 28 + 8);

    if (o.mShowBrand && o.mBrand) {
      const [bx, by] = lay.brand;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `500 24px ${sans}`; ctx.fillText(o.mBrand, bx, by);
      const bw = ctx.measureText(o.mBrand).width;
      hit(o, 'brand', 'Studio name', bx - bw / 2 - 8, by - 20, bw + 16, 40);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  }

  // ---- "Flourish" frame: thin line border, scroll ornaments in the corners, names joined by a heart ----
  function heartPath(ctx, cx, cy, s) {   // s = width; point at the bottom
    const h = s * 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, cy + h * 0.5);
    ctx.bezierCurveTo(cx - s * 0.62, cy + h * 0.02, cx - s * 0.55, cy - h * 0.6, cx, cy - h * 0.22);
    ctx.bezierCurveTo(cx + s * 0.55, cy - h * 0.6, cx + s * 0.62, cy + h * 0.02, cx, cy + h * 0.5);
    ctx.closePath();
  }
  function spiral(ctx, cx, cy, r, turns, start, dir) {   // r shrinks to 0 over `turns`
    const steps = Math.ceil(turns * 40);
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = start + dir * t * turns * Math.PI * 2, rr = r * (1 - t * 0.85);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  // One corner ornament, drawn in "reference units" (1 unit = 1/6 px of the 675-wide reference).
  // Origin = the corner; the top line runs along +x and the side line along +y. Symmetric across the diagonal.
  function cornerOrnament(ctx) {
    const sp = (x, y, r, t, a, d) => spiral(ctx, x, y, r, t, a, d);
    // two big lobes; each starts where the heart outline ends, so the knot reads as one line
    sp(52, -48, 70, 1.45, -Math.PI / 2, -1);
    sp(-48, 52, 70, 1.45, Math.PI, 1);
    // the heart's outer line: from the top of the upper lobe, round the corner, to the side lobe
    ctx.beginPath();
    ctx.moveTo(52, -118);
    ctx.bezierCurveTo(150, -120, 180, 40, 105, 105);
    ctx.bezierCurveTo(40, 180, -120, 150, -118, 52);
    ctx.stroke();
    // little four-point star inside the knot
    ctx.beginPath();
    const cx = 50, cy = 46, a = 16, b = 5;
    ctx.moveTo(cx, cy - a); ctx.lineTo(cx + b, cy - b); ctx.lineTo(cx + a, cy); ctx.lineTo(cx + b, cy + b);
    ctx.lineTo(cx, cy + a); ctx.lineTo(cx - b, cy + b); ctx.lineTo(cx - a, cy); ctx.lineTo(cx - b, cy - b);
    ctx.closePath(); ctx.fill();

    for (const flip of [false, true]) {   // the chain of small scrolls along the top, mirrored down the side
      ctx.save();
      if (flip) ctx.transform(0, 1, 1, 0, 0, 0);
      // hook from the heart into the first small curl
      ctx.beginPath();
      ctx.moveTo(138, 30);
      ctx.bezierCurveTo(160, 40, 192, 34, 206, 22);
      ctx.stroke();
      sp(206, -12, 34, 1.55, Math.PI / 2, -1);
      // S-scroll: curl, wave, curl, then the border line
      sp(300, -12, 34, 1.55, Math.PI / 2, 1);
      ctx.beginPath();
      ctx.moveTo(300, 22);
      ctx.bezierCurveTo(345, 24, 352, -42, 395, -44);
      ctx.bezierCurveTo(425, -46, 440, -40, 446, -36);
      ctx.stroke();
      sp(446, -4, 32, 1.55, -Math.PI / 2, 1);
      ctx.restore();
    }
  }
  function renderFlourish(ctx, o) {
    const m = o.fMargin, L = m, T = m, R = W - m, B = H - m * 1.1, k = o.fOrn / 100 * (1.6 / 6), reach = 500 * k;
    ctx.strokeStyle = o.fColor; ctx.fillStyle = o.fColor; ctx.lineWidth = o.fLineW;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // straight lines between the ornaments; the sides can stay open in the middle like the reference
    const single = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const line = (x1, y1, x2, y2) => {   // border lines: one line, or two thin parallel lines
      if (!o.fDouble) return single(x1, y1, x2, y2);
      const g = Math.max(3, o.fLineW * 1.4), vx = x1 === x2, lw = ctx.lineWidth;
      ctx.lineWidth = Math.max(1, lw * 0.6);
      single(x1 - (vx ? g : 0), y1 - (vx ? 0 : g), x2 - (vx ? g : 0), y2 - (vx ? 0 : g));
      single(x1 + (vx ? g : 0), y1 + (vx ? 0 : g), x2 + (vx ? g : 0), y2 + (vx ? 0 : g));
      ctx.lineWidth = lw;
    };
    line(L + reach, T, R - reach, T);
    line(L + reach, B, R - reach, B);
    if (o.fOpenSides) {
      const topEnd = T + (B - T) * 0.25, botStart = T + (B - T) * 0.68;
      line(L, T + reach, L, topEnd); line(L, botStart, L, B - reach);
      line(R, T + reach, R, topEnd); line(R, botStart, R, B - reach);
    } else {
      line(L, T + reach, L, B - reach); line(R, T + reach, R, B - reach);
    }
    // four mirrored corner ornaments
    for (const [x, y, sx, sy] of [[L, T, 1, 1], [R, T, -1, 1], [L, B, 1, -1], [R, B, -1, -1]]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(sx * k, sy * k);
      ctx.lineWidth = o.fLineW * 1.35 / k;   // the scrolls are a little bolder than the lines, as in the reference
      cornerOrnament(ctx);
      ctx.restore();
    }

    // names joined by an outlined heart, with a swash after the second name
    const ns = o.fNameSize, ty = o.fTextY;
    ctx.font = `${ns}px ${o._script}`; ctx.textBaseline = 'alphabetic';
    const w1 = ctx.measureText(o.fName1).width, w2 = ctx.measureText(o.fName2).width, hw = ns * 0.8;
    let total = w1 + hw + w2;
    const maxW = R - L - 120;
    let fs = ns;
    if (total > maxW) { fs = ns * maxW / total; ctx.font = `${fs}px ${o._script}`; }
    const s = fs / ns, x0 = W / 2 - total * s / 2;
    ctx.textAlign = 'left';
    ctx.fillText(o.fName1, x0, ty);
    const hx = x0 + w1 * s + hw * s / 2, hy = ty - fs * 0.3;
    ctx.save(); ctx.lineWidth = Math.max(2.5, fs * 0.035);
    heartPath(ctx, hx, hy, fs * 0.7); ctx.stroke();
    const x2 = hx + hw * s / 2;
    ctx.fillText(o.fName2, x2, ty);
    const ex = x2 + w2 * s;   // swash trailing after the second name
    ctx.beginPath(); ctx.moveTo(ex - fs * 0.05, ty - fs * 0.05);
    ctx.bezierCurveTo(ex + fs * 0.35, ty - fs * 0.2, ex + fs * 0.55, ty - fs * 0.02, ex + fs * 0.9, ty - fs * 0.12);
    ctx.stroke(); ctx.restore();

    // thin line with a small filled heart in the middle
    if (o.fHeartLine) {
      const ly = ty + ns * 0.42, half = Math.min(300, total * s / 2 + 20), gap = 26;
      ctx.save(); ctx.lineWidth = Math.max(1.5, o.fLineW * 0.8);
      single(W / 2 - half, ly, W / 2 - gap, ly); single(W / 2 + gap, ly, W / 2 + half, ly);
      heartPath(ctx, W / 2, ly - 2, 30); ctx.fill();
      ctx.restore();
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `500 ${Math.round(ns * 0.62)}px ${o._serif}`;
    spaced(ctx, o.fDate, W / 2, ty + o.fGapDate, 3);
  }

  // Handle (@username): one layer for every frame. Size, place and colour are adjustable.
  // ---- "Movie Poster": handwritten title, starring line, spaced tagline and film credits ----
  function renderPoster(ctx, o) {
    const hand = `"${o.pTitleFont}", "Segoe Script", cursive`, cond = `Oswald, "Arial Narrow", sans-serif`;
    const fs = o.pTitleSize, cx = W / 2 + fs * 0.1, T = o.pTitleY;
    ctx.save();
    ctx.fillStyle = o.pColor; ctx.strokeStyle = o.pColor;
    if (o.pGlow) { ctx.shadowColor = o.pColor; ctx.shadowBlur = 18; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

    // stacked title, tilted a little like handwriting
    ctx.save();
    ctx.translate(cx, T); ctx.rotate(-0.07);
    ctx.font = `${fs * 0.34}px ${hand}`; ctx.fillText(o.pLine1, -fs * 0.42, -fs * 0.72);
    ctx.font = `${fs}px ${hand}`; ctx.fillText(o.pLine2, -fs * 0.12, 0);
    const w2 = ctx.measureText(o.pLine2).width;
    ctx.font = `${fs * 0.34}px ${hand}`; ctx.fillText(o.pLine3, w2 / 2 + fs * 0.05, fs * 0.28);
    ctx.font = `${fs * 1.08}px ${hand}`; ctx.fillText(o.pLine4, -fs * 0.05, fs * 0.98);
    const w4 = ctx.measureText(o.pLine4).width;
    if (o.pSwash) {   // brush stroke trailing off the last word
      ctx.lineWidth = Math.max(3, fs * 0.04); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-fs * 0.05 - w4 * 0.25, fs * 1.12);
      ctx.bezierCurveTo(w4 * 0.1, fs * 1.24, w4 * 0.55, fs * 1.18, w4 * 0.5 + fs * 0.75, fs * 1.04);
      ctx.stroke();
    }
    ctx.restore();

    // starring
    const sy = T + o.pStarGap;
    ctx.font = `600 ${Math.round(fs * 0.1)}px ${cond}`; spaced(ctx, o.pStarLabel, W / 2, sy, 2);
    ctx.font = `700 ${Math.round(fs * 0.2)}px ${cond}`; spaced(ctx, o.pStars, W / 2, sy + fs * 0.24, 2);

    // spaced tagline
    ctx.shadowBlur = o.pGlow ? 8 : 0;
    ctx.font = `400 26px Montserrat, "Segoe UI", sans-serif`;
    spaced(ctx, o.pTag.split('').join(' '), W / 2, o.pTagY, 9);

    // credits: left, centre, right
    ctx.font = `600 21px ${cond}`;
    const y = o.pCreditY;
    ctx.textAlign = 'left'; ctx.fillText(o.pCredit1, 140, y);
    ctx.textAlign = 'center'; ctx.fillText(o.pCredit2, W / 2, y);
    ctx.textAlign = 'right'; ctx.fillText(o.pCredit3, W - 140, y);
    ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  }

  // ---- "Story": solid colour page with a window for the video, a title, a paragraph and a footer ----
  function wrapLines(ctx, text, maxW) {
    const out = [];
    String(text || '').split('\n').forEach(par => {
      let line = '';
      par.split(/\s+/).filter(Boolean).forEach(w => {
        const t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    return out;
  }
  function renderStory(ctx, o) {
    const ww = o.rWinW, wh = o.rWinH, wx = (W - ww) / 2, wy = o.rWinY;
    ctx.fillStyle = o.rBg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(wx, wy, ww, wh); ctx.restore();
    if (o._hits) o._hits.push({ id: 'window', label: 'Window', x: wx, y: wy, w: ww, h: wh });

    ctx.fillStyle = o.rColor; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const ty = wy + wh + o.rTextGap;
    ctx.font = `400 ${o.rTitleSize}px "${o.rTitleFont}", ${o._serif}`;
    const tw = ctx.measureText(o.rTitle).width, maxT = W - 140;
    if (tw > maxT) ctx.font = `400 ${o.rTitleSize * maxT / tw}px "${o.rTitleFont}", ${o._serif}`;
    ctx.fillText(o.rTitle, W / 2, ty);

    const bs = o.rBodySize, lh = bs * 1.42;
    ctx.font = `400 ${bs}px ${o._serif}`;
    const lines = wrapLines(ctx, o.rBody, Math.min(ww, W - 160));
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, ty + bs * 2.6 + i * lh));

    if (o.rFooter) {
      ctx.font = `400 26px ${o._serif}`;
      spaced(ctx, '-  ' + o.rFooter.split('').join(' ') + '  -', W / 2, H - 130, 7);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  }

  // ---- "Trio": three boxes side by side, a spaced line of text below, a footer ----
  function trioBoxes(o) {
    const r = { '9:16': 16 / 9, '4:5': 5 / 4, '1:1': 1 }[o.zShape] || 16 / 9;
    const w = o.zSize, h = Math.round(w * r), g = o.zGap, total = w * 3 + g * 2, x0 = (W - total) / 2, y0 = o.zY - h / 2;
    return [0, 1, 2].map(i => [x0 + i * (w + g), y0, w, h]);
  }
  function renderTrio(ctx, o) {
    const boxes = trioBoxes(o), imgs = o.zImgs || [];
    boxes.forEach(([x, y, w, h], i) => {
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['trio.' + (i + 1)], 0, o._scale);
      else if (o._preview) {
        ctx.save(); ctx.strokeStyle = o.zColor; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
        ctx.strokeRect(x, y, w, h); ctx.restore();
        slotNumber(ctx, i + 1, x, y, w, h, o.zColor);
      }
      if (o.zBorder > 0) { ctx.save(); ctx.strokeStyle = o.zColor; ctx.lineWidth = o.zBorder; ctx.strokeRect(x, y, w, h); ctx.restore(); }
    });
    const bottom = boxes[0][1] + boxes[0][3];
    ctx.fillStyle = o.zColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `300 ${o.zTagSize}px Montserrat, "Segoe UI", sans-serif`;
    spaced(ctx, o.zTag, W / 2, bottom + o.zTagGap, o.zTagSize * 0.08);
    if (o.zFooter) { ctx.font = `400 24px Montserrat, "Segoe UI", sans-serif`; spaced(ctx, o.zFooter, W / 2, H - 120, 2); }
  }

  // ---- "Amour": three boxes across the top, a big display title, a short caption ----
  function renderAmour(ctx, o) {
    const r = { '9:16': 16 / 9, '4:5': 5 / 4, '3:4': 4 / 3, '1:1': 1 }[o.aShape] || 16 / 9;
    const w = o.aSize, h = Math.round(w * r), g = o.aGap, x0 = (W - (w * 3 + g * 2)) / 2, imgs = o.aImgs || [];
    for (let i = 0; i < 3; i++) {
      const x = x0 + i * (w + g), y = o.aTop;
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['amour.' + (i + 1)], 0, o._scale);
      else if (o._preview) {
        ctx.save(); ctx.strokeStyle = o.aColor; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
        ctx.strokeRect(x, y, w, h); ctx.restore();
        slotNumber(ctx, i + 1, x, y, w, h, o.aColor);
      }
    }
    ctx.fillStyle = o.aColor; ctx.strokeStyle = o.aColor; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const fs = o.aTitleSize, ty = o.aTitleY, font = `400 ${fs}px "${o.aTitleFont}", ${o._serif}`;
    ctx.font = font;
    const tracking = fs * 0.04, chars = [...o.aTitle], widths = chars.map(c => ctx.measureText(c).width);
    let total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1), k = 1;
    if (total > W - 120) { k = (W - 120) / total; ctx.font = `400 ${fs * k}px "${o.aTitleFont}", ${o._serif}`; }
    let cx = W / 2 - total * k / 2;
    ctx.textAlign = 'left';
    chars.forEach((c, i) => {
      ctx.fillText(c, cx, ty);
      if (o.aSpark && c.toUpperCase() === 'A' && !chars.slice(0, i).some(p => p.toUpperCase() === 'A')) {
        // small four-point star tucked under the first A, like the reference's ornament
        const sx = cx + widths[i] * k / 2, sy = ty - fs * k * 0.16, a = fs * k * 0.07, b = a * 0.25;
        ctx.beginPath();
        ctx.moveTo(sx, sy - a); ctx.lineTo(sx + b, sy - b); ctx.lineTo(sx + a, sy); ctx.lineTo(sx + b, sy + b);
        ctx.lineTo(sx, sy + a); ctx.lineTo(sx - b, sy + b); ctx.lineTo(sx - a, sy); ctx.lineTo(sx - b, sy - b);
        ctx.closePath(); ctx.fill();
      }
      cx += (widths[i] + tracking) * k;
    });
    ctx.textAlign = 'center';
    const bs = o.aBodySize, lh = bs * 1.35;
    ctx.font = `400 ${bs}px Montserrat, "Segoe UI", sans-serif`;
    const lines = wrapLines(ctx, String(o.aBody || '').toUpperCase(), W - 220);
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, ty + bs * 2.2 + i * lh));
    if (o.aLine) {
      const ly = ty + bs * 2.2 + (lines.length - 1) * lh + bs * 1.1;
      ctx.save(); ctx.globalAlpha = 0.6; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(W / 2 - 160, ly); ctx.lineTo(W / 2 + 160, ly); ctx.stroke(); ctx.restore();
    }
    ctx.textBaseline = 'middle';
  }

  // ---- "Grid 3x3": nine cells (each exactly 9:16 when there is no margin) ----
  function gridCells(o) {
    const m = o.gMargin, g = o.gGap, w = (W - 2 * m - 2 * g) / 3, h = (H - 2 * m - 2 * g) / 3, out = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out.push([m + c * (w + g), m + r * (h + g), w, h]);
    return out;
  }
  function renderGrid(ctx, o) {
    const cells = gridCells(o), imgs = o.gImgs || [], gray = o.gGray || [];
    if (o.gGapOn) {   // coloured lines between the cells (and round the edge when there is a margin)
      ctx.fillStyle = o.gGapColor; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalCompositeOperation = 'destination-out';
      cells.forEach(([x, y, w, h], i) => { if (!ready(imgs[i])) ctx.fillRect(x, y, w, h); });
      ctx.restore();
    }
    cells.forEach(([x, y, w, h], i) => {
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['grid.' + (i + 1)], 0, o._scale, true, !!gray[i]);
      else if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, '#ffffff');
    });
  }

  // ---- "Filmstrip": three stacked wide boxes, slanted two-line script, save-the-date line ----
  function stripBoxes(o) {
    const x = (W - o.lW) / 2, hs = [o.lH1, o.lH2, o.lH3], out = [];
    let y = o.lTop;
    hs.forEach(h => { out.push([x, y, o.lW, h]); y += h + o.lGap; });
    return out;
  }
  function renderStrip(ctx, o) {
    const imgs = o.lImgs || [];
    stripBoxes(o).forEach(([x, y, w, h], i) => {
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['strip.' + (i + 1)], 0, o._scale);
      else if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, '#ffffff');
      if (o.lBorder > 0) {
        ctx.save(); ctx.strokeStyle = o.lBorderColor; ctx.lineWidth = o.lBorder;
        ctx.strokeRect(x - o.lBorder / 2, y - o.lBorder / 2, w + o.lBorder, h + o.lBorder); ctx.restore();
      }
    });
    // slanted script, two lines
    const fs = o.lScriptSize;
    ctx.save();
    ctx.fillStyle = o.lColor; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.translate(W / 2 + 40, o.lTextY); ctx.rotate(o.lAngle * Math.PI / 180);
    ctx.font = `${fs}px "${o.lFont}", ${o._script}`;
    ctx.fillText(o.lLine1, -fs * 0.9, -fs * 0.35);
    ctx.fillText(o.lLine2, fs * 0.1, fs * 0.6);
    ctx.restore();
    // bottom-right: date + SAVE THE DATE
    const ds = o.lDateSize, by = H - 90;
    ctx.save(); ctx.fillStyle = o.lColor; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.font = `italic 700 ${ds}px Montserrat, "Segoe UI", sans-serif`;
    ctx.fillText(o.lSave, W - 60, by);
    const sw = ctx.measureText(o.lSave).width;
    ctx.font = `italic 300 ${ds}px Montserrat, "Segoe UI", sans-serif`;
    ctx.fillText(o.lDate, W - 60 - sw - ds * 0.4, by);
    ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  }

  // ---- "Photo Strip": photo-booth strip of three boxes on a dark panel, names across it ----
  function boothLayout(o) {
    const r = { '9:16': 16 / 9, '4:5': 5 / 4, '1:1': 1 }[o.bShape] || 5 / 4, pad = o.bPad;
    let w = o.bW, h = w * r;
    const maxH = H - 260;   // keep room for the label and footer
    if (h * 3 + pad * 4 > maxH) { h = (maxH - pad * 4) / 3; w = h / r; }
    const sw = w + pad * 2, sh = h * 3 + pad * 4, sx = (W - sw) / 2;
    const sy = Math.min(Math.max(o.bY - sh / 2, 110), H - 130 - sh);
    const boxes = [0, 1, 2].map(i => [sx + pad, sy + pad + i * (h + pad), w, h]);
    return { sx, sy, sw, sh, boxes };
  }
  function renderBooth(ctx, o) {
    const L = boothLayout(o), imgs = o.bImgs || [];
    ctx.save(); ctx.globalAlpha = o.bPanelAlpha / 100; ctx.fillStyle = o.bPanel; ctx.fillRect(L.sx, L.sy, L.sw, L.sh); ctx.restore();
    L.boxes.forEach(([x, y, w, h], i) => {
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(x, y, w, h); ctx.restore();
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['booth.' + (i + 1)], 0, o._scale);
      else if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, '#ffffff');
    });
    ctx.fillStyle = o.bColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `500 26px Montserrat, "Segoe UI", sans-serif`;
    spaced(ctx, o.bTop, W / 2, Math.max(50, L.sy - 50), 7);
    ctx.font = `500 22px Montserrat, "Segoe UI", sans-serif`;
    spaced(ctx, o.bFooter, W / 2, Math.min(H - 40, L.sy + L.sh + 55), 6);
    // names: the first straddles the strip's left edge, the second its right edge
    ctx.font = `${o.bNameSize}px "${o.bFont}", ${o._script}`; ctx.textBaseline = 'alphabetic';
    ctx.fillText(o.bName1, L.sx + o.bNameSize * 0.15, o.bName1Y);
    ctx.fillText(o.bName2, L.sx + L.sw - o.bNameSize * 0.05, o.bName2Y);
    ctx.textBaseline = 'middle';
  }

  // ---- "Quad 2x2": four 9:16 cells, an info card on one of them ----
  function quadCells(o) {
    const g = o.uGap, w = (W - g) / 2, h = (H - g) / 2;
    return [[0, 0, w, h], [w + g, 0, w, h], [0, h + g, w, h], [w + g, h + g, w, h]];
  }
  function renderQuad(ctx, o) {
    const cells = quadCells(o), imgs = o.uImgs || [], gray = o.uGray || [];
    ctx.fillStyle = o.uGapColor; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    cells.forEach(([x, y, w, h], i) => { if (!ready(imgs[i])) ctx.fillRect(x, y, w, h); });
    ctx.restore();
    cells.forEach(([x, y, w, h], i) => {
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['quad.' + (i + 1)], 0, o._scale, true, !!gray[i]);
      else if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, '#ffffff');
    });
    if (!o.uCardOn) return;
    // see-through card with a thin border, names, two detail items and the date
    const [cx, cy, cw, chh] = cells[Math.min(3, Math.max(0, o.uCard - 1))];
    const kh = chh * 0.43, ky = cy + chh * (o.uCardY / 100) - kh / 2, kx = cx + 4, kw = cw - 8;
    ctx.save();
    ctx.globalAlpha = o.uCardAlpha / 100; ctx.fillStyle = o.uCardBg; ctx.fillRect(kx, ky, kw, kh);
    ctx.globalAlpha = 0.45; ctx.strokeStyle = o.uCardText; ctx.lineWidth = 2; ctx.strokeRect(kx, ky, kw, kh);
    ctx.globalAlpha = 1; ctx.fillStyle = o.uCardText; ctx.textBaseline = 'alphabetic';
    const ns = o.uNameSize, serif = `"Playfair Display", ${o._serif}`;
    ctx.textAlign = 'center';
    ctx.font = `700 ${ns}px ${serif}`; ctx.fillText(o.uName1, cx + cw * 0.46, ky + kh * 0.24);
    ctx.font = `700 ${ns * 0.55}px ${serif}`; ctx.fillText('&', cx + cw * 0.26, ky + kh * 0.36);
    ctx.font = `700 ${ns}px ${serif}`; ctx.fillText(o.uName2, cx + cw * 0.6, ky + kh * 0.38);
    ctx.font = `700 ${Math.round(ns * 0.33)}px Montserrat, "Segoe UI", sans-serif`;
    ctx.fillText(o.uLeft, cx + cw * 0.3, ky + kh * 0.66);
    ctx.fillText(o.uRight, cx + cw * 0.72, ky + kh * 0.66);
    ctx.fillText(o.uDate, cx + cw * 0.5, ky + kh * 0.88);
    ctx.restore();
    ctx.textBaseline = 'middle';
  }

  // ---- "Cascade": four staggered photos with white borders, monogram, small labels, names, quote ----
  function renderCascade(ctx, o) {
    const lay = layoutOf(o, 'cascade'), imgs = o.xImgs || [], col = o.xColor;
    lay.slots.forEach(([x, y, w, h], i) => {
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['cascade.' + (i + 1)], 0, o._scale);
      else if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, col);
      if (o.xBorder > 0) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = o.xBorder; ctx.strokeRect(x, y, w, h); ctx.restore(); }
      hit(o, 'slots.' + i, 'Photo ' + (i + 1), x, y, w, h, true);
    });
    ctx.save();
    ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const serif = `"Playfair Display", ${o._serif}`;
    // monogram: two serif letters overlapping
    const [mx, my] = lay.mono, ms = o.xMonoSize;
    ctx.font = `400 ${ms}px ${serif}`;
    ctx.fillText(o.xMono1, mx - ms * 0.12, my);
    ctx.font = `italic 400 ${ms * 0.95}px ${serif}`;
    ctx.fillText(o.xMono2, mx + ms * 0.14, my + ms * 0.06);
    hit(o, 'mono', 'Monogram', mx - ms * 0.6, my - ms * 0.6, ms * 1.2, ms * 1.2);
    // small labels
    const [ax, ay] = lay.label1; ctx.font = `46px ${o._script}`; ctx.fillText(o.xLabel1, ax, ay);
    const aw = ctx.measureText(o.xLabel1).width; hit(o, 'label1', 'Label 1', ax - aw / 2 - 6, ay - 30, aw + 12, 60);
    const [bx, by] = lay.label2; ctx.font = `italic 500 32px ${serif}`; ctx.fillText(o.xLabel2, bx, by);
    const bw = ctx.measureText(o.xLabel2).width; hit(o, 'label2', 'Label 2', bx - bw / 2 - 6, by - 24, bw + 12, 48);
    // names, widely spaced
    const ns = o.xNameSize;
    ctx.font = `400 ${ns}px ${serif}`;
    const spW = t => [...t].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + ns * 0.55 * Math.max(0, [...t].length - 1);
    const [n1x, n1y] = lay.name1, w1 = spW(o.xName1.toUpperCase()); spaced(ctx, o.xName1.toUpperCase(), n1x, n1y, ns * 0.55);
    hit(o, 'name1', 'Name 1', n1x - w1 / 2 - 6, n1y - ns * 0.6, w1 + 12, ns * 1.2);
    const [n2x, n2y] = lay.name2, w2 = spW(o.xName2.toUpperCase()); spaced(ctx, o.xName2.toUpperCase(), n2x, n2y, ns * 0.55);
    hit(o, 'name2', 'Name 2', n2x - w2 / 2 - 6, n2y - ns * 0.6, w2 + 12, ns * 1.2);
    // quote
    const [qx, qy] = lay.quote, ql = String(o.xQuote || '').split('\n');
    ctx.font = `italic 400 24px ${serif}`;
    ql.forEach((ln, i) => ctx.fillText(ln, qx, qy + i * 36));
    hit(o, 'quote', 'Quote', qx - 330, qy - 24, 660, ql.length * 36 + 12);
    // footer
    const [fx, fy] = lay.footer;
    ctx.font = `700 26px Montserrat, "Segoe UI", sans-serif`; spaced(ctx, o.xFooter, fx, fy, 4);
    ctx.globalAlpha = 0.7; ctx.font = `400 15px Montserrat, "Segoe UI", sans-serif`; spaced(ctx, '•  ' + o.xTagline + '  •', fx, fy + 30, 3);
    hit(o, 'footer', 'Footer', fx - 260, fy - 24, 520, 70);
    ctx.restore();
  }

  // ---- "Split": big photo on one half, coloured panel with three numbered photos on the other ----
  function splitBoxes(o) {
    const x0 = o.vSide === 'left' ? 0 : W / 2, dy = o.vShift, w = 276, h = 368;
    return { x0, boxes: [[x0 + 57, 440 + dy, w, h], [x0 + 207, 830 + dy, w, h], [x0 + 57, 1220 + dy, w, h]] };
  }
  function renderSplit(ctx, o) {
    const { x0, boxes } = splitBoxes(o), bigX = x0 === 0 ? W / 2 : 0, imgs = o.vImgs || [];
    // big photo/video half
    if (ready(o.vBig)) placeMedia(ctx, o.vBig, bigX, 0, W / 2, H, Object.assign({ mode: 'fill' }, o.adj && o.adj['split.big']), 0, o._scale);
    else if (o._preview) slotNumber(ctx, 'Big', bigX, 0, W / 2, H, '#ffffff');
    // coloured panel with see-through boxes
    ctx.fillStyle = o.vPanel; ctx.fillRect(x0, 0, W / 2, H);
    boxes.forEach(([x, y, w, h], i) => {
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(x, y, w, h); ctx.restore();
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['split.' + (i + 1)], 0, o._scale);
      else if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, '#ffffff');
      if (o.vBorder > 0) { ctx.save(); ctx.strokeStyle = o.vColor; ctx.lineWidth = o.vBorder; ctx.strokeRect(x, y, w, h); ctx.restore(); }
    });
    ctx.fillStyle = o.vColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (o.vLabels) {   // (1) right of box 1, (2) left of box 2, (3) right of box 3
      ctx.font = `400 30px "Cormorant Garamond", ${o._serif}`;
      const [a, b, c] = boxes;
      spaced(ctx, '(1)', a[0] + a[2] + 70, a[1] + a[3] / 2, 4);
      spaced(ctx, '(2)', b[0] - 70, b[1] + b[3] / 2, 4);
      spaced(ctx, '(3)', c[0] + c[2] + 70, c[1] + c[3] / 2, 4);
    }
    // script quote at the top of the panel
    const qs = o.vQuoteSize, lines = String(o.vQuote || '').split('\n');
    ctx.font = `${qs}px ${o._script}`;
    lines.forEach((ln, i) => ctx.fillText(ln, x0 + W / 4 + 60, 250 + o.vShift + (i - (lines.length - 1) / 2) * qs * 0.95));
  }

  // ---- "Mosaic": three columns of three photos, the side columns sit half a box lower ----
  // Slots: 1-3 left column (top to bottom), 4-6 middle, 7-9 right.
  function mosaicLayout(o) {
    const M = 70, G = o.wGap, cw = (W - 2 * M - 2 * G) / 3;
    const [rw, rh] = String(o.wRatio || '2:3').split(':').map(Number), h = cw * rh / rw, off = h / 2;
    const span = 3 * h + 2 * G + off, y0 = (H - span) / 2, boxes = [];
    [0, 1, 2].forEach(col => {
      const x = M + col * (cw + G), top = col === 1 ? y0 : y0 + off;
      for (let r = 0; r < 3; r++) boxes.push([x, top + r * (h + G), cw, h]);
    });
    return { M, G, cw, h, off, y0, boxes,
      title: [M + cw / 2, y0 + off / 2], date: [M + 2 * (cw + G) + cw / 2, y0 + off / 2],
      names: [W / 2, y0 + 3 * h + 2 * G + off / 2], sideMax: cw + 2 * Math.min(G, M) - 16, midMax: cw + 2 * G - 16, maxH: off * 0.62 };
  }
  function fitScript(ctx, o, text, size, maxW) {   // shrink the script text until it fits its space
    let fs = size;
    for (;;) { ctx.font = `${fs}px ${o._script}`; if (ctx.measureText(text).width <= maxW || fs <= 20) return fs; fs -= 2; }
  }
  function renderMosaic(ctx, o) {
    const L = mosaicLayout(o), imgs = o.wImgs || [];
    if (o.wPaperOn) { ctx.fillStyle = o.wPaper; ctx.fillRect(0, 0, W, H); }
    L.boxes.forEach(([x, y, w, h], i) => {
      const gray = i >= 3 && i <= 5 ? o.wMidGray : o.wSideGray;
      if (!o.wPaperOn) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(x, y, w, h); ctx.restore(); }
      if (ready(imgs[i])) placeMedia(ctx, imgs[i], x, y, w, h, o.adj && o.adj['mosaic.' + (i + 1)], 0, o._scale, true, gray);
      else {   // empty box: soft grey so the layout shows (numbered in the editor preview)
        if (o.wPaperOn) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(x, y, w, h); ctx.restore(); }
        if (o._preview) slotNumber(ctx, i + 1, x, y, w, h, '#888888');
      }
      if (o.wBorder > 0) { ctx.save(); ctx.strokeStyle = o.wColor; ctx.lineWidth = o.wBorder; ctx.strokeRect(x, y, w, h); ctx.restore(); }
    });
    ctx.fillStyle = o.wColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [[o.wTitle, L.title, L.sideMax], [o.wDate, L.date, L.sideMax], [o.wNames, L.names, L.midMax]].forEach(([t, [x, y], mw]) => {
      if (!t) return;
      fitScript(ctx, o, t, Math.min(o.wTextSize, L.maxH), mw); ctx.fillText(t, x, y);
    });
  }
  window.FRAMES_mosaicLayout = mosaicLayout;

  function renderHandle(ctx, o) {
    if (!o.showHandle || !o.handle) return;
    const size = o.handleSize, txt = o.handleCaps ? o.handle.toUpperCase() : o.handle, gap = size * 0.27;
    ctx.save();
    ctx.fillStyle = o.handleColor; ctx.globalAlpha = o.handleOpacity / 100;
    ctx.font = `600 ${size}px Montserrat, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const pos = o.handlePos, edge = o.handleEdge;
    if (pos === 'left' || pos === 'right') {
      ctx.translate(pos === 'left' ? edge : W - edge, H / 2 + o.handleShift);
      ctx.rotate(pos === 'left' ? -Math.PI / 2 : Math.PI / 2);
      spaced(ctx, txt, 0, 0, gap);
    } else {
      spaced(ctx, txt, W / 2 + o.handleShift, pos === 'top' ? edge : H - edge, gap);
    }
    ctx.restore();
  }

  function render(ctx, input) {
    const o = Object.assign({}, DEFAULTS, input);
    renderBase(ctx, o);
    renderHandle(ctx, o);
  }

  function renderBase(ctx, o) {
    o._serif = `"${o.serifFont}", "Times New Roman", serif`;
    o._script = `"${o.scriptFont}", "Segoe Script", cursive`;
    o._mono = o.showMono && (o.mono1 || o.mono2);

    ctx.clearRect(0, 0, W, H);
    if (o.shade) {
      const g = ctx.createLinearGradient(0, H * 0.68, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.68, W, H * 0.32);
    }
    if (o.style === 'quote') { renderQuote(ctx, o); return; }
    if (o.style === 'senja') { renderSenja(ctx, o); return; }
    if (o.style === 'setem') { renderSetem(ctx, o); return; }
    if (o.style === 'kolaj') { renderKolaj(ctx, o); return; }
    if (o.style === 'momen') { renderMomen(ctx, o); return; }
    if (o.style === 'flourish') { renderFlourish(ctx, o); return; }
    if (o.style === 'poster') { renderPoster(ctx, o); return; }
    if (o.style === 'story') { renderStory(ctx, o); return; }
    if (o.style === 'trio') { renderTrio(ctx, o); return; }
    if (o.style === 'amour') { renderAmour(ctx, o); return; }
    if (o.style === 'grid') { renderGrid(ctx, o); return; }
    if (o.style === 'strip') { renderStrip(ctx, o); return; }
    if (o.style === 'booth') { renderBooth(ctx, o); return; }
    if (o.style === 'quad') { renderQuad(ctx, o); return; }
    if (o.style === 'cascade') { renderCascade(ctx, o); return; }
    if (o.style === 'split') { renderSplit(ctx, o); return; }
    if (o.style === 'mosaic') { renderMosaic(ctx, o); return; }
    ctx.strokeStyle = o.color; ctx.fillStyle = o.color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = o.lineW;

    const m = o.margin, b = { L: m, T: m * 1.98, R: W - m, B: H - m * 1.55 };
    (SHAPES[o.style] || SHAPES.classic)(ctx, o, b);

    const ty = o.textY, ns = o.nameSize;
    ctx.font = `500 44px ${o._serif}`;
    spaced(ctx, o.title, W / 2, ty - o.gapTitle, 3);
    ctx.font = `${ns}px ${o._script}`;
    const nameW = ctx.measureText(o.names).width, maxW = b.R - b.L - 80;
    if (nameW > maxW) ctx.font = `${ns * maxW / nameW}px ${o._script}`;
    ctx.fillText(o.names, W / 2, ty);
    ctx.font = `500 38px ${o._serif}`;
    spaced(ctx, o.date, W / 2, ty + o.gapDate, 4);
  }

  window.FRAMES = { W, H, list: FRAME_LIST, defaults: DEFAULTS, render, blurCover, placeMedia,
    layoutDefaults: id => ((id === 'momen' || id === 'cascade') && LAYOUT_DEFAULTS[id]) ? LAYOUT_DEFAULTS[id]() : null };   // Moment and Cascade are editable
})();
