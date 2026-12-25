// رسم التقرير على صفحات A4 (canvas يشكّل الحروف العربية صحيحاً) ثم جمعها في PDF
class Sheet {
  constructor(title, sub, foot) { Object.assign(this, { title, sub, foot, pages: [], W: 1240, H: 1754, M: 70 }); this.add(); }
  font(s, w = 400) { this.g.font = `${w} ${s}px "IBM Plex Sans Arabic", system-ui, sans-serif`; }
  add() {
    const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; this.pages.push(c);
    const g = this.g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, this.W, this.H); g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillStyle = '#5E1224'; g.fillRect(0, 0, this.W, 130); g.fillStyle = '#C8102E'; g.fillRect(0, 130, this.W, 8);
    g.fillStyle = '#fff'; this.font(42, 700); g.fillText(this.title, this.W - this.M, 50); this.font(24); g.fillText(this.sub, this.W - this.M, 98);
    g.direction = 'ltr'; g.textAlign = 'left'; this.font(28, 700); g.fillText('BAK United Contracting', this.M, 66); g.direction = 'rtl'; g.textAlign = 'right';
    this.y = 170;
  }
  need(h) { if (this.y + h > this.H - 90) this.add(); }
  wrap(t, w) {
    const out = [];
    for (const para of String(t ?? '').replace(/[\u2066\u2069]/g, '').split('\n')) {
      let line = '';
      for (const word of para.split(/\s+/)) { const n = line ? line + ' ' + word : word; if (line && this.g.measureText(n).width > w) { out.push(line); line = word; } else line = n; }
      out.push(line);
    }
    return out;
  }
  head(t, room = 130) { this.need(room); this.y += 14; this.g.fillStyle = '#5E1224'; this.font(29, 700); this.g.fillText(t, this.W - this.M, this.y + 20); this.y += 50; }
  text(t) { this.font(25); this.g.fillStyle = '#221'; for (const l of this.wrap(t, this.W - 2 * this.M)) { this.need(38); this.font(25); this.g.fillStyle = '#221'; this.g.fillText(ltr(l), this.W - this.M, this.y + 18); this.y += 38; } }
  table(cols, rows) {                 // cols: [[العنوان، العرض النسبي]]
    const tot = cols.reduce((a, c) => a + c[1], 0), full = this.W - 2 * this.M, ws = cols.map(c => c[1] / tot * full);
    const row = (cells, hd) => {
      this.font(hd ? 23 : 24, hd ? 700 : 400);
      const ls = cells.map((t, i) => this.wrap(t, ws[i] - 24)), h = Math.max(...ls.map(l => l.length)) * 34 + 16;
      if (this.y + h > this.H - 90) { this.add(); if (!hd) row(cols.map(c => c[0]), true); }
      this.font(hd ? 23 : 24, hd ? 700 : 400);
      let x = this.W - this.M; const g = this.g;
      ls.forEach((l, i) => {
        if (hd) { g.fillStyle = '#F6E6E9'; g.fillRect(x - ws[i], this.y, ws[i], h); }
        g.strokeStyle = '#C9B4B9'; g.strokeRect(x - ws[i], this.y, ws[i], h);
        g.fillStyle = hd ? '#5E1224' : '#221'; l.forEach((t, j) => g.fillText(ltr(t), x - 12, this.y + 26 + j * 34)); x -= ws[i];
      });
      this.y += h;
    };
    row(cols.map(c => c[0]), true); rows.forEach(r => row(r)); this.y += 10;
  }
  async photos(list) {                // [{url, cap}] صورتان في الصف
    const w = (this.W - 2 * this.M - 30) / 2, h = w * .75;
    for (let i = 0; i < list.length; i += 2) {
      this.need(h + 90);
      for (const [k, p] of list.slice(i, i + 2).entries()) {
        const x = this.W - this.M - w - k * (w + 30), g = this.g; g.fillStyle = '#EEE6E7'; g.fillRect(x, this.y, w, h);
        try {
          const m = new Image(); m.src = p.url; await m.decode();
          const s = Math.min(w / m.width, h / m.height); g.drawImage(m, x + (w - m.width * s) / 2, this.y + (h - m.height * s) / 2, m.width * s, m.height * s);
        } catch { this.missing = (this.missing || 0) + 1; }
        this.font(22); g.fillStyle = '#221'; this.wrap(p.cap, w).slice(0, 2).forEach((t, j) => g.fillText(ltr(t), x + w, this.y + h + 22 + j * 30));
      }
      this.y += h + 90;
    }
  }
  end() {
    this.pages.forEach((c, i) => { const g = this.g = c.getContext('2d'); this.font(20); g.fillStyle = '#6B5A5E'; g.fillText(this.foot, this.W - this.M, this.H - 40); g.textAlign = 'left'; g.fillText(`صفحة ${i + 1} من ${this.pages.length}`, this.M, this.H - 40); g.textAlign = 'right'; });
    return this.pages.map(c => c.toDataURL('image/jpeg', .86));
  }
}
async function pdfBlob(pages) {
  if (!window.jspdf) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/jspdf.umd.min.js'; s.onload = res; s.onerror = () => rej(new Error('jspdf')); document.head.append(s); });
  const d = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  pages.forEach((p, i) => { const m = d.getImageProperties(p), l = m.width > m.height; d.addPage('a4', l ? 'l' : 'p'); d.addImage(p, 'JPEG', 0, 0, l ? 297 : 210, l ? 210 : 297); });
  d.deletePage(1);
  return d.output('blob');
}
