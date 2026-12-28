/* ===== Desenhos das aulas de Matemática e Lógica (usados nas aulas e no treino) =====
   Nas aulas:  & nome a | b | c   */
const FIGURAS = (() => {
  const AZ = '#2b5cd6', AZC = '#cfdcfb', VD = '#17825d', VDC = '#cdeadd', LJ = '#e08a00', LJC = '#ffe6b8', CZ = '#5d6b85', TX = '#1b2333';
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const num = s => +String(s).replace(',', '.');
  const svg = (w, h, nome, dentro) => `<svg class="fig" viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${e(nome)}">${dentro}</svg>`;
  const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.f || 15}" fill="${o.c || TX}" text-anchor="${o.a || 'middle'}"${o.b ? ' font-weight="700"' : ''}>${e(s)}</text>`;
  const linha = (x1, y1, x2, y2, c = TX, w = 2, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${o}/>`;
  const ret = (x, y, w, h, f, c = TX, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${c}" stroke-width="1.5" ${o}/>`;
  const circ = (x, y, r, f, c = TX, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2" ${o}/>`;
  const tri = (p, f, c = TX) => `<polygon points="${p}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
  const largura = s => String(s).length * 8;

  return {
    /* pizzas: 3/8 | 1/2 … */
    pizza(...fr) {
      const r = 52, L = 140; let o = '';
      fr.forEach((f, k) => {
        const [n, d] = f.split('/').map(Number), cx = k * L + L / 2, cy = 60;
        for (let i = 0; i < d; i++) {
          const a = 2 * Math.PI * i / d - Math.PI / 2, b = 2 * Math.PI * (i + 1) / d - Math.PI / 2, cor = i < n ? LJC : '#fff';
          o += d === 1 ? circ(cx, cy, r, cor) : `<path d="M${cx} ${cy}L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 ${d === 2 ? 0 : 0} 1 ${(cx + r * Math.cos(b)).toFixed(1)} ${(cy + r * Math.sin(b)).toFixed(1)}Z" fill="${cor}" stroke="${TX}" stroke-width="1.5"/>`;
        }
        o += t(cx, 134, f, { b: 1, f: 17 });
      });
      return svg(L * fr.length, 144, 'Pizzas divididas: ' + fr.join(', '), o);
    },
    /* barras de mesma largura: 1/2 | 3/6 */
    barra(...fr) {
      let o = ''; fr.forEach((f, k) => { const [n, d] = f.split('/').map(Number), y = k * 42 + 4; for (let i = 0; i < d; i++) o += ret(4 + i * 360 / d, y, 360 / d, 30, i < n ? AZC : '#fff'); o += t(396, y + 21, f, { b: 1 }); });
      return svg(430, fr.length * 42 + 2, 'Barras divididas: ' + fr.join(', '), o);
    },
    /* reta: menor | maior | de | até */
    reta(a, b, de, ate) {
      a = +a; b = +b; const x = v => 24 + (v - a) * 452 / (b - a); let o = linha(10, 52, 490, 52);
      for (let v = a; v <= b; v++) o += linha(x(v), 46, x(v), 58) + t(x(v), 78, String(v).replace('-', '−'), v === 0 ? { b: 1 } : {});
      if (de !== undefined && ate !== undefined) { de = +de; ate = +ate; const s = Math.sign(ate - de), m = (x(de) + x(ate)) / 2; o += `<path d="M${x(de)} 44Q${m} 4 ${x(ate)} 42" fill="none" stroke="${AZ}" stroke-width="2.5"/>` + tri(`${x(ate)},46 ${x(ate) - s * 11},37 ${x(ate) - s * 1},33`, AZ, AZ) + circ(x(de), 52, 5, AZ, AZ) + circ(x(ate), 52, 5, LJ, LJ); }
      else if (de !== undefined) o += circ(x(+de), 52, 6, LJ, LJ);
      return svg(500, 86, 'Reta dos números', o);
    },
    /* balança em equilíbrio: lado esquerdo | lado direito */
    balanca(a, b) {
      return svg(420, 130, `Balança: ${a} de um lado e ${b} do outro`, tri('210,62 190,120 230,120', '#e9edf5') + linha(50, 62, 370, 62, TX, 3) +
        ret(20, 22, 150, 36, AZC, AZ, 'rx="8"') + ret(250, 22, 150, 36, LJC, LJ, 'rx="8"') + t(95, 46, a, { b: 1, f: 17 }) + t(325, 46, b, { b: 1, f: 17 }) + t(210, 48, '=', { b: 1, f: 22 }));
    },
    /* retângulo: base | altura | unidade | quadradinhos? */
    retangulo(b, h, u = '', quad) {
      const B = num(b), H = num(h), k = Math.min(260 / B, 130 / H), w = B * k, al = H * k; let o = ret(50, 10, w, al, AZC, AZ);
      if (quad && B <= 14 && H <= 10) { for (let i = 1; i < B; i++) o += linha(50 + i * k, 10, 50 + i * k, 10 + al, AZ, 1); for (let i = 1; i < H; i++) o += linha(50, 10 + i * k, 50 + w, 10 + i * k, AZ, 1); }
      return svg(Math.max(w + 70, 160), al + 40, `Retângulo de ${b} por ${h} ${u}`, o + t(50 + w / 2, al + 32, `${b} ${u}`, { b: 1 }) + t(42, 15 + al / 2, `${h} ${u}`, { b: 1, a: 'end', f: 13 }));
    },
    /* triângulo retângulo: cateto deitado | cateto em pé | hipotenusa */
    triangulo(a, b, c) {
      return svg(300, 190, 'Triângulo com ângulo reto', tri('60,20 60,150 240,150', AZC, AZ) + ret(60, 134, 16, 16, 'none', AZ) + t(150, 174, a, { b: 1 }) + t(50, 90, b, { b: 1, a: 'end' }) + t(168, 76, c, { b: 1, a: 'start', c: '#9a5d00' }));
    },
    /* caixa: comprimento | largura | altura */
    caixa(c, l, a) {
      return svg(310, 180, `Caixa de ${c} por ${l} por ${a}`, tri('40,60 200,60 250,20 90,20', '#e6eeff', AZ) + tri('200,60 250,20 250,110 200,150', '#b9cdf9', AZ) + ret(40, 60, 160, 90, AZC, AZ) + t(120, 170, c, { b: 1 }) + t(236, 150, l, { b: 1, a: 'start' }) + t(32, 110, a, { b: 1, a: 'end', f: 13 }));
    },
    circulo(r) { return svg(180, 160, `Círculo de raio ${r}`, circ(90, 80, 68, AZC, AZ) + linha(90, 80, 158, 80, LJ, 2.5) + circ(90, 80, 3, TX) + t(124, 72, r, { b: 1 })); },
    /* ângulo em graus */
    angulo(g) {
      const G = +g * Math.PI / 180, x = 110 + 80 * Math.cos(G), y = 110 - 80 * Math.sin(G);
      return svg(220, 130, `Ângulo de ${g} graus`, linha(110, 110, 200, 110) + linha(110, 110, x, y) + `<path d="M140 110A30 30 0 0 0 ${110 + 30 * Math.cos(G)} ${110 - 30 * Math.sin(G)}" fill="none" stroke="${LJ}" stroke-width="3"/>` + t(110 + 52 * Math.cos(G / 2), 114 - 50 * Math.sin(G / 2), g + '°', { b: 1 }));
    },
    /* A dentro de B */
    todo(a, b) { return svg(320, 190, `Círculo ${a} dentro do círculo ${b}`, circ(160, 95, 90, AZC, AZ) + circ(160, 118, 46, LJC, LJ) + t(160, 36, b, { b: 1, c: '#1f46a8' }) + t(160, 123, a, { b: 1, f: 14 })); },
    /* três círculos, um dentro do outro */
    todos3(a, b, c) { return svg(320, 230, `${a} dentro de ${b}, dentro de ${c}`, circ(160, 115, 110, '#e8eefc', AZ) + circ(160, 138, 78, VDC, VD) + circ(160, 162, 42, LJC, LJ) + t(160, 34, c, { b: 1, c: '#1f46a8' }) + t(160, 88, b, { b: 1, c: '#0f5c40' }) + t(160, 167, a, { b: 1, f: 13 })); },
    algum(a, b) { return svg(380, 160, `Círculos ${a} e ${b} com uma parte em comum`, circ(140, 80, 72, AZC, AZ, 'fill-opacity=".75"') + circ(240, 80, 72, LJC, LJ, 'fill-opacity=".75"') + t(112, 84, a, { b: 1, f: 13 }) + t(268, 84, b, { b: 1, f: 13 }) + `<text x="190" y="88" font-size="22" text-anchor="middle" fill="${VD}" font-weight="700">●</text>`); },
    nenhum(a, b) { return svg(380, 150, `Círculos ${a} e ${b} separados`, circ(95, 75, 68, AZC, AZ) + circ(285, 75, 68, LJC, LJ) + t(95, 80, a, { b: 1, f: 14 }) + t(285, 80, b, { b: 1, f: 14 })); },
    /* nome A | nome B | só A | os dois | só B | nenhum */
    venn(a, b, sa, ab, sb, fora) {
      return svg(420, 210, `Diagrama com ${a} e ${b}`, ret(4, 4, 412, 202, '#fff', CZ, 'rx="10"') + circ(160, 115, 74, AZC, AZ, 'fill-opacity=".7"') + circ(258, 115, 74, LJC, LJ, 'fill-opacity=".7"') + t(130, 32, a, { b: 1, c: '#1f46a8' }) + t(290, 32, b, { b: 1, c: '#9a5d00' }) +
        t(128, 122, sa, { f: 20, b: 1 }) + t(209, 122, ab, { f: 20, b: 1, c: '#0f5c40' }) + t(290, 122, sb, { f: 20, b: 1 }) + (fora === undefined ? '' : t(382, 192, fora, { f: 18, b: 1, c: CZ })));
    },
    /* corrente: A | B | C */
    corrente(...p) {
      let x = 4, o = ''; p.forEach((s, i) => { const w = Math.max(60, largura(s) + 24); o += ret(x, 10, w, 40, i ? AZC : LJC, i ? AZ : LJ, 'rx="9"') + t(x + w / 2, 35, s, { b: 1, f: 14 }); x += w; if (i < p.length - 1) { o += linha(x + 4, 30, x + 26, 30, TX, 2.5) + tri(`${x + 34},30 ${x + 24},24 ${x + 24},36`, TX); x += 38; } });
      return svg(x + 4, 60, p.join(' leva a '), o);
    },
    /* fila de casas: nomes ou ? */
    fila(...p) { const w = Math.max(62, ...p.map(s => largura(s) + 18)); return svg(p.length * (w + 8) + 8, 74, 'Fila: ' + p.join(', '), p.map((s, i) => ret(6 + i * (w + 8), 6, w, 40, s === '?' ? '#fff' : AZC, s === '?' ? CZ : AZ, 'rx="8"') + t(6 + i * (w + 8) + w / 2, 31, s, { b: 1 }) + t(6 + i * (w + 8) + w / 2, 66, `${i + 1}º`, { f: 13, c: CZ })).join('')); },
    /* colunas: nome=valor | nome=valor */
    colunas(...p) {
      const d = p.map(s => s.split('=')), m = Math.max(...d.map(x => +x[1])), w = 70; let o = linha(30, 160, 40 + d.length * w, 160) + linha(30, 10, 30, 160);
      d.forEach(([n, v], i) => { const h = 130 * v / m; o += ret(42 + i * w, 160 - h, 46, h, AZC, AZ) + t(65 + i * w, 154 - h, v, { b: 1 }) + t(65 + i * w, 178, n, { f: 13 }); });
      return svg(50 + d.length * w, 186, 'Gráfico de colunas: ' + p.join(', '), o);
    },
    /* figuras de palitos: triângulos lado a lado */
    palitos(...p) {
      let x = 10, o = ''; for (const n of p.map(Number)) { const ini = x; for (let i = 0; i < n; i++) { const a = x + i * 24; o += i % 2 ? linha(a, 18, a + 48, 18, LJ, 3) + linha(a + 48, 18, a + 24, 60, LJ, 3) : (i ? '' : linha(a, 60, a + 24, 18, LJ, 3)) + linha(a + 24, 18, a + 48, 60, LJ, 3) + linha(a, 60, a + 48, 60, LJ, 3); } const w = 24 * (n + 1); o += t(ini + w / 2, 84, `figura ${n}`, { f: 13 }); x += w + 34; }
      return svg(x - 20, 92, 'Triângulos feitos com palitos', o);
    }
  };
})();
if (typeof module !== 'undefined') module.exports = FIGURAS;
