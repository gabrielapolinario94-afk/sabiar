/* ===== Treino sem fim: tela (as contas e as resoluções vêm de treino-contas.js) =====
   Aparece dentro das aulas (@treino nome) e na página "Treino".
   Guarda em S.treino só a quantidade de acertos e de tentativas. */
const NIVEIS = ['Fácil', 'Médio', 'Nível de prova'];
const TR = {}; // treinos abertos: conta atual, passos mostrados, acertos seguidos
let trAberto = null;

const trPasso = s => s[0] === '~' ? `<pre class="conta">${esc(s.slice(1))}</pre>` : `<p>${fmt(s)}</p>`;
const trFeitos = id => Object.values((S.treino || {})[id] || {}).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);

function trNova(id) { const E = TR[id]; let c, k = 0; do c = TREINO.gera(id, E.nivel); while (E.c && c.q === E.c.q && k++ < 20); Object.assign(E, { c, ver: 0, erros: 0, fim: '', escolhas: [], msg: '' }); }
function trEstado(id) { if (!TR[id]) { TR[id] = { nivel: 1, seguidas: 0 }; trNova(id); } return TR[id]; }

/* bloco dentro da aula */
function telaTreino(ps) { return ps.treino ? `<div class="card tr" style="margin-top:14px" data-tr="${ps.treino}"></div>` : ''; }
function montaTreinos() { document.querySelectorAll('[data-tr]').forEach(r => { if (!r.pronta) { r.pronta = true; trDesenha(r); } }); }

function trDesenha(raiz, foco) {
  const id = raiz.dataset.tr, g = TREINO.G[id], E = trEstado(id), c = E.c, [ac, te] = trFeitos(id);
  const ses = raiz.dataset.ses, sobe = !ses && E.fim === 'certa' && E.seguidas >= 3 && E.nivel < 3;
  raiz.innerHTML = `<h3>✏️ Treine agora: ${esc(g.nome)}</h3>
    <div class="tr-topo"><div class="jts" role="group" aria-label="Dificuldade">${NIVEIS.map((n, i) => `<button type="button" class="jt ${E.nivel === i + 1 ? 'on' : ''}" data-tn="${i + 1}" aria-pressed="${E.nivel === i + 1}">${n}</button>`).join('')}</div>
      <span class="mut">${te ? `${ac} ${ac === 1 ? 'acerto' : 'acertos'} em ${te}${E.seguidas > 1 ? ` · ${E.seguidas} seguidos 🔥` : ''}` : 'O programa sorteia contas novas, sem fim.'}</span></div>
    <div class="tr-q">${fmt(c.q).replace(/\n/g, '<br>')}</div>
    ${c.alts ? `<div class="tr-alts">${c.alts.map((a, i) => `<button type="button" class="alt ${E.fim && i === c.r ? 'right' : E.escolhas.includes(i) ? 'wrong' : ''}" data-ta="${i}" ${E.fim || E.escolhas.includes(i) ? 'disabled' : ''}><span class="l">${L[i]}</span><span class="t">${esc(a)}</span></button>`).join('')}</div>`
    : `<form class="tr-form"><input class="tr-in" autocomplete="off" spellcheck="false" inputmode="text" aria-label="Sua resposta" placeholder="Sua resposta" ${E.fim ? 'disabled' : ''}>${c.u ? `<span class="mut">${c.u === 'R$' ? 'em reais' : c.u}</span>` : ''}<button class="btn" ${E.fim ? 'disabled' : ''}>Conferir</button></form>`}
    ${E.msg ? `<div class="aviso ${E.fim === 'certa' ? 'ok' : 'wa'}" role="status">${E.msg}</div>` : ''}
    ${E.ver ? `<div class="tr-passos">${c.fig ? FIGURAS[c.fig[0]](...c.fig.slice(1)) : ''}<ol class="pap">${c.p.slice(0, E.ver).map(p => `<li>${trPasso(p)}</li>`).join('')}</ol></div>` : ''}
    <div class="row tr-pe">${E.fim ? `<button type="button" class="btn" ${ses ? 'data-act="sesProx">Continuar' : 'data-tb="outra">Outra conta'} →</button>${sobe ? `<button type="button" class="btn ok" data-tb="sobe">Subir para ${NIVEIS[E.nivel]} ⬆</button>` : ''}${E.ver < c.p.length ? '<button type="button" class="btn gh" data-tb="tudo">Ver a resolução</button>' : ''}`
    : `<button type="button" class="btn sec" data-tb="passo">${E.ver ? 'Mostrar mais um passo' : '💡 Não sei: me ajude'}</button>${E.ver ? '<button type="button" class="btn gh" data-tb="tudo">Mostrar tudo</button>' : ''}<button type="button" class="btn gh" ${ses ? 'data-act="sesProx"' : 'data-tb="outra"'}>Pular</button>`}</div>`;
  const campo = raiz.querySelector('.tr-in');
  if (campo && E.texto && !E.fim) campo.value = E.texto;
  if (campo && E.fim) campo.value = E.texto || TREINO.resposta(c);
  if (foco) { const a = E.fim ? raiz.querySelector('[data-tb=outra],[data-act=sesProx]') : campo || raiz.querySelector('[data-ta]:not(:disabled)'); if (a) a.focus({ preventScroll: true }); }
  if (raiz.ligada) return; raiz.ligada = true;
  raiz.addEventListener('submit', e => { e.preventDefault(); const v = raiz.querySelector('.tr-in').value; TR[id].texto = v; trResponde(raiz, TREINO.confere(TR[id].c, v)); });
  raiz.addEventListener('click', e => {
    const b = e.target.closest('button'), E = TR[id]; if (!b || b.disabled) return; const d = b.dataset, campo = raiz.querySelector('.tr-in'); if (campo && !E.fim) E.texto = campo.value;
    if (d.tn) { E.nivel = +d.tn; E.seguidas = 0; E.texto = ''; trNova(id); }
    else if (d.ta) { const i = +d.ta; if (i !== E.c.r) E.escolhas.push(i); return trResponde(raiz, i === E.c.r ? 'certa' : 'errada'); }
    else if (d.tb === 'outra') { E.texto = ''; if (!E.fim) E.seguidas = 0; trNova(id); }
    else if (d.tb === 'sobe') { E.nivel++; E.seguidas = 0; E.texto = ''; trNova(id); }
    else if (d.tb === 'passo' || d.tb === 'tudo') { E.ver = d.tb === 'tudo' ? E.c.p.length : E.ver + 1; if (E.ver >= E.c.p.length && !E.fim) { trConta(id, false); E.fim = 'vista'; E.seguidas = 0; E.msg = `Resposta: <b>${esc(TREINO.resposta(E.c))}</b>. Leia os passos e tente uma parecida.`; } }
    else return;
    trDesenha(raiz, true);
  });
}
function trConta(id, certa) {
  const E = TR[id]; S.treino = S.treino || {}; const t = S.treino[id] = S.treino[id] || {}, x = t[E.nivel] = t[E.nivel] || [0, 0];
  x[1]++; if (certa) x[0]++; marcaDia(); salvar();
}
function trResponde(raiz, r) {
  const id = raiz.dataset.tr, E = TR[id], c = E.c, ult = c.alts && c.alts.length - E.escolhas.length < 2;
  if (r === 'nada') E.msg = 'Escreva um número. Vale com vírgula (2,5), com fração (3/4) ou negativo (−5).';
  else if (r === 'simplifique') E.msg = 'O valor está certo, mas a fração ainda dá para <b>simplificar</b>. Divida em cima e embaixo pelo mesmo número.';
  else if (r === 'certa') {
    E.fim = 'certa'; trConta(id, !E.erros && !E.ver); E.seguidas = E.erros || E.ver ? 0 : E.seguidas + 1;
    E.msg = E.erros || E.ver ? '<b>Isso mesmo!</b> Agora tente uma sem ajuda.' : E.seguidas >= 3 && E.nivel < 3 ? `<b>Isso mesmo!</b> Três seguidas: você já pode subir de nível.` : `<b>Isso mesmo!</b> ${esc(TREINO.resposta(c))}.`;
  } else if (++E.erros >= 2 || ult) { E.fim = 'errada'; E.seguidas = 0; trConta(id, false); E.ver = c.p.length; E.msg = `<b>Ainda não.</b> A resposta é <b>${esc(TREINO.resposta(c))}</b>. Veja como se faz e tente outra.`; }
  else { E.seguidas = 0; E.ver = Math.max(E.ver, 1); E.msg = '<b>Ainda não.</b> Veja o primeiro passo abaixo e tente de novo.'; }
  trDesenha(raiz, true);
}

/* página com todos os treinos */
function telaTreinos() {
  if (trAberto) return `<button class="back" data-act="treino" data-i="">← Todos os treinos</button><h1>Treino: contas e lógica</h1><div class="card tr" data-tr="${trAberto}"></div>`;
  const areas = {}; for (const id in TREINO.G) (areas[TREINO.G[id].area] = areas[TREINO.G[id].area] || []).push(id);
  return `<h1>Treino: contas e lógica</h1><p class="sub">Escolha um assunto. O programa sorteia as contas, corrige e mostra cada passo. Comece pelo nível fácil.</p>` +
    Object.entries(areas).map(([a, l]) => `<h3 class="sech">${esc(a)}</h3><div class="tr-menu">${l.map(id => { const [ac, te] = trFeitos(id); return `<button class="topic av" data-act="treino" data-i="${id}"><span style="flex:1">${esc(TREINO.G[id].nome)}</span>${te ? `<span class="mut">${ac} de ${te}</span>` : ''}</button>`; }).join('')}</div>`).join('');
}
