import { courses, earlier, essay, experience, paper, person, projects, toolkit } from '../data/portfolio';

// Every sentence on the site becomes a point. Points are placed by text
// similarity (TF-IDF cosine, force layout), and searched with BM25.
// Everything runs once, in the browser, in a few milliseconds.

const STOPWORDS = new Set(
  'a an and are as at be but by can do for from has have how i in into is it its me my of on or our so that the their them then they this to was we were what when which with you your'.split(' '),
);

export function normalize(word) {
  let w = word.toLowerCase();
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
  if (w.length > 4 && /([bdgmnprt])\1$/.test(w)) w = w.slice(0, -1);
  return w;
}

export function tokenize(text) {
  const words = text.normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[A-Za-z0-9]+/g);
  if (!words) return [];
  return words.filter((w) => w.length > 1 && !STOPWORDS.has(w.toLowerCase())).map(normalize);
}

const sentences = (text) => text.split(/(?<=[.?!])\s+(?=[A-Z0-9“"])/).filter(Boolean);

function buildPoints() {
  const points = [];
  const add = (source, kind, target, text, group) => points.push({ id: points.length, source, kind, target, text, group });

  for (const p of projects) {
    const target = { type: 'project', id: p.id };
    add(p.title, 'Project', target, p.summary, p.id);
    p.body.forEach((para) => sentences(para).forEach((s) => add(p.title, 'Project', target, s, p.id)));
    add(p.title, 'Project', target, `Built with ${p.stack.join(', ')}.`, p.id);
  }
  for (const e of earlier) add(e.title, 'Earlier project', { type: 'anchor', id: 'projects' }, `${e.title}: ${e.note}.`, 'earlier');
  const paperTarget = { type: 'anchor', id: 'research' };
  add('DocMatchNet-JEPA', 'Paper', paperTarget, paper.title, 'paper');
  paper.body.forEach((para) => sentences(para).forEach((s) => add('DocMatchNet-JEPA', 'Paper', paperTarget, s, 'paper')));
  add('Unseen Hands', 'Review', paperTarget, essay.title, 'essay');
  add('Unseen Hands', 'Review', paperTarget, essay.body, 'essay');
  for (const job of experience) {
    const target = { type: 'anchor', id: 'experience' };
    add(job.org, 'Experience', target, `${job.role}, ${job.org}.`, job.id);
    job.points.forEach((para) => sentences(para).forEach((s) => add(job.org, 'Experience', target, s, job.id)));
  }
  const about = { type: 'anchor', id: 'about' };
  for (const t of toolkit) for (const item of t.items) add(item, t.group, about, `${item}, in my ${t.group.toLowerCase()} toolkit.`, 'toolkit');
  for (const c of courses) add(c.title, 'Course', about, `${c.title}, ${c.by}, ${c.year}.`, 'courses');
  add(person.name, 'About', about, `${person.role} in ${person.city}, building ${person.focus}.`, 'about');
  return points;
}

// Small deterministic PRNG, so the map has the same shape on every visit.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function layout(points, vectors) {
  const n = points.length;
  const rand = mulberry32(20261212);
  const groups = [...new Set(points.map((p) => p.group))];

  // Neighbour graph: each point's five most similar points, plus its own document.
  const edges = [];
  for (let i = 0; i < n; i += 1) {
    const sims = [];
    for (let j = 0; j < n; j += 1) {
      if (i === j) continue;
      let s = 0;
      const [a, b] = vectors[i].size < vectors[j].size ? [vectors[i], vectors[j]] : [vectors[j], vectors[i]];
      for (const [t, v] of a) {
        const w = b.get(t);
        if (w) s += v * w;
      }
      // Sentences of one document stay together; separate tools do not.
      if (points[i].group === points[j].group && points[i].group !== 'toolkit') s += 0.35;
      if (s > 0.04) sims.push([j, s]);
    }
    sims.sort((x, y) => y[1] - x[1]);
    for (const [j, s] of sims.slice(0, 5)) edges.push([i, j, Math.min(1, s)]);
  }

  const pos = points.map((p) => {
    const g = groups.indexOf(p.group);
    const angle = (g / groups.length) * Math.PI * 2;
    return [Math.cos(angle) * 0.6 + (rand() - 0.5) * 0.3, Math.sin(angle) * 0.6 + (rand() - 0.5) * 0.3];
  });

  let step = 0.02;
  for (let iter = 0; iter < 320; iter += 1) {
    const force = pos.map(() => [0, 0]);
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const dx = pos[i][0] - pos[j][0];
        const dy = pos[i][1] - pos[j][1];
        const d2 = Math.max(dx * dx + dy * dy, 0.0004);
        const f = 0.0016 / d2;
        force[i][0] += dx * f;
        force[i][1] += dy * f;
        force[j][0] -= dx * f;
        force[j][1] -= dy * f;
      }
    }
    for (const [i, j, w] of edges) {
      const dx = pos[j][0] - pos[i][0];
      const dy = pos[j][1] - pos[i][1];
      const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
      const f = w * 0.9 * (d - 0.06);
      force[i][0] += (dx / d) * f;
      force[i][1] += (dy / d) * f;
      force[j][0] -= (dx / d) * f;
      force[j][1] -= (dy / d) * f;
    }
    for (let i = 0; i < n; i += 1) {
      // A weak pull to the centre keeps unconnected points on the map.
      force[i][0] -= pos[i][0] * 0.02;
      force[i][1] -= pos[i][1] * 0.02;
      const len = Math.hypot(force[i][0], force[i][1]);
      const k = len > 1 ? 1 / len : 1;
      pos[i][0] += force[i][0] * k * step * 4;
      pos[i][1] += force[i][1] * k * step * 4;
    }
    step *= 0.99;
  }

  // Turn the widest spread horizontal, then fit everything into 0..1.
  const mx = pos.reduce((s, p) => s + p[0], 0) / n;
  const my = pos.reduce((s, p) => s + p[1], 0) / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const [x, y] of pos) {
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
    sxy += (x - mx) * (y - my);
  }
  const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const c = Math.cos(-theta);
  const s = Math.sin(-theta);
  const rotated = pos.map(([x, y]) => [(x - mx) * c - (y - my) * s, (x - mx) * s + (y - my) * c]);
  const xs = rotated.map((p) => p[0]);
  const ys = rotated.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const xy = rotated.map(([x, y]) => [(x - x0) / (x1 - x0 || 1), (y - y0) / (y1 - y0 || 1)]);
  // Each link once, for drawing.
  const seen = new Set();
  const links = [];
  for (const [i, j, w] of edges) {
    const key = i < j ? `${i}-${j}` : `${j}-${i}`;
    if (seen.has(key)) continue;
    seen.add(key);
    links.push([i, j, w]);
  }
  return { xy, links };
}

export function createCorpus() {
  const points = buildPoints();
  const docs = points.map((p) => {
    const terms = tokenize(`${p.source} ${p.text}`);
    const tf = new Map();
    for (const t of terms) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { tf, length: terms.length };
  });
  const df = new Map();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const n = points.length;
  const vectors = docs.map((d) => {
    const v = new Map();
    let norm = 0;
    for (const [t, f] of d.tf) {
      const w = (1 + Math.log(f)) * Math.log(1 + n / df.get(t));
      v.set(t, w);
      norm += w * w;
    }
    norm = Math.sqrt(norm) || 1;
    for (const [t, w] of v) v.set(t, w / norm);
    return v;
  });
  const { xy, links } = layout(points, vectors);
  points.forEach((p, i) => {
    p.x = xy[i][0];
    p.y = xy[i][1];
  });
  const avgLength = docs.reduce((s, d) => s + d.length, 0) / n;
  return { points, links, docs, df, avgLength, vocabulary: [...df.keys()], sources: new Set(points.map((p) => p.source)).size };
}

function expand(corpus, term) {
  if (corpus.df.has(term) && term.length < 5) return [term];
  const matches = corpus.vocabulary.filter((v) => {
    if (v === term) return true;
    const shorter = v.length < term.length ? v : term;
    const longer = v.length < term.length ? term : v;
    return shorter.length >= 5 && longer.startsWith(shorter);
  });
  return matches.length ? matches : [term];
}

// BM25 over points. Returns per-point scores and the top sources.
export function search(corpus, query, k = 3) {
  const queryTerms = [...new Set(tokenize(query))];
  const scores = new Float32Array(corpus.points.length);
  if (!queryTerms.length) return { scores, results: [], terms: new Set(), matched: 0 };
  const terms = new Set(queryTerms.flatMap((t) => expand(corpus, t)));
  const n = corpus.points.length;
  const k1 = 1.2;
  const b = 0.75;
  let matched = 0;
  corpus.docs.forEach((doc, i) => {
    let score = 0;
    for (const term of terms) {
      const f = doc.tf.get(term);
      if (!f) continue;
      const df = corpus.df.get(term);
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * doc.length) / corpus.avgLength)));
    }
    scores[i] = score;
    if (score > 0) matched += 1;
  });
  const bySource = new Map();
  corpus.points.forEach((p, i) => {
    if (scores[i] <= 0) return;
    const best = bySource.get(p.source);
    if (!best || scores[i] > best.score) bySource.set(p.source, { point: p, score: scores[i] });
  });
  const results = [...bySource.values()].sort((a, b2) => b2.score - a.score).slice(0, k);
  return { scores, results, terms, matched };
}
