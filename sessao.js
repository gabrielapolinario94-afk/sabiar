/* ===== Sessão "Só 5 minutos", sequência com folga e mapa do edital =====
   A sessão mistura cartões, um passo de aula nova, questões já estudadas e uma conta,
   e termina com algo que a pessoa já sabe. Tudo é salvo a cada resposta: parar no meio não perde nada.
   Guarda em S.ses só a quantidade de sessões feitas (n), usada para revezar os blocos do edital. */
let SES = null;

/* ---------- montar a sessão ---------- */
const sesDisc = id => { for (const b of EDITAL) for (const d of b.disciplinas) if (d.topicos.some(t => t.id === id)) return d.nome; return ''; };
const sesEstudou = id => !!(S.topics[id] && S.topics[id].lesson);

function sesCartoes(n) {
  const out = [], vistos = new Set();
  for (const c of embaralha(pendentes().filter(c => TOPICS[c.topic] && !TOPICS[c.topic].adv && !TOPICS[c.topic].ing))) {
    if (out.length === n) break;
    if (!vistos.has(c.topic)) { vistos.add(c.topic); out.push({ tipo: 'cartao', id: c.id }); }
  }
  return out;
}
/* questões só do que já foi estudado: matérias diferentes, com mais chance para as que a pessoa mais erra */
function sesQuestoes(n) {
  const out = [], vistas = new Set();
  const ids = topicosDisp().filter(sesEstudou).map(id => [id, (ultimo(id) === null ? 60 : ultimo(id)) + Math.random() * 50]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  for (const volta of [0, 1]) for (const id of ids) {
    if (out.length === n) break;
    const d = sesDisc(id); if (!volta && vistas.has(d) || out.some(x => x.topic === id)) continue;
    vistas.add(d); out.push({ tipo: 'questao', topic: id, i: Math.floor(Math.random() * TOPICS[id].questoes.length) });
  }
  return out;
}
/* próximo passo de aula, revezando os blocos; aula já começada vem antes */
function sesPassos(n) {
  const out = [], giro = (S.ses || {}).n || 0;
  for (let k = 0; k < EDITAL.length && out.length < n; k++) {
    const b = EDITAL[(giro + k) % EDITAL.length];
    const ids = b.disciplinas.flatMap(d => d.topicos).map(t => t.id).filter(id => TOPICS[id] && !TOPICS[id].adv && !sesEstudou(id));
    const id = ids.find(x => S.topics[x] && S.topics[x].passo) || ids[0];
    if (id) out.push({ tipo: 'passo', topic: id, i: Math.min((S.topics[id] || {}).passo || 0, TOPICS[id].passos.length - 1) });
  }
  return out;
}
const sesAcertos = (id, nv) => ((S.treino || {})[id] || {})[nv] || [0, 0];
function sesNivel(id) { let n = 1; while (n < 3) { const [a, t] = sesAcertos(id, n); if (a < 5 || a / t < 0.8) break; n++; } return n; }
function sesTreino(logica, facil) {
  const ids = Object.keys(TREINO.G).filter(id => /^Lógica/.test(TREINO.G[id].area) === logica);
  let cand = ids;
  if (facil) { const sabe = Object.keys(TREINO.G).filter(id => { const [a, t] = sesAcertos(id, 1); return a >= 2 && a / t >= 0.7; }); cand = sabe.length > 3 ? sabe : [...new Set([...sabe, 'soma', 'vezes', 'verdade', 'sequencia'])]; }
  else if (!logica && !ids.some(id => trFeitos(id)[1])) cand = ['soma', 'vezes', 'divide'];
  const id = cand[Math.floor(Math.random() * cand.length)];
  return { tipo: 'treino', id, nivel: facil ? 1 : sesNivel(id) };
}
/* o fim é sempre algo que a pessoa já acertou antes ou uma conta do nível fácil */
function sesVitoria(usados) {
  const sei = baralho().filter(c => !usados.has(c.id) && TOPICS[c.topic] && !TOPICS[c.topic].adv && !TOPICS[c.topic].ing && estadoCartao(c.id).box >= 1 && estadoCartao(c.id).due > hoje());
  return sei.length ? { tipo: 'cartao', id: sei[Math.floor(Math.random() * sei.length)].id, fim: true } : { ...sesTreino(false, true), fim: true };
}
function montaSessao() {
  const c = sesCartoes(2), q = sesQuestoes(2), p = sesPassos(c.length + q.length < 2 ? 2 : 1);
  if (!p.length) c.push(...sesCartoes(4).filter(x => !c.some(y => y.id === x.id)).slice(0, 2));
  const giro = (S.ses || {}).n || 0, t = [sesTreino(giro % 2 === 1, false)];
  if (c.length + q.length < 2) t.push(sesTreino(giro % 2 === 0, false));
  const filas = [c, t, q, p], itens = [];
  while (filas.some(f => f.length)) for (const f of filas) if (f.length) itens.push(f.shift());
  itens.push(sesVitoria(new Set(itens.filter(x => x.tipo === 'cartao').map(x => x.id))));
  return itens;
}
function iniciaSessao() { SES = { itens: montaSessao(), pos: 0, licoes: [] }; sesEntra(); }
function sesEntra() {
  const it = SES.itens[SES.pos]; if (!it || it.tipo !== 'treino') return;
  trEstado(it.id); TR[it.id].nivel = it.nivel; TR[it.id].seguidas = 0; TR[it.id].texto = ''; trNova(it.id);
}

/* ---------- telas ---------- */
const SES_ROT = { cartao: '🧠 Lembre antes de ver', questao: '✅ Questão de prova', passo: '📖 Um passo novo', treino: '✏️ Uma conta rápida' };
function telaSessao() {
  if (!SES) return `<h1>Só 5 minutos</h1><div class="card"><p>Uma sessão curta, já montada, com matérias misturadas.</p><button class="btn" data-act="sesInicio">Começar →</button></div>`;
  if (SES.pos >= SES.itens.length) return telaSesFim();
  const it = SES.itens[SES.pos], n = SES.itens.length;
  return `<button class="back" data-go="home">← Parar por aqui (o que você já fez está salvo)</button>
    <div class="ses-topo"><div class="bar" role="progressbar" aria-label="Andamento da sessão" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${SES.pos}"><i style="width:${100 * SES.pos / n}%"></i></div><span class="mut">${SES.pos + 1} de ${n}</span></div>
    <h2 class="ses-rot">${it.fim ? '🏁 Para fechar, uma que você já sabe' : SES_ROT[it.tipo]}</h2>
    ${{ cartao: sesTelaCartao, questao: sesTelaQuestao, passo: sesTelaPasso, treino: sesTelaTreino }[it.tipo](it)}`;
}
const sesBotao = (rot = 'Continuar →') => `<div class="row" style="margin-top:14px"><button class="btn" data-act="sesProx">${rot}</button></div>`;
const sesOnde = id => `<span class="tag">${esc(sesDisc(id))}</span> <span class="mut">${esc(TOPICS[id].titulo)}</span>`;
function sesTelaCartao(it) {
  const c = baralho().find(x => x.id === it.id);
  if (!c) return `<div class="card"><p>Este cartão não está mais no baralho.</p></div>${sesBotao()}`;
  return `<div class="card"><div>${sesOnde(c.topic)}</div><div class="ses-frente">${fmt(c.f).replace(/\n/g, '<br>')}</div>
    ${it.mostra ? `<div class="aviso ok ses-verso">${fmt(c.b).replace(/\n/g, '<br>')}</div>
      <div class="row" style="margin-top:14px"><span class="mut">Você lembrou?</span><button class="btn no" data-act="sesCartao" data-i="0">✘ Ainda não</button><button class="btn ok" data-act="sesCartao" data-i="1">✔ Lembrei</button></div>`
    : `<p class="mut">Tente responder em voz alta. Só depois toque.</p><button class="btn" data-act="sesMostra">Mostrar resposta</button>`}</div>`;
}
function sesTelaQuestao(it) {
  const q = TOPICS[it.topic].questoes[it.i], r = it.resp;
  return `<div class="card q"><div>${sesOnde(it.topic)}</div><div class="enun" style="margin-top:10px">${fmt(q.q)}</div>
    ${q.alts.map((a, i) => `<button class="alt ${r === undefined ? '' : i === q.correta ? 'right' : i === r ? 'wrong' : ''}" data-act="sesAlt" data-i="${i}" ${r === undefined ? '' : 'disabled'}><span class="l">${L[i]}</span><span class="t">${fmt(a)}${r !== undefined && (i === q.correta || i === r) ? `<span class="why">${fmtExp(q.exp[i])}</span>` : ''}</span></button>`).join('')}
    ${r === undefined ? '' : `<div class="aviso ${r === q.correta ? 'ok' : 'wa'}" role="status">${r === q.correta ? '<b>Isso mesmo!</b>' : '<b>Ainda não.</b> Guardei esta questão nos flashcards para você rever.'}</div>`}</div>
    ${r === undefined ? '' : sesBotao()}`;
}
function sesTelaPasso(it) {
  const tp = TOPICS[it.topic], ps = tp.passos[it.i], c = ps.checar, r = it.resp, ult = it.i === tp.passos.length - 1;
  return `<div class="card lesson"><div>${sesOnde(it.topic)} <span class="mut">· passo ${it.i + 1} de ${tp.passos.length}</span></div><h3 style="margin-top:10px">${esc(ps.titulo)}</h3>${rico(ps.html)}
      <div class="jeito ses-simples"><h4>💬 Em palavras simples</h4>${rico(ps.jeitos.simples)}</div>
      ${ps.planilha || ps.treino ? `<p class="mut">Este passo também tem ${ps.planilha ? 'planilha de treino' : 'treino'} na aula completa.</p>` : ''}</div>
    <div class="card" style="margin-top:14px"><h3>Confira se entendeu</h3><p>${fmt(c.q)}</p>
      ${c.alts.map((a, i) => `<button class="alt ${r === undefined ? '' : i === c.c ? 'right' : i === r ? 'wrong' : ''}" data-act="sesAlt" data-i="${i}" ${r === undefined ? '' : 'disabled'}><span class="l">${L[i]}</span><span class="t">${fmt(a)}</span></button>`).join('')}
      ${r === undefined ? '' : `<div class="aviso ${r === c.c ? 'ok' : 'wa'}" role="status"><b>${r === c.c ? 'Isso mesmo.' : 'Ainda não.'}</b> ${fmt(c.exp)}</div>${ult ? '<p>🎉 Você terminou esta aula. As questões dela já entram nas próximas sessões.</p>' : ''}`}</div>
    ${r === undefined ? '' : `<div class="row" style="margin-top:14px"><button class="btn" data-act="sesProx">Continuar →</button><button class="btn gh" data-go="topic" data-id="${it.topic}" data-tab="licao" data-passo="${it.i}">Abrir a aula completa</button></div>`}`;
}
const sesTelaTreino = it => `<div class="card tr" data-tr="${it.id}" data-ses="1"></div>`;
function telaSesFim() {
  const its = SES.itens.filter(x => x.feito), ac = its.filter(x => x.ok).length;
  const discs = [...new Set(its.map(x => x.tipo === 'treino' ? (/^Lógica/.test(TREINO.G[x.id].area) ? 'Raciocínio Lógico' : 'Matemática') : sesDisc(x.topic)).filter(Boolean))];
  const sq = dadosSequencia();
  return `<div class="card ses-fim"><div class="ses-emoji" aria-hidden="true">🎉</div><h1>Pronto, está feito!</h1>
    <p>Você acertou <b>${ac} de ${its.length}</b>${discs.length ? ` em ${discs.length === 1 ? discs[0] : discs.slice(0, -1).join(', ') + ' e ' + discs[discs.length - 1]}` : ''}.</p>
    ${SES.licoes.length ? `<p>🗺️ Aula terminada: <b>${SES.licoes.map(id => esc(TOPICS[id].titulo)).join('</b>, <b>')}</b>. O mapa do edital mudou de cor.</p>` : ''}
    <p>🔥 ${sq.n} ${sq.n === 1 ? 'dia' : 'dias'} de estudo em sequência.</p>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn" data-act="sesInicio">Mais 5 minutos</button><button class="btn sec" data-go="home">Parar por hoje</button></div>
    <p class="mut">As duas opções são boas: o que conta é voltar amanhã.</p></div>`;
}

/* ---------- ações ---------- */
function sesMarca(it, ok) { it.feito = true; it.ok = ok; marcaDia(); salvar(); }
function acaoSessao(a, el) {
  if (!/^ses/.test(a || '')) return false;
  const i = +el.dataset.i;
  if (a === 'sesInicio') { iniciaSessao(); if (view.name !== 'sessao') { go('sessao'); return true; } render(); window.scrollTo(0, 0); return true; }
  const it = SES && SES.itens[SES.pos]; if (!it) return true;
  if (a === 'sesMostra') { it.mostra = true; render(); }
  else if (a === 'sesCartao') {
    const ok = !!i; it.topic = (baralho().find(x => x.id === it.id) || {}).topic;
    /* o cartão do fim já estava em dia: acertar antes da hora não adia a próxima revisão */
    if (!it.fim || !ok) anotaCartao(it.id, ok); sesMarca(it, ok); sesAvanca();
  }
  else if (a === 'sesAlt' && it.resp === undefined) {
    it.resp = i;
    if (it.tipo === 'questao') {
      const q = TOPICS[it.topic].questoes[it.i], lg = logHoje(); lg.q++;
      if (i === q.correta) lg.qok++; else criaCartaoErro(it.topic, it.i);
      sesMarca(it, i === q.correta);
    } else {
      const t = T(it.topic), fim = it.i === TOPICS[it.topic].passos.length - 1;
      if (fim && !t.lesson) { t.lesson = true; logHoje().lic++; SES.licoes.push(it.topic); } else if (!t.lesson) t.passo = Math.max(t.passo || 0, it.i + 1);
      sesMarca(it, i === TOPICS[it.topic].passos[it.i].checar.c);
    }
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }
  else if (a === 'sesProx') {
    if (it.tipo === 'treino' && TR[it.id].fim) sesMarca(it, TR[it.id].fim === 'certa');
    sesAvanca();
  }
  return true;
}
function sesAvanca() {
  SES.pos++;
  if (SES.pos >= SES.itens.length) { S.ses = S.ses || { n: 0 }; S.ses.n++; salvar(); }
  sesEntra(); render(); window.scrollTo(0, 0);
}

/* ---------- sequência com folga: um dia perdido por semana não quebra ---------- */
function dadosSequencia() {
  let n = 0, d = hoje(), folga = null, falta = null, ult = null; // ult: última folga aceita, andando para trás
  if (!S.days[d]) d = somaDias(d, -1);
  for (;; d = somaDias(d, -1)) {
    if (S.days[d]) { n++; if (falta) { ult = falta; folga = folga || falta; falta = null; } }
    else if (falta || ult && d > somaDias(ult, -7)) break;
    else falta = d;
  }
  return { n, folga, livre: !folga || folga <= somaDias(hoje(), -7) };
}
function textoFolga(q) {
  if (!q.n) return 'Estude um pouquinho hoje para começar a contar.';
  return q.livre ? 'Se faltar um dia nesta semana, a conta continua.' : `Sua folga da semana cobriu o dia ${br(q.folga).slice(0, 5)}.`;
}

/* ---------- mapa do edital ---------- */
const MAPA = [['novo', '', 'Não comecei'], ['meio', '•', 'Comecei'], ['feito', '✔', 'Concluí'], ['top', '★', 'Domino (80% ou mais)']];
function mapaEstado(id) {
  const s = statusTopico(id), t = S.topics[id];
  if (s === 'ok') return melhor(id) >= 80 ? 3 : 2;
  return s === 'andamento' || t && t.passo ? 1 : 0;
}
function mapaEdital() {
  const bloco = b => `<div class="mp-bloco"><h4>${esc(b.nome)}</h4>${b.disciplinas.map(d => {
    const ts = d.topicos.filter(t => TOPICS[t.id] && !TOPICS[t.id].adv), ok = ts.filter(t => mapaEstado(t.id) >= 2).length;
    return `<div class="mp-li"><span class="mp-nm">${esc(d.nome)}</span><span class="mp-qs">${ts.map(t => { const e = MAPA[mapaEstado(t.id)]; return `<button class="mp ${e[0]}" data-go="topic" data-id="${t.id}" title="${esc(t.nome)} · ${e[2]}" aria-label="${esc(t.nome)}: ${e[2]}">${e[1]}</button>`; }).join('')}</span><b>${ok}/${ts.length}</b></div>`;
  }).join('')}</div>`;
  return `<div class="card mpa"><h3>🗺️ Mapa do edital</h3><p class="sub">Cada quadradinho é um assunto da prova. Toque em um para abrir a aula.</p>
    <div class="mp-blocos">${EDITAL.map(bloco).join('')}</div>
    <div class="mp-leg">${MAPA.map(e => `<span><i class="mp ${e[0]}" aria-hidden="true">${e[1]}</i> ${e[2]}</span>`).join('')}</div></div>`;
}
