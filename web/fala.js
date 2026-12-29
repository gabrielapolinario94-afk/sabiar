/* ===== A voz que lê o livro =====
   Ligada: lê parágrafo por parágrafo, destaca o trecho e passa sozinha para o capítulo seguinte. A escolha fica em S.cfg.fala = { on, voz, vel }.
   Com as vozes naturais, quem toca é o aplicativo (Fonte/Tocador.swift): ele recebe o texto daqui até o fim do livro e segue lendo com a tela apagada;
   a página só acompanha, por falaEvento. Se as vozes naturais faltarem, usa a voz do iPhone, uma frase por vez, com a tela acesa. */
const FALA = { blocos: [], fila: [], pos: 0, vez: 0, estado: 'parado', chave: '', natural: true, rolou: 0, vozes: [] };
const falaCfg = () => S.cfg.fala = S.cfg.fala || { on: false, voz: 'M1', vel: 1 };
const falaVoz = () => { const v = falaCfg().voz; return !FALA.vozes.length || FALA.vozes.includes(v) ? v : FALA.vozes[0]; };
const FALA_VOZES = [['Homens', [1, 2, 3, 4, 5].map(n => ['M' + n, 'Homem ' + n])], ['Mulheres', [1, 2, 3, 4, 5].map(n => ['F' + n, 'Mulher ' + n])]];
const falaOpcoes = () => FALA_VOZES.map(([g, l]) => [g, l.filter(([v]) => FALA.vozes.includes(v))]).filter(([, l]) => l.length).map(([g, l]) => `<optgroup label="${g}">${l.map(([v, n]) => `<option value="${v}" ${v === falaVoz() ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('');
const FALA_VEL = [0.8, 0.9, 1, 1.15, 1.3, 1.5];

/* ---------- o que há para ler na tela ---------- */
const falaChave = () => view.id ? livroChave() : '';
function falaBlocos() {
  const out = []; if (!falaChave()) return out;
  document.querySelectorAll('#main [data-p]').forEach(p => { const t = falaTexto(livroFala(p.textContent)); if (/[\p{L}\d]/u.test(t)) { p.dataset.bloco = out.length; out.push({ el: p, sec: p.classList.contains('lv-nota') ? 'lei' : 'aula', t }); } });
  return out; // "lei" = nota de rodapé: só é lida quando a pessoa toca nela
}

/* ---------- tocar ---------- */
const falaFila = blocos => blocos.flatMap(b => falaCorta(b.t, 180).map((t, n, l) => ({ b, p: +b.el.dataset.p, n, t, fim: n === l.length - 1 })));
function falaCala() {
  FALA.vez++; FALA.meio = false;
  if (FALA.natural) ipPede({ acao: 'tocaPara' }).catch(() => {}); else if (window.speechSynthesis) speechSynthesis.cancel();
}
/* lê os blocos dados a partir de um deles, ou fica parado nele esperando o ▶ */
function falaLe(blocos, parado, ini = blocos[0]) {
  falaCala(); FALA.fila = falaFila(blocos); FALA.pos = Math.max(0, FALA.fila.findIndex(x => x.b === ini));
  if (!FALA.fila.length) { FALA.estado = 'parado'; falaMarca(null); falaBarra(); return; }
  if (parado) { FALA.estado = 'pausado'; falaMarca(null); falaBarra(); } else falaToca(FALA.pos);
}
/* entrega ao aplicativo o capítulo da tela e, aos poucos, os seguintes */
function falaEntrega(i) {
  const vez = ++FALA.vez, voz = falaVoz(), nota = FALA.fila[i].b.sec === 'lei', x = lvItem() || {}, ult = nota || LV.cap >= LV.livro.caps.length - 1;
  FALA.pos = i; FALA.estado = 'preparando'; FALA.meio = true; falaMarca(FALA.fila[i].b); falaBarra();
  ipPede({ acao: 'toca', vez, livro: LV.id, titulo: x.titulo || '', autor: x.autor || '', capitulo: LV.livro.caps[LV.cap].t, voz, vel: falaCfg().vel, de: i, fim: ult, itens: FALA.fila.map(y => ({ c: LV.cap, p: y.p, n: y.n, t: falaPara(voz, y.t), f: y.fim })) })
    .catch(() => { if (vez === FALA.vez) falaEvento({ vez, estado: 'erro' }); });
  if (FALA.capa !== LV.id) { FALA.capa = LV.id; falaCapa(x); }
  if (!ult) falaAdianta(vez, voz, LV.cap + 1);
}
async function falaAdianta(vez, voz, c) {
  const l = LV.livro, n = l.caps.length;
  for (; c < n; c++) {
    await new Promise(r => setTimeout(r, 0)); if (vez !== FALA.vez || LV.livro !== l) return;
    const itens = l.caps[c].p.flatMap(([x, tipo], p) => { const t = tipo === 'n' ? '' : falaTexto(livroFala(x)); return /[\p{L}\d]/u.test(t) ? falaCorta(t, 180).map((y, k, z) => ({ c, p, n: k, t: falaPara(voz, y), f: k === z.length - 1 })) : []; });
    if (itens.length || c === n - 1) await ipPede({ acao: 'tocaMais', vez, capitulo: l.caps[c].t, itens, fim: c === n - 1 }).catch(() => {});
  }
}
/* a capa que aparece na tela bloqueada */
async function falaCapa(x) {
  try {
    if (x.temCapa) { const b = await window.livros.capa(x.id); if (b) { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); await ipPede({ acao: 'tocaCapa', livro: x.id, dados: btoa(s) }); return; } }
    const a = lvCapaSrc(x); if (a.startsWith('capas/')) await ipPede({ acao: 'tocaCapa', livro: x.id, arquivo: a });
  } catch (e) {}
}
/* o aplicativo conta onde a leitura está; depois da tela apagada, pode ser outro capítulo */
function falaEvento(e) {
  if (e.vez !== FALA.vez || !FALA.natural) return false;
  if (e.estado === 'erro') { FALA.natural = false; const b = $('#falaBarra'); if (b) b.dataset.jeito = ''; if (FALA.fila.length) falaToca(FALA.pos); else falaBarra(); return true; } // a voz natural não abriu: continua com a do iPhone
  if (e.estado === 'parado' || !LV.livro || e.livro !== LV.id) return false;
  if (e.c !== LV.cap) { FALA.segue = true; lvVaiCap(e.c); FALA.segue = false; }
  const antes = FALA.fila[FALA.pos], muda = FALA.estado !== e.estado, i = FALA.fila.findIndex(x => x.p === e.p && x.n === e.n);
  if (e.estado === 'fim') { FALA.estado = 'parado'; FALA.meio = false; if (i >= 0) livroMarca(FALA.fila[i].b.el); FALA.pos = 0; falaMarca(null); falaBarra(); return true; }
  FALA.estado = e.estado; FALA.meio = true;
  if (i >= 0) { FALA.pos = i; const b = FALA.fila[i].b; if (!antes || antes.b !== b || muda || !b.el.classList.contains('lendo')) falaMarca(b); }
  falaBarra(); return true;
}
/* a página abriu de novo com a leitura em andamento, ou a última parte foi lida com a tela apagada */
async function falaRetoma() {
  const e = await ipPede({ acao: 'tocaEstado' }).catch(() => null); if (!e) return;
  if (e.ponto) await window.livros.guarda(e.ponto.livro, { cap: e.ponto.c, par: e.ponto.p }).catch(() => {});
  FALA.vez = Math.max(FALA.vez, e.vez); if (LV.lista) LV.lista = await window.livros.lista();
  if (!e.tem || !['lendo', 'preparando', 'pausado'].includes(e.estado) || view.id) return;
  await window.livros.guarda(e.livro, { cap: e.c, par: e.p }).catch(() => {});
  FALA.segue = true; go('livros', e.livro); for (let i = 0; i < 100 && LV.id !== e.livro; i++) await new Promise(r => setTimeout(r, 100));
  FALA.segue = false; if (!LV.livro) return;
  falaEvento(await ipPede({ acao: 'tocaEstado' })); if (!e.completo) falaAdianta(e.vez, falaVoz(), e.ultimo + 1);
}
async function falaToca(i) {
  const it = FALA.fila[i];
  if (FALA.natural && it) { falaEntrega(i); return; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (!it) { FALA.estado = 'parado'; if (FALA.fila.length && FALA.fila[0].b.sec !== 'lei' && livroSegue()) return; FALA.pos = 0; falaMarca(null); falaBarra(); return; }
  const vez = ++FALA.vez; FALA.pos = i; FALA.estado = 'preparando'; falaMarca(it.b); falaBarra();
  const acha = ipVoz;
  for (let n = 0; n < 20 && !acha(); n++) await new Promise(r => setTimeout(r, 100)); // a lista de vozes do Windows demora um instante
  if (vez !== FALA.vez) return;
  const v = acha();
  if (!v) { FALA.estado = 'semvoz'; falaMarca(null); falaBarra(); return; }
  const f = FALA.frase = new SpeechSynthesisUtterance(it.t); f.onerror = e => { if (vez === FALA.vez && !/interrupted|cancel/.test(e.error)) { FALA.estado = 'pausado'; falaBarra(); } }; f.voice = v; f.lang = 'pt-BR'; f.rate = falaCfg().vel;
  f.onend = () => { if (vez === FALA.vez) falaToca(i + 1); };
  speechSynthesis.speak(f); FALA.estado = 'lendo'; falaBarra();
}
function falaPausaOuSegue() {
  const toca = FALA.estado === 'lendo' || FALA.estado === 'preparando';
  if (FALA.natural && FALA.meio && (toca || FALA.estado === 'pausado')) { FALA.estado = toca ? 'pausado' : 'preparando'; falaBarra(); ipPede({ acao: toca ? 'tocaPausa' : 'tocaSegue' }).catch(() => {}); }
  else if (toca) { FALA.vez++; if (window.speechSynthesis) speechSynthesis.cancel(); FALA.estado = 'pausado'; falaBarra(); }
  else if (FALA.fila.length) falaToca(FALA.pos);
  else falaDesde(0);
}
/* começa em um bloco; a nota de rodapé só é lida quando a pessoa clica nela */
function falaDesde(i) {
  const b = FALA.blocos[i]; if (!b) return;
  falaLe((b.sec === 'lei' ? FALA.blocos.slice(i) : FALA.blocos).filter(x => (x.sec === 'lei') === (b.sec === 'lei')), false, b);
}
function falaPula(d) {
  if (!FALA.fila.length) return;
  if (FALA.natural && FALA.meio) { ipPede({ acao: 'tocaPula', d }).catch(() => {}); return; }
  const b = FALA.fila[FALA.pos].b; let i = FALA.pos;
  if (d > 0) { while (FALA.fila[i] && FALA.fila[i].b === b) i++; if (FALA.natural && !FALA.fila[i]) return; }
  else { const ini = FALA.fila.findIndex(x => x.b === b); i = ini && FALA.pos - ini < 2 ? FALA.fila.findIndex(x => x.b === FALA.fila[ini - 1].b) : ini; }
  falaToca(i);
}
function falaMarca(b) {
  document.querySelectorAll('.lendo').forEach(x => x.classList.remove('lendo'));
  if (!b || !b.el.isConnected) return;
  b.el.classList.add('lendo'); livroMarca(b.el);
  const r = b.el.getBoundingClientRect();
  if (Date.now() - FALA.rolou > 6000 && (r.bottom > innerHeight - 90 || r.top < 0)) b.el.scrollIntoView({ block: r.height > innerHeight * 0.6 ? 'start' : 'center', behavior: 'smooth' });
}

/* ---------- a tela mudou ---------- */
function falaAposRender() {
  const antes = FALA.blocos, chave = falaChave(), c = falaCfg();
  FALA.blocos = falaBlocos(); const mudou = chave !== FALA.chave; FALA.chave = chave;
  document.body.classList.toggle('fala-on', c.on && FALA.blocos.length > 0);
  if (!c.on || !FALA.blocos.length) { if (FALA.estado !== 'parado' || FALA.fila.length) { falaCala(); FALA.fila = []; FALA.estado = 'parado'; } falaBarra(); return; }
  const aula = FALA.blocos.filter(b => b.sec !== 'lei'), quieto = FALA.estado === 'pausado';
  if (mudou && FALA.segue) { FALA.rolou = 0; FALA.fila = falaFila(aula); FALA.pos = 0; falaBarra(); return; } // a leitura já está neste capítulo: só acompanha
  if (mudou) { FALA.rolou = 0; falaLe(aula, quieto, livroDaqui(aula)[0]); return; }
  FALA.fila.forEach(x => { if (!x.b.el.isConnected) { const k = antes.indexOf(x.b); x.b = FALA.blocos[k] && FALA.blocos[k].t === x.b.t ? FALA.blocos[k] : FALA.blocos.find(y => y.t === x.b.t) || x.b; } });
  if (FALA.estado === 'lendo' || FALA.estado === 'preparando') falaMarca(FALA.fila[FALA.pos] && FALA.fila[FALA.pos].b);
  falaBarra();
}

/* ---------- botões ---------- */
function falaBarra() {
  ipTelaAcesa();
  let b = $('#falaBarra'); const c = falaCfg(), tem = FALA.blocos.length > 0;
  if (!tem) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'falaBarra'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Voz que lê a tela'); document.body.appendChild(b); }
  const e = FALA.estado, toca = e === 'lendo' || e === 'preparando', jeito = c.on ? 'on' : 'off';
  if (b.dataset.jeito !== jeito) {
    b.dataset.jeito = jeito;
    b.innerHTML = c.on ? `<button data-fala="volta" title="Voltar um parágrafo" aria-label="Voltar um parágrafo">⏮</button><button class="fala-pri" data-fala="pausa"></button><button data-fala="pula" title="Pular para o próximo parágrafo" aria-label="Pular para o próximo parágrafo">⏭</button>
      <span class="fala-aviso" role="status"></span>
      <label>Velocidade <select data-falavel>${FALA_VEL.map(v => `<option value="${v}" ${v === c.vel ? 'selected' : ''}>${String(v).replace('.', ',')}×</option>`).join('')}</select></label>
      <label class="fala-voz">Voz <select data-falavoz>${FALA.natural ? falaOpcoes() : ipVozOpcoes()}</select></label>
      <button class="fala-des" data-fala="liga" aria-label="Desligar a voz">🔇</button>` : '<button class="fala-pri" data-fala="liga">🔊 Ouvir</button>'; trBotao(); // trilha.js: o atalho da trilha mora nesta barra
  }
  if (!c.on) return;
  const p = $('[data-fala=pausa]', b), rot = toca ? '⏸ Pausar' : e === 'pausado' ? '▶ Continuar' : '▶ Ouvir'; if (p.textContent !== rot) p.textContent = rot;
  const av = { preparando: 'Preparando a voz…', lendo: 'Lendo', pausado: 'Pausado', semvoz: 'Não encontrei nenhuma voz neste iPhone.' }[e] || (FALA.fila.length ? 'Terminei de ler' : 'Toque em um parágrafo para ouvir'), s = $('.fala-aviso', b);
  if (s.textContent !== av) s.textContent = av;
  $('.fala-voz', b).hidden = !FALA.natural && ipVozes().length < 2;
}
function falaLiga() {
  const c = falaCfg(); c.on = !c.on; salvar(); falaCala(); FALA.fila = []; FALA.estado = 'parado'; falaMarca(null);
  document.body.classList.toggle('fala-on', c.on && FALA.blocos.length > 0);
  if (c.on) {
    if (FALA.natural) window.leitor.prepara(falaVoz());
    /* começa pelo que está à vista */
    const i = FALA.blocos.findIndex(b => b.sec !== 'lei' && b.el.getBoundingClientRect().bottom > 60);
    if (i >= 0) falaDesde(i);
  }
  falaBarra();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fala]');
  if (b) { ({ liga: falaLiga, pausa: falaPausaOuSegue, pula: () => falaPula(1), volta: () => falaPula(-1) })[b.dataset.fala](); return; }
  if (!falaCfg().on || e.target.closest('button,a,input,textarea,select,summary,label,#balao') || String(getSelection())) return;
  const x = e.target.closest('[data-bloco]'); if (!x) return;
  const i = FALA.blocos.findIndex(y => y.el === x); if (i >= 0) falaDesde(i);
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-falavel]')) { falaCfg().vel = +e.target.value; salvar(); if (FALA.natural) ipPede({ acao: 'tocaVel', vel: falaCfg().vel }).catch(() => {}); else if (FALA.estado === 'lendo') falaToca(FALA.pos); }
  else if (e.target.matches('[data-falavoz]')) { falaCfg()[FALA.natural ? 'voz' : 'vozIphone'] = e.target.value; salvar(); if (FALA.estado === 'lendo' || FALA.estado === 'preparando') falaToca(FALA.pos); else if (FALA.natural) FALA.meio = false; }
});
for (const ev of ['wheel', 'touchmove']) document.addEventListener(ev, () => { FALA.rolou = Date.now(); }, { passive: true });
document.addEventListener('DOMContentLoaded', async () => {
  FALA.vozes = window.leitor ? await window.leitor.tem() : []; FALA.natural = FALA.vozes.length > 0;
  const b = $('#falaBarra'); if (b) { b.dataset.jeito = ''; falaBarra(); } // refaz a lista de vozes
  if (FALA.natural) { await falaRetoma(); if (falaCfg().on) window.leitor.prepara(falaVoz()); } // já deixa a voz aquecida
});
