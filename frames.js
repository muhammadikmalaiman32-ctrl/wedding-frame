/* Shared frame renderer — used by the home gallery (thumbnails) and the editor.
   Add a new frame: add an entry to FRAME_LIST and a shape function in SHAPES. */
(function () {
  const W = 1080, H = 1920;

  const FRAME_LIST = [
    { id: 'classic', name: 'Klasik', desc: 'Garisan bucu bulat, monogram memecah garisan atas.' },
    { id: 'quote', name: 'Quote', desc: 'Tajuk besar di atas, petikan di bawah, tanpa garisan.',
      thumbBg: 'linear-gradient(180deg, #f3e9dc 0%, #ead3b9 42%, #b89676 66%, #5a473a 82%, #3a2e27 100%)' },
    { id: 'senja', name: 'Senja', desc: 'Tajuk script dua baris dengan tanda petik, tag nama berpanah.',
      thumbBg: 'linear-gradient(180deg, #4b5672 0%, #8a7f98 20%, #d99a8e 32%, #e7b48f 38%, #6f6e70 52%, #4a4a4d 75%, #2a2a2c 100%)' },
  ];

  const DEFAULTS = {
    style: 'classic', mono1: 'A', mono2: 'J', monoSize: 180, showMono: true,
    title: 'WEDDING', names: 'Anna e Junior', date: '15.05.2026',
    nameSize: 100, textY: 1610, gapTitle: 100, gapDate: 95,
    handle: '@YOURHANDLE', showHandle: true,
    scriptFont: 'Great Vibes', serifFont: 'Cormorant Garamond',
    color: '#ffffff', lineW: 3, margin: 69, radius: 24, shade: false,
    qLabel: 'Quote by', qBy: 'Aiman & Farah', qTitle: 'SEHIDUP SEMATI', qSub: 'Dalam satu doa',
    qBody: 'Kita tidak dipertemukan secara kebetulan,\ntapi dengan izin-Nya pada waktu yang paling tepat.\n" Semoga kekal bersama hingga ke syurga "',
    qFooter: 'Instagram.com/yourhandle', qSans: 'Jost',
    qTitleSize: 96, qTitleY: 467, qGapSub: 80, qBodyY: 1650, qBodySize: 21,
    qColorTop: '#3b2414', qColorBottom: '#ffffff',
    sLine1: 'Melihat', sLine2: 'Senja', sSub: 'mengumpul memori\ndi setiap kilometer',
    sTitleSize: 190, sTitleY: 270, sGap: 215, sQuotes: true, sColor: '#ffffff', sSans: 'Poppins',
    sTag1: 'username1', sTag2: 'username2', sTagY: 1075, sShowTags: true, sDoodle: true,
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
    if (o.qBy) { ctx.font = `36px ${o._script}`; ctx.fillText(o.qBy, W / 2, 132); }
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

  // "Senja" frame: two-line script title with quote marks, small subtitle,
  // two name tags with dashed arrows, optional hand-drawn dash doodles.
  function tagPill(ctx, o, txt, cx, cy, sans) {
    ctx.font = `500 19px ${sans}`;
    const label = txt + '  ›', tw = ctx.measureText(label).width, h = 38, w = tw + 62;
    const x = cx - w / 2, y = cy - h / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(38,38,40,0.82)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(x + 21, cy, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
    ctx.fillText(label, x + 41, cy + 1);
    ctx.restore();
    return { x, y, w, h };
  }
  function dashedArrow(ctx, x1, y1, cx, cy, x2, y2) {   // from (x1,y1) curving to (x2,y2), head at end
    ctx.save(); ctx.setLineDash([9, 8]); ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    const a = Math.atan2(y2 - cy, x2 - cx), s = 16;
    ctx.beginPath();
    ctx.moveTo(x2 - s * Math.cos(a - 0.5), y2 - s * Math.sin(a - 0.5));
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - s * Math.cos(a + 0.5), y2 - s * Math.sin(a + 0.5));
    ctx.stroke(); ctx.restore();
  }
  function doodleArc(ctx, cx, cy, rx, ry, from, to, n) {   // broken brush strokes along an ellipse
    ctx.save(); ctx.lineWidth = 7; ctx.lineCap = 'round';
    const step = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const a0 = from + i * step, a1 = a0 + step * 0.62;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, a0, a1); ctx.stroke();
    }
    ctx.restore();
  }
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

    if (o.sShowTags) {
      const y = o.sTagY;
      const p1 = tagPill(ctx, o, o.sTag1, 280, y, sans);
      const p2 = tagPill(ctx, o, o.sTag2, 862, y - 30, sans);
      ctx.strokeStyle = o.sColor;
      dashedArrow(ctx, W / 2 - 70, y + 90, W / 2 - 150, y + 20, p1.x + p1.w + 8, y + 10);
      dashedArrow(ctx, W / 2 + 90, y + 80, W / 2 + 170, y - 20, p2.x - 8, y - 30);
    }
    if (o.sDoodle) {
      doodleArc(ctx, 60, 1180, 205, 118, -Math.PI * 0.62, Math.PI * 0.62, 6);   // around side mirror
      doodleArc(ctx, 655, 1345, 95, 95, -Math.PI * 0.4, Math.PI * 0.4, 3);      // around speedometer
      doodleArc(ctx, 875, 1420, 150, 135, -Math.PI * 0.45, Math.PI * 0.5, 5);   // around right handle
    }
  }

  function render(ctx, input) {
    const o = Object.assign({}, DEFAULTS, input);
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
    ctx.strokeStyle = o.color; ctx.fillStyle = o.color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = o.lineW;

    const m = o.margin, b = { L: m, T: m * 1.98, R: W - m, B: H - m * 1.55 };
    (SHAPES[o.style] || SHAPES.classic)(ctx, o, b);

    if (o.showHandle && o.handle) {
      ctx.save();
      ctx.translate(b.L + 70, (b.T + b.B) / 2); ctx.rotate(-Math.PI / 2);
      ctx.font = `600 30px Montserrat, "Segoe UI", sans-serif`;
      ctx.globalAlpha = 0.92;
      spaced(ctx, o.handle.toUpperCase(), 0, 0, 8);
      ctx.restore();
    }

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

  window.FRAMES = { W, H, list: FRAME_LIST, defaults: DEFAULTS, render };
})();
