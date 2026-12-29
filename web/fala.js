/* ===== Voz que lê a tela =====
   Ligada: lê sozinha a lição, as questões, os flashcards e a sessão de 5 minutos, frase por frase, e destaca o trecho lido.
   Desligada: silêncio total. A escolha fica salva em S.cfg.fala = { on, voz, vel }.
   As vozes naturais vêm do main.js (window.leitor); se as pastas delas faltarem, usa a voz do Windows.
   O simulado e o curso de inglês não são lidos. */
const FALA = { blocos: [], fila: [], pos: 0, vez: 0, estado: 'parado', chave: '', som: new Audio(), prontos: new Map(), espera: new Set(), natural: true, rolou: 0, vozes: [] };
const falaCfg = () => {
  const c = S.cfg.fala = S.cfg.fala || { on: false, voz: 'M1', vel: 1, v: 2 };
  if (c.v !== 2) { c.v = 2; if (c.voz === 'pf_dora') c.voz = 'M1'; } // as vozes novas viraram o padrão
  if (/^C\d$/.test(c.voz)) c.voz = c.voz2 || 'M1'; // Thiago e Rachel saíram do programa: volta a voz comum de antes
  return c;
};
const falaVoz = () => { const v = falaCfg().voz; return !FALA.vozes.length || FALA.vozes.includes(v) ? v : FALA.vozes[0]; };
const FALA_VOZES = [['Mais naturais', [1, 2, 3, 4, 5].map(n => ['M' + n, 'Homem ' + n]).concat([1, 2, 3, 4, 5].map(n => ['F' + n, 'Mulher ' + n]))], ['Sotaque do Brasil', [['pf_dora', 'Dora'], ['pm_alex', 'Alex']]]];
const falaOpcoes = () => FALA_VOZES.map(([g, l]) => [g, l.filter(([v]) => FALA.vozes.includes(v))]).filter(([, l]) => l.length).map(([g, l]) => `<optgroup label="${g}">${l.map(([v, n]) => `<option value="${v}" ${v === falaVoz() ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('');
const FALA_VEL = [0.8, 0.9, 1, 1.15, 1.3, 1.5];

/* ---------- o que há para ler na tela ---------- */
function falaChave() {
  if (view.name === 'topic') return `topic|${view.id}|${view.tab}|` + (view.tab === 'licao' ? view.passo : Q && !Q.fim ? 'q' + Q.i : 'capa');
  if (view.name === 'cartoes') return 'cartoes|' + (F && F.fila[0] || '');
  if (view.name === 'sessao') return 'sessao|' + (SES ? SES.pos : '');
  if (view.name === 'livros') return livroChave();
  if (view.name === 'leis') return 'leis|' + (($('#main h1') || {}).textContent || '');
  return '';
}
const FALA_FORA_TELA = 'button,textarea,input,select,audio,.jts,.trilha,.prog,.row,.nota,.tr,.tag,.artlk,.bar,[hidden],script,style';
const FALA_CAIXA = /^(P|UL|OL|LI|DIV|TABLE|H[1-6]|PRE|DETAILS|SUMMARY|BUTTON|SVG)$/i;
function falaDe(no, lei) {
  if (no.nodeType === 3) return no.nodeValue;
  if (no.nodeType !== 1) return '';
  const tg = no.tagName.toUpperCase();
  if (tg === 'SVG') return ' ' + (no.getAttribute('aria-label') || '') + '. ';
  if (tg === 'BR') return ', ';
  if (tg === 'SMALL') return lei ? '' : ', ' + no.textContent + ', ';
  if (tg === 'CODE') return ' ' + falaFormula(no.textContent) + ' ';
  if (tg === 'PRE') return no.textContent.split('\n').filter((l, i) => i || !/^[\s1]+$/.test(l)).map(l => /^\s*─+\s*$/.test(l) ? 'resultado:' : l.trim() + ', ').join(' ');
  if (tg === 'AUDIO' || tg === 'INPUT' || tg === 'TEXTAREA' || no.classList.contains('tag')) return '';
  return [...no.childNodes].map(x => falaDe(x, lei)).join(no.matches('.eq,.seq,.duo,.trio') ? ' ' : '');
}
function falaTabela(t, sec, out) {
  const ls = [...t.rows].map(r => [...r.cells]), tx = c => falaTexto(falaDe(c)).replace(/[.;:,]+$/, '');
  if (!ls.length) return;
  if (t.classList.contains('grade')) { // pedaço de planilha: diz linha e coluna
    const cab = ls[0].map(tx);
    ls.slice(1).forEach((l, i) => { const v = l.map((c, j) => j && tx(c) ? `coluna ${FALA_LETRA[cab[j]] || cab[j]}, ${tx(c)}` : '').filter(Boolean); if (v.length) out.push({ el: t.rows[i + 1], sec, t: `Linha ${tx(l[0])}: ${v.join('; ')}.` }); });
    return;
  }
  const temCab = ls[0].every(c => c.tagName === 'TH'), cab = temCab ? ls[0].map(tx) : [];
  if (cab.filter(Boolean).length > 1) out.push({ el: t.rows[0], sec, t: `Tabela: ${cab.filter(Boolean).join('; ')}.` });
  ls.slice(temCab ? 1 : 0).forEach((l, i) => {
    const v = l.map(c => /^\s*[–—-]?\s*$/.test(c.textContent) ? '' : tx(c));
    const s = l.length < 3 ? v.filter(Boolean).join(/[?!]$/.test(v[0]) ? ' ' : ': ') : v[0] + '. ' + v.slice(1).map((x, j) => (cab[j + 1] ? cab[j + 1] + ': ' : '') + (x || 'nada')).join('; ');
    if (v.some(Boolean)) out.push({ el: t.rows[i + (temCab ? 1 : 0)], sec, t: s + '.' });
  });
}
function falaColhe(el, sec, out) {
  if (el.tagName === 'BUTTON' && el.classList.contains('alt')) {
    const l = `Letra ${($('.l', el) || {}).textContent || ''}`, c = $('.t', el), w = $('.why', el);
    out.push({ el, sec, t: l + ': ' + falaTexto([...c.childNodes].filter(x => x !== w).map(x => falaDe(x)).join('')) });
    if (w) out.push({ el: w, sec, t: l + '. ' + falaTexto(falaDe(w)) });
    return;
  }
  if (el.matches(FALA_FORA_TELA) && !el.matches('.t')) return;
  if (el.tagName === 'DETAILS' && !el.open) { const s = $('summary', el); if (s) falaColhe(s, sec, out); return; }
  if (el.tagName === 'TABLE') { falaTabela(el, sec, out); return; }
  const lei = sec === 'lei', filhos = [...el.childNodes], temCaixa = !el.matches('svg,p,h1,h2,h3,h4,.eq,.seq') && filhos.some(x => x.nodeType === 1 && FALA_CAIXA.test(x.tagName));
  const solta = nos => { const t = falaTexto(nos.map(x => x.nodeType === 1 && x.matches('button:not(.gl):not(.lk),.artlk') ? '' : falaDe(x, lei)).join('')); if (/[\p{L}\d]/u.test(t)) out.push({ el, sec, t }); };
  if (!temCaixa) { solta(/^(SVG|PRE)$/i.test(el.tagName) ? [el] : filhos); return; }
  let junto = [];
  for (const f of filhos) {
    if (f.nodeType === 1 && FALA_CAIXA.test(f.tagName) && !f.matches('.gl,.lk')) { if (junto.length) solta(junto); junto = []; falaColhe(f, sec, out); }
    else junto.push(f);
  }
  if (junto.length) solta(junto);
}
function falaBlocos() {
  const out = [], m = $('#main'); if (!m || !falaChave()) return out;
  if (view.name === 'topic' && view.tab === 'questoes' && (!Q || Q.fim)) return out;
  if (view.name === 'livros') m.querySelectorAll('[data-p]').forEach(p => { const t = falaTexto(livroFala(p.textContent)); if (/[\p{L}\d]/u.test(t)) out.push({ el: p, sec: p.classList.contains('lv-nota') ? 'lei' : 'aula', t }); });
  else if (view.name === 'leis') m.querySelectorAll('.textolei').forEach(c => falaColhe(c, 'lei', out));
  else m.querySelectorAll('.card').forEach(c => { if (!c.matches('.nota,.tr,.pl,.empty,.ses-fim') && !c.parentElement.closest('.card')) falaColhe(c, c.classList.contains('camadas') ? 'lei' : 'aula', out); });
  out.forEach((b, i) => { if (!b.el.dataset.bloco) b.el.dataset.bloco = i; });
  return out;
}

/* ---------- tocar ---------- */
const falaPausa = ult => ult ? 420 : 160;
function falaPede(i) {
  const it = FALA.fila[i]; if (!it || !FALA.natural) return null;
  const voz = falaVoz(), k = voz + '|' + it.fim + '|' + it.t;
  if (FALA.prontos.has(k)) return FALA.prontos.get(k);
  const p = window.leitor.fala(falaPara(voz, it.t), voz, falaPausa(it.fim)).then(r => {
    if (FALA.prontos.get(k) === p) { FALA.espera.delete(k); if (r.erro) FALA.prontos.delete(k); }
    return r.wav ? URL.createObjectURL(new Blob([r.wav], { type: 'audio/wav' })) : { erro: r.erro };
  });
  FALA.prontos.set(k, p); FALA.espera.add(k);
  if (FALA.prontos.size > 80) { const [v, u] = FALA.prontos.entries().next().value; FALA.prontos.delete(v); u.then(x => typeof x === 'string' && x !== FALA.som.src && URL.revokeObjectURL(x)); }
  return p;
}
function falaCala() {
  FALA.vez++; FALA.som.pause(); if (window.speechSynthesis) speechSynthesis.cancel();
  if (FALA.espera.size) { FALA.espera.forEach(k => FALA.prontos.delete(k)); FALA.espera.clear(); window.leitor.limpa(); }
}
/* lê os blocos dados, do começo ou parado esperando o ▶ */
function falaLe(blocos, parado) {
  falaCala(); FALA.fila = [];
  for (const b of blocos) { const f = falaCorta(b.t, falaVoz()[0] === 'p' ? 210 : 180); f.forEach((t, j) => FALA.fila.push({ b, t, fim: j === f.length - 1 })); }
  FALA.pos = 0; if (!FALA.fila.length) { FALA.estado = 'parado'; falaMarca(null); falaBarra(); return; }
  if (parado) { FALA.estado = 'pausado'; falaMarca(null); falaBarra(); } else falaToca(0);
}
async function falaToca(i) {
  const it = FALA.fila[i]; FALA.som.pause(); if (window.speechSynthesis) speechSynthesis.cancel();
  if (!it) { FALA.estado = 'parado'; if (view.name === 'livros' && FALA.fila.length && FALA.fila[0].b.sec !== 'lei' && livroSegue()) return; FALA.pos = 0; falaMarca(null); falaBarra(); return; }
  const vez = ++FALA.vez; FALA.pos = i; FALA.estado = 'preparando'; falaMarca(it.b); falaBarra();
  if (FALA.natural) {
    const p = falaPede(i); for (let k = 1; k < 5; k++) falaPede(i + k); // adianta as próximas: sem silêncio entre as frases
    const u = await p; if (vez !== FALA.vez) return;
    if (typeof u === 'string') {
      const a = FALA.som; a.src = u; a.playbackRate = a.defaultPlaybackRate = falaCfg().vel;
      a.onended = () => { if (vez === FALA.vez) falaToca(i + 1); };
      try { await a.play(); if (vez === FALA.vez) { FALA.estado = 'lendo'; falaBarra(); } } catch (e) { if (vez === FALA.vez) { FALA.estado = 'pausado'; falaBarra(); } }
      return;
    }
    if (u.erro === 'texto') { falaToca(i + 1); return; }
    FALA.natural = false; // a voz natural não abriu: continua com a do Windows
  }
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
  if (FALA.estado === 'lendo' || FALA.estado === 'preparando') { FALA.vez++; FALA.som.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); FALA.meio = FALA.estado === 'lendo' && FALA.natural; FALA.estado = 'pausado'; falaBarra(); }
  else if (FALA.estado === 'pausado' && FALA.meio && FALA.som.currentTime > 0 && !FALA.som.ended) {
    const vez = ++FALA.vez, i = FALA.pos; FALA.som.onended = () => { if (vez === FALA.vez) falaToca(i + 1); };
    FALA.som.play(); FALA.estado = 'lendo'; falaBarra(); falaPede(i + 1); falaPede(i + 2);
  }
  else if (FALA.fila.length) falaToca(FALA.pos);
  else falaDesde(0);
  if (FALA.estado !== 'pausado') FALA.meio = false;
}
/* começa em um bloco; a letra da lei só é lida quando a pessoa clica nela */
function falaDesde(i) {
  const b = FALA.blocos[i]; if (!b) return;
  falaLe(FALA.blocos.slice(i).filter(x => (x.sec === 'lei') === (b.sec === 'lei')));
}
function falaPula(d) {
  if (!FALA.fila.length) return;
  const b = FALA.fila[FALA.pos].b; let i = FALA.pos;
  if (d > 0) { while (FALA.fila[i] && FALA.fila[i].b === b) i++; }
  else { const ini = FALA.fila.findIndex(x => x.b === b); i = ini && FALA.pos - ini < 2 ? FALA.fila.findIndex(x => x.b === FALA.fila[ini - 1].b) : ini; }
  if (FALA.espera.size) falaCala(); falaToca(i);
}
function falaMarca(b) {
  document.querySelectorAll('.lendo').forEach(x => x.classList.remove('lendo'));
  if (!b || !b.el.isConnected) return;
  b.el.classList.add('lendo'); if (view.name === 'livros') livroMarca(b.el);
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
  if (mudou) { FALA.rolou = 0; falaLe(view.name === 'livros' ? livroDaqui(aula) : aula, quieto); return; }
  /* mesma tela: lê só a novidade (resposta, explicação, verso do cartão ou outro jeito de explicar) */
  const velhos = new Set(antes.map(b => b.t)), n = aula.findIndex(b => !velhos.has(b.t));
  if (n >= 0) { FALA.rolou = 0; falaLe(view.name === 'topic' && view.tab === 'licao' ? aula.slice(n) : aula.filter(b => !velhos.has(b.t)), quieto); return; }
  FALA.fila.forEach(x => { if (!x.b.el.isConnected) { const k = antes.indexOf(x.b); x.b = FALA.blocos[k] && FALA.blocos[k].t === x.b.t ? FALA.blocos[k] : FALA.blocos.find(y => y.t === x.b.t) || x.b; } });
  if (FALA.estado === 'lendo' || FALA.estado === 'preparando') falaMarca(FALA.fila[FALA.pos] && FALA.fila[FALA.pos].b);
  falaBarra();
}

/* ---------- botões ---------- */
const falaBotaoMenu = () => { const on = falaCfg().on; return `<button class="nav fala-chave ${on ? 'ligada' : ''}" data-fala="liga" role="switch" aria-checked="${on}" title="${on ? 'Toque para o programa parar de falar' : 'Toque para o programa ler as lições em voz alta'}">${on ? '🔊' : '🔇'} Voz ${on ? 'ligada' : 'desligada'}<i aria-hidden="true"></i></button>`; };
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
  const av = { preparando: 'Preparando a voz…', lendo: FALA.natural ? 'Lendo' : 'Lendo', pausado: 'Pausado', semvoz: 'Não encontrei nenhuma voz neste iPhone.' }[e] || (FALA.fila.length ? 'Terminei de ler' : 'Toque em um parágrafo para ouvir'), s = $('.fala-aviso', b);
  if (s.textContent !== av) s.textContent = av;
  $('.fala-voz', b).hidden = !FALA.natural && ipVozes().length < 2;
}
function falaLiga() {
  const c = falaCfg(); c.on = !c.on; salvar(); falaCala(); FALA.fila = []; FALA.estado = 'parado'; falaMarca(null);
  const bt = $('.fala-chave'); if (bt) bt.outerHTML = falaBotaoMenu();
  document.body.classList.toggle('fala-on', c.on && FALA.blocos.length > 0);
  if (c.on) {
    if (FALA.natural) window.leitor.prepara(falaVoz());
    /* começa pelo que está à vista */
    const i = FALA.blocos.findIndex(b => b.sec !== 'lei' && b.el.getBoundingClientRect().bottom > (view.name === 'livros' ? 60 : 0));
    if (i >= 0) falaDesde(i); else if (view.name === 'leis' && FALA.blocos.length) falaDesde(0);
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
  if (e.target.matches('[data-falavel]')) { falaCfg().vel = +e.target.value; FALA.som.playbackRate = FALA.som.defaultPlaybackRate = falaCfg().vel; salvar(); if (!FALA.natural && FALA.estado === 'lendo') falaToca(FALA.pos); }
  else if (e.target.matches('[data-falavoz]')) { falaCfg()[FALA.natural ? 'voz' : 'vozIphone'] = e.target.value; salvar(); if (FALA.estado === 'lendo' || FALA.estado === 'preparando') { falaCala(); falaToca(FALA.pos); } else FALA.meio = false; }
});
for (const ev of ['wheel', 'touchmove']) document.addEventListener(ev, () => { FALA.rolou = Date.now(); }, { passive: true });
document.addEventListener('DOMContentLoaded', async () => {
  FALA.vozes = window.leitor ? await window.leitor.tem() : []; FALA.natural = FALA.vozes.length > 0;
  const b = $('#falaBarra'); if (b) { b.dataset.jeito = ''; falaBarra(); } // refaz a lista de vozes
  if (FALA.natural && falaCfg().on) window.leitor.prepara(falaVoz()); // já deixa a voz aquecida
});
