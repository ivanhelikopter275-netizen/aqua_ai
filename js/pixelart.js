/* Small pixel-art rendering engine: authors sprites as ASCII row-grids,
   then auto-shades each material run with a 5-tone "cylinder" ramp
   (highlight ~30% across, darkening toward the far edge) and adds a
   1px outline — the technique real pixel art uses for rounded volume,
   instead of flat 2-tone blocks. */
(() => {
  'use strict';

  const RAMPS = {
    teal:   ['#0d2b29', '#184e4a', '#2a746f', '#4a9d97', '#8fc9c2'],
    red:    ['#340810', '#5c121a', '#8f1e26', '#c8323b', '#e2707a'],
    amber:  ['#3a2704', '#63430c', '#9c6a1f', '#c99a3f', '#eec678'],
    gold:   ['#4a3a08', '#7a5c10', '#b3891f', '#e0b445', '#f5dc9a'],
    bone:   ['#544e40', '#7a7263', '#a29c8a', '#c9c2b0', '#f5efe2'],
    leaf:   ['#132a15', '#20431f', '#3a682f', '#598f3f', '#8ab85f'],
    wood:   ['#180f08', '#3c2716', '#5a3a22', '#7a5233', '#9c724c'],
    ink:    ['#000000', '#0a0706', '#171310', '#241d18', '#332921'],
    orange: ['#3a1604', '#66270a', '#a3441a', '#d66a2e', '#f4995a']
  };

  function shadeIndex(t, tones) {
    const highlight = 0.32;
    const d = Math.abs(t - highlight) / (t < highlight ? highlight : 1 - highlight);
    let v = 1 - Math.pow(d, 1.35);
    v *= (1 - t * 0.18);
    v = Math.max(0, Math.min(1, v));
    return Math.min(tones - 1, Math.floor(v * tones));
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* rows: array of equal-length strings. key: {char: rampName}. '.' is transparent. */
  function paintSprite(canvas, rows, key, cssScale) {
    const h = rows.length, w = rows[0].length;
    rows.forEach(r => { if (r.length !== w) throw new Error('pixelart row length mismatch: ' + r); });
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const filled = new Uint8Array(w * h);

    for (let y = 0; y < h; y++) {
      const row = rows[y];
      let runStart = 0;
      while (runStart < w) {
        const ch = row[runStart];
        if (ch === '.') { runStart++; continue; }
        let runEnd = runStart;
        while (runEnd < w && row[runEnd] === ch) runEnd++;
        const len = runEnd - runStart;
        const spec = key[ch];
        const flat = spec.endsWith(':flat');
        const ramp = RAMPS[flat ? spec.slice(0, -5) : spec];
        for (let x = runStart; x < runEnd; x++) {
          let toneIdx;
          if (flat) {
            /* flat surfaces (floors, cushions, walls) get a gentle whole-sprite
               top-lit falloff instead of a per-run cylinder highlight, which
               would otherwise make every strip read as a rounded rod. */
            const lightT = 1 - y / h;
            toneIdx = Math.max(0, Math.min(ramp.length - 1, Math.round(1 + lightT * (ramp.length - 2))));
          } else {
            const t = len > 1 ? (x - runStart) / (len - 1) : 0.3;
            toneIdx = shadeIndex(t, ramp.length);
          }
          const tone = ramp[toneIdx];
          const [r, g, b] = hexToRgb(tone);
          const idx = (y * w + x) * 4;
          img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;
          filled[y * w + x] = 1;
        }
        runStart = runEnd;
      }
    }

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (filled[y * w + x]) continue;
        const n = (x > 0 && filled[y * w + x - 1]) || (x < w - 1 && filled[y * w + x + 1]) ||
                  (y > 0 && filled[(y - 1) * w + x]) || (y < h - 1 && filled[(y + 1) * w + x]);
        if (n) {
          const idx = (y * w + x) * 4;
          img.data[idx] = 10; img.data[idx + 1] = 7; img.data[idx + 2] = 6; img.data[idx + 3] = 255;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    if (cssScale) {
      canvas.style.width = (w * cssScale) + 'px';
      canvas.style.height = (h * cssScale) + 'px';
    }
  }

  window.PixelArt = { paintSprite, RAMPS };
})();
