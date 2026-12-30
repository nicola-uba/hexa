// Penna comune a tutti i disegni: contorno a inchiostro e colori piatti. Nessun accesso al DOM.
export const INK = '#1d2440';
export function pen(g, w) {
  g.lineJoin = g.lineCap = 'round';
  const shape = (q, fill, ink = w) => { if (fill) { g.fillStyle = fill; g.fill(q); } if (ink) { g.strokeStyle = INK; g.lineWidth = ink; g.stroke(q); } };
  const oval = (x, y, a, b, rot = 0) => { const q = new Path2D(); q.ellipse(x, y, a, b, rot, 0, 2 * Math.PI); return q; };
  const d = {
    g,
    p: (path, fill, ink) => shape(new Path2D(path), fill, ink),
    e: (x, y, a, b, fill, ink, rot) => shape(oval(x, y, a, b, rot), fill, ink),
    c: (x, y, r, fill, ink) => shape(oval(x, y, r, r), fill, ink),
    r: (x, y, a, b, rad, fill, ink) => { const q = new Path2D(); q.roundRect(x, y, a, b, rad); shape(q, fill, ink); },
    l: (path, color = INK, width = w) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(new Path2D(path)); },
    // tubo: linea colorata con il contorno
    t: (path, color, width) => { d.l(path, INK, width + 2 * w); d.l(path, color, width); },
    // più cerchi fusi in una sola sagoma
    blob: (list, fill) => { list.forEach(([x, y, r]) => { g.strokeStyle = INK; g.lineWidth = 2 * w; g.stroke(oval(x, y, r, r)); }); list.forEach(([x, y, r]) => d.c(x, y, r, fill, 0)); },
    star: (x, y, R, r, fill, ink, n = 5) => d.p('M' + Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, k = i % 2 ? r : R; return `${(x + k * Math.cos(a)).toFixed(2)} ${(y + k * Math.sin(a)).toFixed(2)}`; }).join('L') + 'Z', fill, ink),
    turn: (a, fn, x = 40, y = 30) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); fn(); g.restore(); },
    at: (x, y, s, fn) => { g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); },
  };
  return d;
}
