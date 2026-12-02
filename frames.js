/* Shared frame renderer — used by the home gallery (thumbnails) and the editor.
   Add a new frame: add an entry to FRAME_LIST and a shape function in SHAPES. */
(function () {
  const W = 1080, H = 1920;

  const FRAME_LIST = [
    { id: 'classic', name: 'Klasik', desc: 'Garisan bucu bulat, monogram memecah garisan atas.' },
    { id: 'double', name: 'Garisan Berkembar', desc: 'Dua garisan selari untuk rupa lebih formal.' },
    { id: 'arch', name: 'Gerbang', desc: 'Atas melengkung macam pintu gerbang, monogram di dalam.' },
    { id: 'corners', name: 'Bucu Minimal', desc: 'Hanya bucu sudut, ruang video paling luas.' },
  ];

  const DEFAULTS = {
    style: 'classic', mono1: 'A', mono2: 'J', monoSize: 180, showMono: true,
    title: 'WEDDING', names: 'Anna e Junior', date: '15.05.2026',
    nameSize: 100, textY: 1610, gapTitle: 100, gapDate: 95,
    handle: '@YOURHANDLE', showHandle: true,
    scriptFont: 'Great Vibes', serifFont: 'Cormorant Garamond',
    color: '#ffffff', lineW: 3, margin: 69, radius: 24, shade: false,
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
    double(ctx, o, b) {
      const d = 16 + o.lineW * 2;
      ctx.beginPath(); ctx.roundRect(b.L, b.T, b.R - b.L, b.B - b.T, o.radius); ctx.stroke();
      ctx.save(); ctx.lineWidth = Math.max(1, o.lineW * 0.6);
      ctx.beginPath(); ctx.roundRect(b.L + d, b.T + d, b.R - b.L - d * 2, b.B - b.T - d * 2, Math.max(0, o.radius - d / 2)); ctx.stroke();
      ctx.restore();
      if (o._mono) { cutGap(ctx, b.T + d / 2, o.monoSize * 0.7, d + 24); monogram(ctx, o, b.T + d / 2 - o.monoSize * 0.04); }
    },
    arch(ctx, o, b) {
      const w = b.R - b.L, ar = w / 2, top = b.T + o.monoSize * 0.2, r = o.radius;
      ctx.beginPath();
      ctx.moveTo(b.L, top + ar);
      ctx.arc(b.L + ar, top + ar, ar, Math.PI, 0);
      ctx.lineTo(b.R, b.B - r);
      ctx.arcTo(b.R, b.B, b.R - r, b.B, r);
      ctx.lineTo(b.L + r, b.B);
      ctx.arcTo(b.L, b.B, b.L, b.B - r, r);
      ctx.closePath(); ctx.stroke();
      if (o._mono) monogram(ctx, o, top + o.monoSize * 0.85);
    },
    corners(ctx, o, b) {
      const len = 150 + o.radius * 2, r = o.radius;
      const corner = (x, y, sx, sy) => {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * len);
        ctx.lineTo(x, y + sy * r);
        ctx.quadraticCurveTo(x, y, x + sx * r, y);
        ctx.lineTo(x + sx * len, y);
        ctx.stroke();
      };
      corner(b.L, b.T, 1, 1); corner(b.R, b.T, -1, 1); corner(b.L, b.B, 1, -1); corner(b.R, b.B, -1, -1);
      if (o._mono) monogram(ctx, o, b.T);
    },
  };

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
