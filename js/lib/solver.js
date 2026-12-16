// Mały solver obwodów DC metodą zmodyfikowanej analizy węzłowej (MNA) — tak liczą SPICE i Falstad.
// Węzeł 0 to masa. Elementy: {t:'R', a, b, v}, {t:'V', a:'+', b:'−', v}, {t:'I', a, b, v} (prąd od a do b przez źródło).

function gauss(A, b) {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-15) throw new Error('Układ osobliwy — sprawdź, czy każdy węzeł ma połączenie z masą.');
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c];
      if (!f) continue;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const x = Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
    x[r] = s / A[r][r];
  }
  return x;
}

/** Zwraca {V: napięcia węzłów, I: prąd każdego elementu (dla R: od a do b)}. */
export function solve(nodes, els) {
  const vs = els.filter((e) => e.t === 'V');
  const N = nodes - 1, n = N + vs.length;
  const A = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0);
  const add = (r, c, g) => { if (r > 0 && c > 0) A[r - 1][c - 1] += g; };
  for (const e of els) {
    if (e.t === 'R') { const g = 1 / e.v; add(e.a, e.a, g); add(e.b, e.b, g); add(e.a, e.b, -g); add(e.b, e.a, -g); }
    if (e.t === 'I') { if (e.a) b[e.a - 1] -= e.v; if (e.b) b[e.b - 1] += e.v; }
  }
  vs.forEach((e, k) => {
    const r = N + k;
    if (e.a) { A[r][e.a - 1] += 1; A[e.a - 1][r] += 1; }
    if (e.b) { A[r][e.b - 1] -= 1; A[e.b - 1][r] -= 1; }
    b[r] = e.v;
  });
  const x = gauss(A, b);
  const V = [0, ...x.slice(0, N)];
  return { V, I: els.map((e) => e.t === 'R' ? (V[e.a] - V[e.b]) / e.v : e.t === 'V' ? -x[N + vs.indexOf(e)] : e.v) };
}
