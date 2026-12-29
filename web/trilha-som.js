/* ===== Trilha dos livros, parte 1: o motor de som =====
   Compõe a música e o som ambiente na hora, sem arquivo de áudio e sem internet. Por isso não acaba nem volta ao começo.
   Os temas (acordes, instrumentos, ambientes) ficam em trilha.js. A semente vem do livro: cada livro tem a sua melodia.
   Funciona em AudioContext (tocar) e em OfflineAudioContext (gravar amostras e medir o volume). */
const trHz = m => 440 * 2 ** ((m - 69) / 12);
const trSorte = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const trSemente = txt => { let h = 2166136261; for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const TR_BUF = new Map(); // notas e ruídos já calculados

/* ---------- notas prontas: cordas dedilhadas, piano e sinos ---------- */
function trFecha(y, pico = .8) { // tira o corte seco do fim e iguala o volume
  const n = y.length, f = Math.min(n, 12000); for (let i = 0; i < f; i++) y[n - 1 - i] *= i / f;
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(y[i])); if (m) for (let i = 0; i < n; i++) y[i] *= pico / m; return y;
}
/* corda dedilhada (Karplus-Strong), afinada por um filtro passa-tudo, com a ressonância da caixa */
function trCorda(f, sr, { seg = 4, brilho = .5, dura = 4, palheta = .2, corpo = .5, abafa = .5 }, r) {
  const n = Math.round(seg * sr), y = new Float32Array(n), D = sr / f, N = Math.floor(D - abafa - .3), ap = D - N - abafa, C = (1 - ap) / (1 + ap);
  const e = new Float32Array(N); let a = 0, b = 0, som = 0;
  for (let i = 0; i < N; i++) { a += brilho * ((r() * 2 - 1) - a); b += brilho * (a - b); e[i] = b; som += b; }
  const k = Math.max(1, Math.round(N * palheta)), x = new Float32Array(N); for (let i = 0; i < N; i++) x[i] = e[i] - e[(i - k + N) % N];
  const g = 10 ** (-3 / (f * dura * Math.min(1.5, (220 / f) ** .45)));
  let ax = 0, ay = 0;
  for (let i = 0; i < n; i++) {
    let v = i < N ? x[i] : 0;
    if (i > N) { const l = g * ((1 - abafa) * y[i - N] + abafa * y[i - N - 1]), s = C * l + ax - C * ay; ax = l; ay = s; v += s; }
    y[i] = v;
  }
  if (corpo) { const o = new Float32Array(n); for (const [fr, q, am] of [[105, 9, .9], [205, 8, .7], [390, 6, .4]]) { const w = 2 * Math.PI * fr / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, c1 = 2 * Math.cos(w) / a0, c2 = (1 - al) / a0, b0 = al / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const v = b0 * (y[i] - x2) + c1 * y1 - c2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; o[i] += v * am * corpo * 2; } } for (let i = 0; i < n; i++) y[i] += o[i]; }
  return y;
}
/* soma de parciais que morrem cada um no seu tempo: [frequência, força, segundos] */
function trParciais(ps, sr, seg, ataque = .004) {
  const n = Math.round(seg * sr), y = new Float32Array(n);
  for (const [f, a, d, fase = 0] of ps) {
    if (f > sr * .42) continue; const w = 2 * Math.PI * f / sr, q = Math.exp(-1 / (d * sr)), c = Math.cos(w) * q, s = Math.sin(w) * q, fim = Math.min(n, Math.round(d * sr * 8)); let u = Math.cos(fase) * a, v = Math.sin(fase) * a;
    for (let i = 0; i < fim; i++) { y[i] += v; const t = u * c - v * s; v = u * s + v * c; u = t; }
  }
  const k = Math.round(ataque * sr); for (let i = 0; i < k; i++) y[i] *= .5 - .5 * Math.cos(Math.PI * i / k); return y;
}
function trPiano(f, sr, r) { // piano de feltro: macio, com poucos agudos
  const ps = [], B = .00035, dur = 3.2 * (220 / f) ** .4;
  for (let k = 1; k <= 11; k++) { const fk = f * k * Math.sqrt(1 + B * k * k); if (fk > 5200) break; const a = Math.exp(-(k - 1) * .62) * (k === 1 ? 1 : .85) * Math.exp(-fk / 3800), d = dur / (1 + (k - 1) * .55); ps.push([fk * .99985, a * .6, d, r() * 6], [fk * 1.0004, a * .4, d * 1.5, r() * 6]); }
  const y = trParciais(ps, sr, Math.min(6, dur * 1.7), .006); let l = 0; for (let i = 0; i < 1400; i++) { l += .06 * ((r() * 2 - 1) - l); y[i] += l * .5 * Math.exp(-i / 350); } return y;
}
const TR_NOTA = {
  violao: (f, sr, r) => trCorda(f, sr, { brilho: .34, dura: 3.6, palheta: .24, corpo: .8, seg: 4 }, r),
  aco: (f, sr, r) => trCorda(f, sr, { brilho: .55, dura: 5, palheta: .14, corpo: .45, seg: 5, abafa: .42 }, r),
  viola: (f, sr, r) => { const a = trCorda(f, sr, { brilho: .6, dura: 4, palheta: .12, corpo: .6, seg: 4, abafa: .42 }, r), b = trCorda(f < 200 ? f * 2 : f * 1.0025, sr, { brilho: .55, dura: 3.4, palheta: .13, corpo: .3, seg: 4, abafa: .42 }, r); for (let i = 0; i < a.length; i++) a[i] += b[i] * .55; return a; }, // cordas em pares, como na viola caipira
  harpa: (f, sr, r) => trCorda(f, sr, { brilho: .3, dura: 5.5, palheta: .42, corpo: .25, seg: 5 }, r),
  lira: (f, sr, r) => trCorda(f, sr, { brilho: .4, dura: 2.6, palheta: .33, corpo: .5, seg: 3 }, r),
  baixo: (f, sr, r) => trCorda(f, sr, { brilho: .12, dura: 3.2, palheta: .3, corpo: .7, seg: 3, abafa: .5 }, r),
  piano: trPiano,
  eletrico: (f, sr) => trParciais([[f, 1, 1.5], [f * 1.002, .5, 2], [f * 2, .22, .7], [f * 3, .1, .35], [f * 7.1, .05, .09], [f * 14, .025, .05]], sr, 4, .004),
  caixinha: (f, sr) => trParciais([[f, 1, .9], [f * 1.0015, .4, 1.2], [f * 2.01, .18, .5], [f * 5.4, .1, .12], [f * 8.9, .04, .06]], sr, 4, .002),
  tigela: (f, sr) => trParciais([[f, 1, 5], [f + .55, .8, 5.2], [f * 2.71, .3, 2.8], [f * 2.71 + .9, .24, 2.7], [f * 5.05, .07, 1.2]], sr, 14, .05),
  sino: (f, sr) => trParciais([[f * .5, .5, 4], [f, .8, 3], [f * 1.19, .5, 2.4], [f * 1.5, .25, 1.6], [f * 2, .5, 1.8], [f * 2.51, .15, .9], [f * 3.02, .12, .6]], sr, 9, .004),
  tambor: (f, sr, r) => { const n = Math.round(1.6 * sr), y = new Float32Array(n); let fa = 0, l = 0; for (let i = 0; i < n; i++) { const t = i / sr; fa += 2 * Math.PI * f * (1 + .9 * Math.exp(-t * 28)) / sr; l += .05 * ((r() * 2 - 1) - l); y[i] = Math.sin(fa) * Math.exp(-t * 3.6) * Math.min(1, t * 400) + l * 1.2 * Math.exp(-t * 45); } return y; },
  escova: (f, sr, r) => { const n = Math.round(.3 * sr), y = new Float32Array(n); let l = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / sr, w = r() * 2 - 1; l += .5 * (w - l); h += .12 * (l - h); y[i] = (l - h) * Math.min(1, t * 40) * Math.exp(-t * 16); } return y; }
};
function trNota(inst, m, sr) {
  const k = `${inst}|${m}|${sr}`; let b = TR_BUF.get(k); if (b) return b;
  const y = trFecha(TR_NOTA[inst](trHz(m), sr, trSorte(trSemente(k)))); b = new AudioBuffer({ length: y.length, sampleRate: sr, numberOfChannels: 1 }); b.copyToChannel(y, 0); TR_BUF.set(k, b); return b;
}

/* ---------- ruídos em laço: duram tempos diferentes e nunca coincidem ---------- */
function trLaco(nome, sr, seg, faz) {
  const k = `laco|${nome}|${sr}`; let b = TR_BUF.get(k); if (b) return b;
  const n = Math.round(seg * sr), x = Math.round(sr * .6), r = trSorte(trSemente(nome)); b = new AudioBuffer({ length: n, sampleRate: sr, numberOfChannels: 2 });
  for (let c = 0; c < 2; c++) { // o fim é misturado com o começo: a emenda não aparece
    const y = new Float32Array(n + x); faz(y, sr, r, c); for (let i = 0; i < x; i++) { const p = i / x; y[i] = y[i] * Math.sqrt(p) + y[n + i] * Math.sqrt(1 - p); } b.copyToChannel(y.subarray(0, n), c);
  }
  TR_BUF.set(k, b); return b;
}
const trRosa = (y, sr, r) => { let a = 0, b = 0, c = 0; for (let i = 0; i < y.length; i++) { const w = r() * 2 - 1; a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; c = .57 * c + w * 1.0526913; y[i] = (a + b + c + w * .1848) * .09; } };
const trGrao = (y, sr, i, f, a, d, f2 = f) => { const n = Math.round(d * sr * 5); let fa = 0; for (let j = 0; j < n && i + j < y.length; j++) { const t = j / sr; fa += 2 * Math.PI * (f + (f2 - f) * j / n) / sr; y[i + j] += Math.sin(fa) * a * Math.exp(-t / d) * Math.min(1, j / 12); } };
const TR_LACO = {
  rosa: [23.1, trRosa],
  rosa2: [29.7, trRosa],
  grave: [19.3, (y, sr, r) => { let l = 0; for (let i = 0; i < y.length; i++) { l = .996 * l + (r() * 2 - 1) * .06; y[i] = l; } }],
  chuva: [17.3, (y, sr, r) => { let l = 0, h = 0; for (let i = 0; i < y.length; i++) { const w = r() * 2 - 1; l += .42 * (w - l); h += .06 * (l - h); y[i] = (l - h) * .11; } for (let k = y.length / sr * 70; k > 0; k--) trGrao(y, sr, Math.floor(r() * y.length), 900 + r() * 3200, .012 + .05 * r() ** 4, .002 + r() * .004); }],
  rio: [21.7, (y, sr, r) => { let l = 0, h = 0; for (let i = 0; i < y.length; i++) { l += .13 * ((r() * 2 - 1) - l); h += .025 * (l - h); y[i] = (l - h) * .16; } for (let k = y.length / sr * 34; k > 0; k--) { const f = 280 + r() * 800; trGrao(y, sr, Math.floor(r() * y.length), f, .012 + .045 * r() ** 2, .009 + r() * .02, f * (1.2 + r() * .8)); } }],
  fogo: [19.9, (y, sr, r) => { let l = 0, g = .5, alvo = .5; for (let i = 0; i < y.length; i++) { if (i % 9000 === 0) alvo = .35 + r() * .6; g += .0001 * (alvo - g); l = .985 * l + (r() * 2 - 1) * .05; y[i] = l * g * .3; } for (let k = y.length / sr * 7; k > 0; k--) { const i = Math.floor(r() * y.length), a = .025 + .3 * r() ** 7; trGrao(y, sr, i, 700 + r() * 2600, a, .0012 + r() * .003); if (r() < .35) trGrao(y, sr, i + Math.floor(r() * 1500), 1200 + r() * 2000, a * .6, .001 + r() * .002); } }],
  grilos: [13.7, (y, sr, r, c) => { for (const [f, a, passo] of c ? [[3900, .03, .74], [4350, .012, .93]] : [[4150, .024, .83], [3720, .014, 1.07]]) for (let t = r() * .5; t < y.length / sr; t += passo * (.94 + r() * .12)) { if (r() < .13) continue; for (let p = 0; p < 3; p++) { const i0 = Math.floor((t + p * .034) * sr), n = Math.floor(.022 * sr); for (let j = 0; j < n && i0 + j < y.length; j++) y[i0 + j] += Math.sin(2 * Math.PI * f * j / sr) * a * Math.sin(Math.PI * j / n) ** 2; } } }]
};
const trRuido = (nome, sr) => trLaco(nome, sr, ...TR_LACO[nome]);
function trEco(sr, seg, escuro) { // sala: ruído que some aos poucos, mais escuro no fim
  const k = `eco|${seg}|${escuro}|${sr}`; let b = TR_BUF.get(k); if (b) return b;
  const n = Math.round(seg * sr), r = trSorte(77); b = new AudioBuffer({ length: n, sampleRate: sr, numberOfChannels: 2 });
  for (let c = 0; c < 2; c++) { const y = new Float32Array(n); let l = 0, e = 0; for (let i = 0; i < n; i++) { const t = i / n, a = escuro * (1 - .8 * t); l += a * ((r() * 2 - 1) - l); y[i] = l * Math.exp(-6.2 * t) * Math.min(1, i / (sr * .012)); e += y[i] * y[i]; } e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) y[i] *= e; b.copyToChannel(y, c); }
  TR_BUF.set(k, b); return b;
}

/* acerto de volume, medido: na melodia todos os instrumentos soam com a mesma força */
const TR_NIVEL = { assobio: .2, flauta: .22, gaita: .72, violino: 1.2, clarinete: .36, trompete: .6, onda: .62, orgao: .44, violao: .72, aco: 1, viola: 1.2, harpa: .74, lira: .95, piano: .2, eletrico: .25, caixinha: .25, tigela: .2 };
const TR_SO = 2; // sem a música, o ambiente fica com o dobro da força

/* ---------- harmonia ---------- */
const TR_NOME = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const TR_TIPO = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], sus2: [0, 2, 7], sus4: [0, 5, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], dim: [0, 3, 6], '7b9': [0, 4, 7, 10, 13], 9: [0, 4, 7, 10, 14] };
function trAcorde(s) { const [, n, a, t] = /^([A-G])([#b]?)(.*)$/.exec(s); return { raiz: (TR_NOME[n] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + 12) % 12, iv: TR_TIPO[t] }; }
const TR_ESCALA = { maior: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], dorico: [0, 2, 3, 5, 7, 9, 10], lidio: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9], pentam: [0, 3, 5, 7, 10] };

/* ---------- o motor ---------- */
function trMotor(ctx, T, semente, op = {}) {
  const sr = ctx.sampleRate, r = trSorte(op.vez === undefined ? semente : semente ^ op.vez * 7919), rl = trSorte(semente); // rl: a melodia do livro, sempre a mesma
  const um = l => l[Math.floor(r() * l.length)], entre = (a, b) => a + r() * (b - a);
  const saida = ctx.createGain(), mus = ctx.createGain(), amb = ctx.createGain(), eco = ctx.createConvolver(), ecoG = ctx.createGain(), vivos = new Set();
  eco.normalize = false; eco.buffer = trEco(sr, T.eco || 3.2, T.ecoEscuro || .28); ecoG.gain.value = .55; mus.connect(saida); amb.connect(saida); eco.connect(ecoG); ecoG.connect(saida);
  saida.gain.value = T.g || 1; mus.gain.value = op.musica === false ? 0 : 1; amb.gain.value = op.musica === false ? TR_SO : 1;
  const ecoAmb = ctx.createGain(), ecoMus = ctx.createGain(); ecoAmb.connect(eco); ecoMus.connect(eco); ecoMus.gain.value = mus.gain.value; ecoAmb.gain.value = amb.gain.value;
  const guarda = (n, ...resto) => { vivos.add(n); n.onended = () => { vivos.delete(n); n.disconnect(); resto.forEach(x => x.disconnect()); }; };
  const canal = (pan, seco, molhado, musica) => { const g = ctx.createGain(), p = ctx.createStereoPanner(), e = ctx.createGain(); p.pan.value = pan; g.connect(p); p.connect(musica ? mus : amb); e.gain.value = molhado; p.connect(e); e.connect(musica ? ecoMus : ecoAmb); g.gain.value = seco; return { g, fim: [p, e, g] }; };

  /* nota pronta */
  function bate(inst, m, t, vol, { pan = 0, eco: e = .25, corta = 0 } = {}) {
    const s = ctx.createBufferSource(), c = canal(pan, vol, e, true); s.buffer = trNota(inst, m, sr); s.detune.value = entre(-3, 3); s.connect(c.g); s.start(Math.max(0, t));
    if (corta) { c.g.gain.setValueAtTime(vol, t + corta); c.g.gain.setTargetAtTime(0, t + corta, .12); s.stop(t + corta + .9); }
    guarda(s, ...c.fim);
  }
  /* nota sustentada: osciladores [razão, força, onda, centésimos] → filtro → envelope */
  function sopra(oscs, m, t, dur, vol, { pan = 0, eco: e = .4, at = .08, sol = .2, filtro, vib = 0, vibHz = 5.2, trem = 0, sobe = 0, ar = 0, formantes } = {}) {
    const f = trHz(m), c = canal(pan, 1, e, true), env = ctx.createGain(), fim = t + dur + sol * 5, ent = formantes || filtro ? ctx.createBiquadFilter() : env, extra = [env];
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(vol, t + at); env.gain.setValueAtTime(vol, Math.max(t + at, t + dur)); env.gain.setTargetAtTime(0, Math.max(t + at, t + dur), sol); env.connect(c.g);
    if (formantes) { const ent2 = ctx.createGain(); extra.push(ent2, ent); for (const [ff, q, g] of formantes) { const b = ctx.createBiquadFilter(), bg = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = q; bg.gain.value = g; ent.connect(b); b.connect(bg); bg.connect(env); extra.push(b, bg); } ent.type = 'lowpass'; ent.frequency.value = 3500; }
    else if (filtro) { ent.type = 'lowpass'; ent.Q.value = .5; ent.frequency.value = Math.max(filtro, f * 1.3); ent.connect(env); extra.push(ent); }
    let v, vg; if (vib) { v = ctx.createOscillator(); vg = ctx.createGain(); v.frequency.value = vibHz * entre(.94, 1.06); vg.gain.setValueAtTime(0, t); vg.gain.setTargetAtTime(vib, t + Math.min(.35, dur * .3), .3); v.connect(vg); v.start(t); v.stop(fim); guarda(v, vg); }
    if (trem) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 5; g.gain.value = trem; o.connect(g); g.connect(c.g.gain); o.start(t); o.stop(fim); guarda(o, g); }
    oscs.forEach(([raz, a, onda, cent = 0], i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = onda || 'sine'; o.frequency.value = f * raz; o.detune.value = cent; if (sobe) { o.detune.setValueAtTime(cent + sobe, t); o.detune.setTargetAtTime(cent, t, .05); }
      if (vg) vg.connect(o.detune); g.gain.value = a; o.connect(g); g.connect(ent); o.start(t); o.stop(fim); guarda(o, g, ...(i ? [] : [...extra, ...c.fim]));
    });
    if (ar) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = trRuido('rosa', sr); b.type = 'bandpass'; b.frequency.value = f * 1.5; b.Q.value = 1.5; g.gain.value = ar; s.connect(b); b.connect(g); g.connect(ent); s.start(t, r() * 15); s.stop(fim); guarda(s, b, g); }
  }
  const SOPRO = {
    assobio: (m, t, d, v, x) => sopra([[1, 1], [2, .05]], m, t, d, v * .3, { at: .07, sol: .09, vib: 16, vibHz: 5.6, ar: .22, eco: .75, sobe: -60, ...x }),
    flauta: (m, t, d, v, x) => sopra([[1, 1], [2, .22], [3, .07], [4, .02]], m, t, d, v * .32, { at: .09, sol: .1, vib: 9, vibHz: 4.8, ar: .5, eco: .5, sobe: -25, ...x }),
    gaita: (m, t, d, v, x) => sopra([[1, .5, 'sawtooth', -4], [1, .5, 'square', 4], [2, .12, 'sine']], m, t, d, v * .2, { at: .07, sol: .08, vib: 12, vibHz: 5, trem: .12, filtro: 1500, eco: .5, sobe: -45, ...x }),
    violino: (m, t, d, v, x) => sopra([[1, .5, 'sawtooth', -5], [1, .5, 'sawtooth', 6], [.5, .12, 'sine']], m, t, d, v * .2, { at: .25, sol: .25, vib: 12, vibHz: 5.4, filtro: 1500, eco: .55, ...x }),
    clarinete: (m, t, d, v, x) => sopra([[1, 1], [3, .3], [5, .1], [2, .05]], m, t, d, v * .24, { at: .07, sol: .09, vib: 5, ar: .1, eco: .4, ...x }),
    trompete: (m, t, d, v, x) => sopra([[1, .6, 'sawtooth', 0], [1, .3, 'sine', 3]], m, t, d, v * .24, { at: .08, sol: .1, vib: 13, vibHz: 5.2, filtro: 1050, ar: .12, eco: .6, sobe: -30, ...x }),
    orgao: (m, t, d, v, x) => sopra([[1, 1], [2, .5], [4, .16], [.5, .3]], m, t, d, v * .22, { at: .12, sol: .3, eco: .7, ...x }),
    onda: (m, t, d, v, x) => sopra([[1, .6, 'triangle', -4], [1, .6, 'triangle', 5]], m, t, d, v * .26, { at: .18, sol: .5, vib: 6, eco: .7, ...x })
  };
  const CAMA = { // acordes longos, no fundo
    cordas: (m, t, d, v, p) => sopra([[1, .5, 'sawtooth', -7], [1, .5, 'sawtooth', 6]], m, t, d, v * .11, { at: 1.4, sol: .9, filtro: 850, vib: 5, eco: .5, pan: p }),
    coro: (m, t, d, v, p) => sopra([[1, .5, 'sawtooth', -8], [1, .5, 'sawtooth', 7]], m, t, d, v * .3, { at: 1.6, sol: 1, vib: 9, eco: .8, pan: p, formantes: [[430, 5, 1], [820, 7, .6], [2500, 9, .12]] }),
    orgao: (m, t, d, v, p) => sopra([[1, 1], [2, .4], [3, .12], [4, .14], [.5, .4]], m, t, d, v * .07, { at: .5, sol: .4, eco: .7, pan: p }),
    nuvem: (m, t, d, v, p) => sopra([[1, .6, 'triangle', -6], [1, .6, 'triangle', 7], [2, .12, 'sine', 4], [.5, .3]], m, t, d, v * .11, { at: 2, sol: 1.3, filtro: 1100, eco: .7, pan: p }),
    sanfona: (m, t, d, v, p) => sopra([[1, .5, 'sawtooth', -9], [1, .5, 'sawtooth', 8]], m, t, d, v * .08, { at: .5, sol: .3, filtro: 1200, trem: .1, eco: .35, pan: p })
  };
  const toca = (inst, m, t, d, v, x) => { v *= TR_NIVEL[inst] || 1; SOPRO[inst] ? SOPRO[inst](m, t, d, v, x) : bate(inst, m, t, v, { eco: .35, ...x }); };

  /* ---------- som ambiente ---------- */
  const eventos = []; // coisas que acontecem de vez em quando: [próxima vez, função que toca e diz quando será a outra]
  const laco = (nome, vol, filtros = []) => {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = trRuido(nome, sr); s.loop = true; g.gain.value = vol; let u = s;
    const fs = filtros.map(([tp, f, q]) => { const b = ctx.createBiquadFilter(); b.type = tp; b.frequency.value = f; b.Q.value = q || .7; u.connect(b); u = b; return b; }); u.connect(g); g.connect(amb); s.start(0, r() * 10); vivos.add(s); return { g: g.gain, fs, saida: g };
  };
  const de = (a, b, f) => eventos.push([ctx.currentTime + entre(a * .3, b * .6), t => { f(t); return t + entre(a, b); }]);
  const pio = (t, f, seq, vol, pan) => { // canto: pedacinhos de assobio que escorregam
    const c = canal(pan, 1, 1.1, false), o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = 0; let u = t;
    for (const [f1, f2, d, pausa] of seq) { o.frequency.setValueAtTime(f * f1, u); o.frequency.exponentialRampToValueAtTime(f * f2, u + d); g.gain.setValueAtTime(0, u); g.gain.linearRampToValueAtTime(vol, u + d * .3); g.gain.linearRampToValueAtTime(0, u + d); u += d + pausa; }
    o.connect(g); g.connect(c.g); o.start(t); o.stop(u + .05); guarda(o, g, ...c.fim);
  };
  const AMB = {
    vento: v => { const a = laco('rosa', v * .5, [['bandpass', 420, .7]]), b = laco('rosa2', v * .16, [['bandpass', 900, 2.2]]); eventos.push([ctx.currentTime, t => { const s = entre(2.5, 6), f = r() ** 1.4; a.fs[0].frequency.setTargetAtTime(260 + f * 420, t, s * .5); a.g.setTargetAtTime(v * (.3 + f * .55), t, s * .45); b.fs[0].frequency.setTargetAtTime(620 + f * 700, t, s * .4); b.g.setTargetAtTime(v * .3 * f * f, t, s * .4); return t + s; }]); },
    chuva: v => { laco('chuva', v * 1.5, [['lowpass', 5200]]); laco('rosa2', v * .1, [['lowpass', 700]]); },
    trovao: v => de(45, 110, t => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), c = canal(entre(-.6, .6), 0, .9, false), d = entre(4, 7); s.buffer = trRuido('grave', sr); b.type = 'lowpass'; b.frequency.setValueAtTime(170, t); b.frequency.setTargetAtTime(60, t + .5, 1.5); s.connect(b); b.connect(c.g); c.g.gain.setValueAtTime(0, t); for (let k = 0, u = t; k < 4; k++, u += entre(.4, 1)) c.g.gain.linearRampToValueAtTime(v * entre(.14, .45) * (1 - k * .18), u + entre(.15, .35)); c.g.gain.setTargetAtTime(0, t + 3.5, d / 4); s.start(t, r() * 9); s.stop(t + d + 5); guarda(s, b, ...c.fim); }),
    mar: v => { laco('grave', v * .25, [['lowpass', 200]]); for (const [n, pan] of [['rosa', -.45], ['rosa2', .45]]) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = trRuido(n, sr); s.loop = true; b.type = 'lowpass'; b.frequency.value = 500; g.gain.value = v * .12; p.pan.value = pan; s.connect(b); b.connect(g); g.connect(p); p.connect(amb); s.start(); vivos.add(s); eventos.push([ctx.currentTime + (pan > 0 ? 4 : .5), t => { const f = entre(.55, 1), so = entre(2.4, 3.6); g.gain.setTargetAtTime(v * .75 * f, t, so / 2.4); b.frequency.setTargetAtTime(700 + 1700 * f, t, so / 2); g.gain.setTargetAtTime(v * .1, t + so, 1.7); b.frequency.setTargetAtTime(420, t + so, 1.3); return t + so + entre(4, 7); }]); } },
    rio: v => laco('rio', v * 1.3, [['lowpass', 2600]]),
    fogo: v => { laco('fogo', v * 1.3, [['lowpass', 4200]]); },
    grilos: v => { const l = laco('grilos', v, []); const e = ctx.createGain(); e.gain.value = .3; l.saida.connect(e); e.connect(ecoAmb); },
    ruidoMarrom: v => laco('grave', v * .5, [['lowpass', 420]]),
    passaros: v => { const esp = [[2400, [[1, 1.25, .13, .05], [1.3, 1.05, .16, .07], [.9, 1.15, .2, .1], [1.2, .95, .22, 0]]], [3300, [[1, 1.4, .06, .05], [1, 1.4, .06, .05], [1, 1.4, .06, 0]]], [2900, [[1.2, .9, .28, .12], [1.2, .85, .3, 0]]]]; for (const [f, s] of esp) { const pan = entre(-.8, .8); de(7, 24, t => { const n = 1 + Math.floor(r() * 3); let u = t; for (let k = 0; k < n; k++) { pio(u, f * entre(.97, 1.03), s, v * .022 * entre(.5, 1), pan); u += s.reduce((x, q) => x + q[2] + q[3], 0) + entre(.35, .9); } }); } },
    sabia: v => de(16, 45, t => { let u = t; const pan = entre(-.5, .5); for (let k = 0; k < 3; k++) { const s = Array.from({ length: 4 }, () => { const a = um([.8, .9, 1, 1.12, 1.25]); return [a, a * um([.92, 1.08, 1.16]), entre(.13, .24), entre(.04, .09)]; }); pio(u, 2000, s, v * .03, pan); u += 1.5 + entre(.2, .6); } }),
    gaivotas: v => de(18, 55, t => { const pan = entre(-.8, .8); pio(t, 1500, Array.from({ length: 2 + Math.floor(r() * 3) }, () => [1.05, .72, entre(.28, .42), entre(.1, .25)]), v * .02, pan); }),
    coruja: v => de(35, 90, t => pio(t, 420, [[1, .97, .22, .28], [1, .97, .16, .1], [1, .93, .55, 0]], v * .05, entre(-.7, .7))),
    coiote: v => de(70, 170, t => pio(t, 620, [[.7, 1.15, .7, 0], [1.15, 1.1, 1.3, 0], [1.1, .75, .9, 0]], v * .016, entre(-.8, .8))),
    sinos: v => de(60, 140, t => { const m = um([55, 57, 60]); for (let k = 0; k < 3; k++) { const s = ctx.createBufferSource(), c = canal(-.4, v * .1, 1, false); s.buffer = trNota('sino', m, sr); s.connect(c.g); s.start(t + k * 2.6); guarda(s, ...c.fim); } }),
    estrelas: v => de(5, 14, t => { const s = ctx.createBufferSource(), c = canal(entre(-.9, .9), v * .05 * entre(.4, 1), 1, false); s.buffer = trNota('caixinha', um([84, 86, 88, 91, 93]), sr); s.connect(c.g); s.start(t); guarda(s, ...c.fim); })
  };
  const [xAmb, xAc, xCama] = T.mix || [1, 1, 1]; // acerto entre ambiente, acompanhamento e fundo
  for (const [n, v] of T.amb) AMB[n](v * xAmb);

  /* ---------- a música ---------- */
  const M = { t: ctx.currentTime + (op.entrada ?? 3), camaAnt: null };
  function vozes(ac, base, meio) { // grave, quinta e as notas do acorde subindo
    const b = base + (ac.raiz + 120 - base) % 12, v = [b, ac.iv.includes(7) ? b + 7 : b + ac.iv[ac.iv.length > 2 ? 2 : 1]], pcs = new Set(ac.iv.map(i => (ac.raiz + i) % 12)); for (let m = meio; v.length < 9; m++) if (pcs.has(m % 12)) v.push(m); return v;
  }
  function posicao(ac, lo, hi) { // acorde longo: anda o mínimo possível do acorde anterior
    const pcs = [...new Set(ac.iv.slice(0, 4).map(i => (ac.raiz + i) % 12))], ops = []; for (let s = lo; s < lo + 12; s++) { const l = []; for (let m = s; m <= hi && l.length < Math.min(4, pcs.length); m++) if (pcs.includes(m % 12)) l.push(m); if (l.length === Math.min(4, pcs.length)) ops.push(l); }
    const a = M.camaAnt; const custo = l => a ? l.reduce((s, m, i) => s + Math.abs(m - (a[i] ?? a[a.length - 1])), 0) : Math.abs(l[0] - lo - 4); return M.camaAnt = ops.sort((x, y) => custo(x) - custo(y))[0];
  }
  /* motivo do livro: dois compassos de ritmo e desenho, repetidos com variações */
  const uml = l => l[Math.floor(rl() * l.length)], motivo = () => [0, 1].map(() => uml(T.ritmos || [[4]]).map(d => [d, uml([-2, -1, -1, 1, 1, 2, 0, 3, -3])])), motivos = [motivo(), motivo(), motivo()];
  function frase(acs, tr, inst, [lo, hi], ultima) { // quatro compassos → [compasso, tempo, duração, nota, força]
    const m1 = um(motivos), m2 = um(motivos), plano = [m1[0], m1[1], r() < .5 ? m1[0] : m2[0], [[T.comp * .75, um([-1, 1])], [T.comp * .25, null]]], out = [], esc = TR_ESCALA[T.escala], ton = (TR_NOME[T.tom[0]] + (T.tom[1] === '#' ? 1 : T.tom[1] === 'b' ? -1 : 0) + tr + 24) % 12; let atual = Math.round((lo + hi) / 2) + um([-3, 0, 2]);
    acs.forEach((ac, i) => {
      const pcA = new Set(ac.iv.map(k => (ac.raiz + k) % 12)), fora = [...pcA].filter(p => !esc.includes((p - ton + 12) % 12)), lad = [], cab = []; for (let m = lo; m <= hi; m++) { const p = m % 12, viz = fora.some(q => q !== p && [1, 11].includes((p - q + 12) % 12)); if (pcA.has(p)) cab.push(m); if (pcA.has(p) || esc.includes((p - ton + 12) % 12) && !viz) lad.push(m); }
      const perto = (l, m) => l.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a); let b = 0;
      for (const [d, s] of plano[i % 4]) { if (s !== null) { let k = lad.indexOf(perto(lad, atual)) + s; if (k < 0) k = 1; if (k >= lad.length) k = lad.length - 2; atual = lad[k]; if (b === 0 || d >= T.comp / 2) atual = perto(cab, atual); if (ultima && i === acs.length - 1 && b === 0) atual = perto(cab.filter(x => x % 12 === ac.raiz).concat(cab.filter(x => x % 12 === ac.raiz).length ? [] : cab), atual); out.push([i, b, d, atual, (b === 0 ? 1 : .82) * entre(.85, 1)]); } b += d; }
    });
    return out;
  }
  const TESSITURA = { assobio: [74, 88], flauta: [69, 84], gaita: [64, 79], violino: [62, 79], clarinete: [58, 74], trompete: [60, 75], onda: [67, 84], violao: [60, 76], aco: [57, 74], viola: [62, 78], harpa: [67, 86], lira: [62, 79], piano: [64, 82], eletrico: [62, 79], caixinha: [76, 93], tigela: [57, 72], orgao: [62, 78] };
  function* parte(prog, tr, { ac = true, mel = null, cama = true, fim = false, forca = 1 }) {
    const acs = prog.split(' ').map(trAcorde).map(a => ({ raiz: (a.raiz + tr + 12) % 12, iv: a.iv })), pad = um(T.padroes), notas = []; let ritm = 60 / (T.bpm * entre(.97, 1.03));
    if (mel) for (let i = 0; i < acs.length; i += 4) { if (acs.length > 4 && i && r() < .2) continue; notas.push(...frase(acs.slice(i, i + 4), tr, mel, TESSITURA[mel], i + 4 >= acs.length).map(n => [n[0] + i, ...n.slice(1)])); }
    for (let c = 0; c < acs.length; c++) {
      const t0 = M.t, resta = acs.length - c, b = ritm * (fim && resta === 1 ? 1.14 : 1), hum = () => entre(-.012, .014), v = vozes(acs[c], T.grave || 40, T.meio || 55), dur = b * T.comp;
      if (cama && T.cama) posicao(acs[c], T.camaLo || 50, 74).forEach((m, i, l) => CAMA[T.cama[0]](m, t0, dur * .98, T.cama[1] * xCama * forca, (i / (l.length - 1 || 1) - .5) * .9));
      if (ac) {
        if (fim && resta === 1) v.slice(0, 1).concat(v.slice(2, 6)).forEach((m, i) => bate(T.inst[0], m, t0 + i * .07 + .02, T.inst[1] * xAc * .42 * forca, { pan: T.inst[2] || 0, eco: T.inst[3] ?? .25 }));
        else pad.forEach((p, i) => { if (p === null || r() < .04 && i) return; const passo = i * T.comp / pad.length, t = t0 + passo * b + hum(), f = (i === 0 ? 1 : Number.isInteger(passo) ? .8 : .66) * entre(.82, 1.05) * forca; [].concat(p).forEach((k, j) => bate(T.inst[0], v[k], t + j * .012, T.inst[1] * xAc * .5 * f * (k < 2 ? .95 : 1) / (Array.isArray(p) ? 1.5 : 1), { pan: (T.inst[2] || 0) + (k - 3) * .03, eco: T.inst[3] ?? .25 })); });
      }
      if (T.baixo && ac && !(fim && resta === 1)) for (const [tp, k] of T.baixo[2]) bate(T.baixo[0], v[0] - (T.baixo[3] || 0) + (k ? v[1] - v[0] : 0), t0 + tp * b + hum(), T.baixo[1] * xAc * .5 * forca * entre(.85, 1), { eco: .1, corta: b * 1.6 });
      if (T.bat && ac) for (const [inst, m, vol, tps] of T.bat) for (const tp of tps) if (r() > .08) bate(inst, m, t0 + tp * b + hum(), vol * xAc * .5 * forca * entre(.7, 1), { eco: .35, pan: inst === 'escova' ? .3 : 0 });
      for (const n of notas) if (n[0] === c) toca(mel, n[3], t0 + n[1] * b + entre(0, .025), n[2] * b * .96, n[4] * (T.melVol || 1) * forca, { pan: T.melPan ?? .15 });
      M.t += dur; yield;
    }
  }
  function* musica() {
    for (;;) {
      const tr = um(T.tr || [0, 0, 2, -2, 3, -3]), A = um(T.progs), B = um(T.progs.filter(p => p !== A).concat(T.progs.length < 2 ? [A] : [])), m1 = um(T.mel), m2 = um(T.mel);
      yield* parte(A.split(' ').slice(0, 4).join(' '), tr, { ac: r() < .6, forca: .75 });
      yield* parte(A, tr, { mel: m1 });
      if (r() < .6) yield* parte(B, tr, { forca: .85 });
      yield* parte(B, tr, { mel: m2 });
      yield* parte(A, tr, { mel: r() < .7 ? m1 : null, forca: .9 });
      yield* parte(A.split(' ')[0], tr, { fim: true, forca: .8 });
      M.t += entre(...(T.descanso || [9, 20])); M.camaAnt = null; yield; // respiro: fica só o ambiente
    }
  }
  const gen = T.progs ? musica() : null;
  return {
    saida, vivos, M, toca, // toca: usado para medir os instrumentos
    agenda(ate) {
      const ja = ctx.currentTime; if (M.t < ja) M.t = ja + .2;
      for (const e of eventos) { if (e[0] < ja - 1) e[0] = ja + .1; while (e[0] < ate) e[0] = e[1](Math.max(e[0], ja)); }
      while (gen && M.t < ate && !gen.next().done);
    },
    musica(lig) { for (const g of [mus.gain, ecoMus.gain]) g.setTargetAtTime(lig ? 1 : 0, ctx.currentTime, .6); for (const g of [amb.gain, ecoAmb.gain]) g.setTargetAtTime(lig ? 1 : TR_SO, ctx.currentTime, .6); },
    fecha() { vivos.forEach(n => { n.onended = null; try { n.stop(); } catch (e) {} n.disconnect(); }); vivos.clear(); eventos.length = 0; saida.disconnect(); eco.disconnect(); }
  };
}
