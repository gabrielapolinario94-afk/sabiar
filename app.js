/* ===== Sabiar — lógica do programa ===== */
const KEY = 'estudo_tjsp_escrevente_v1';
const INTERVALOS = [1, 2, 4, 7, 15, 30]; // dias por "caixa" (revisão espaçada)
const SEG_POR_QUESTAO = 180;             // ritmo do simulado: 3 min por questão
const PALAVRAS_POR_LINHA = 9;            // estimativa para converter palavras em linhas manuscritas

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoje = () => dstr(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const somaDias = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return dstr(d); };
const br = s => s.split('-').reverse().join('/');
const fimDeSemana = s => [0, 6].includes(parse(s).getDay());
const DSEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const L = ['A', 'B', 'C', 'D', 'E'];
const tempo = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
const embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- estado salvo ---------- */
let S = carregar();
function carregar() {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  return normaliza(v && v.v === 1 ? v : {});
}
function normaliza(v) {
  v.v = 1; v.topics = v.topics || {}; v.cards = v.cards || {}; v.extra = v.extra || {}; v.days = v.days || {};
  v.cfg = v.cfg || { uteis: 2, fds: 4 }; v.log = v.log || {}; v.sims = v.sims || []; v.reds = v.reds || []; v.rd = v.rd || null; v.voz = v.voz || {}; v.notas = v.notas || {}; v.pv = v.pv || {};
  return v;
}
function salvar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function marcaDia() { S.days[hoje()] = true; }
const T = id => (S.topics[id] = S.topics[id] || { lesson: false, tries: [], last: [] });
function logHoje() { return (S.log[hoje()] = S.log[hoje()] || { q: 0, qok: 0, cards: 0, lic: 0, sim: 0, red: 0 }); }

/* ---------- navegação ---------- */
let view = { name: 'home', id: null, tab: 'licao', passo: 0 };
let Q = null;     // sessão de questões
let F = null;     // sessão de flashcards
let SIM = null;   // simulado em andamento
let timerRed = null;
function limpaTimers() { if (timerRed) { clearInterval(timerRed); timerRed = null; } }
function go(name, id, tab, passo) {
  if (SIM && !SIM.fim && name !== 'simulado') {
    if (!confirm('Sair do simulado? O andamento dele será perdido.')) return;
    clearInterval(SIM.timer); SIM = null;
  }
  if (!podeSairDaVoz()) return;
  limpaTimers();
  const trocaIng = name !== 'ingles' || view.name !== 'ingles' || (id || null) !== view.id;
  view = { name, id: id || null, tab: tab || (name === 'redacao' ? 'guia' : 'licao'), passo: 0 };
  if (name === 'topic') {
    const t = S.topics[id]; // lição não concluída: retoma de onde parou
    view.passo = Math.min(passo !== undefined ? +passo : t && !t.lesson && t.passo || 0, TOPICS[id].passos.length - 1);
  }
  Q = null; F = null; trAberto = null;
  if (trocaIng) { ingSoltaGravacao(); ING = { aba: 'aula', ex: null, rev: null, grav: null, cv: null, teste: null }; ingFila = []; if (ingTocando) ingTocando.pause(); }
  if (name === 'cartoes') iniciaCartoes();
  if (name === 'simulado' && SIM && SIM.fim) SIM = null;
  render(); window.scrollTo(0, 0);
}

/* ---------- cálculos ---------- */
const topicosTodos = () => Object.keys(TOPICS);
/* só os do concurso: as aulas do módulo Advocacia não entram no simulado, nas metas nem no avanço do edital */
const topicosDisp = () => EDITAL.flatMap(b => b.disciplinas.flatMap(d => d.topicos)).map(t => t.id).filter(id => id && TOPICS[id] && !TOPICS[id].adv);
function statusTopico(id) {
  const t = S.topics[id];
  if (!t || (!t.lesson && !t.tries.length)) return 'novo';
  if (t.lesson && t.tries.length) return 'ok';
  return 'andamento';
}
function melhor(id) {
  const t = S.topics[id]; if (!t || !t.tries.length) return null;
  return Math.round(100 * Math.max(...t.tries.map(x => x.score / x.total)));
}
function ultimo(id) {
  const t = S.topics[id]; if (!t || !t.tries.length) return null;
  const x = t.tries[t.tries.length - 1]; return Math.round(100 * x.score / x.total);
}
function baralho() {
  const out = [];
  for (const id of topicosTodos()) {
    if (!(S.topics[id] && S.topics[id].lesson)) continue;
    TOPICS[id].cartoes.forEach((c, i) => out.push({ id: `${id}:${i}`, topic: id, f: c[0], b: c[1] }));
  }
  for (const [k, c] of Object.entries(S.extra)) out.push({ id: k, topic: c.topic, f: c.f, b: versoDoErro(k, c), erro: true });
  return out;
}
// cartão criado de um erro: mostra sempre a explicação atual da questão (se ela ainda for a mesma)
function versoDoErro(k, c) {
  const m = /^err:(.+):(\d+)$/.exec(k), q = m && TOPICS[m[1]] && TOPICS[m[1]].questoes[+m[2]];
  return q && c.f.startsWith(q.q + '\n\n') ? `**Resposta: ${L[q.correta]}.** ${q.exp[q.correta]}` : c.b;
}
const estadoCartao = id => S.cards[id] || { box: 0, due: hoje() };
const pendentes = () => baralho().filter(c => estadoCartao(c.id).due <= hoje());
function criaCartaoErro(topic, i) {
  const q = TOPICS[topic].questoes[i], k = `err:${topic}:${i}`;
  S.extra[k] = { topic, f: q.q + '\n\n' + q.alts.map((a, j) => `${L[j]}) ${a}`).join('\n'), b: `**Resposta: ${L[q.correta]}.** ${q.exp[q.correta]}` };
  S.cards[k] = { box: 0, due: hoje() };
}
function proximoPasso() {
  for (const id of topicosDisp()) {
    const t = S.topics[id];
    if (!t || !t.lesson) return { txt: `Começar a lição: ${TOPICS[id].titulo}`, sub: `${TOPICS[id].bloco} · ${TOPICS[id].passos.length} passos curtos`, act: ['topic', id, 'licao'] };
    if (!t.tries.length) return { txt: `Fazer as questões: ${TOPICS[id].titulo}`, sub: 'Questões no estilo Vunesp com correção comentada', act: ['topic', id, 'questoes'] };
  }
  return null;
}

/* ---------- plano e metas ---------- */
function faseDe(d) {
  if (d >= DIA_PROVA) return null;
  if (d < FASES[0].ini) return FASES[0];
  return FASES.find(f => d >= f.ini && d <= f.fim) || FASES[FASES.length - 1];
}
const horasDo = d => fimDeSemana(d) ? +S.cfg.fds : +S.cfg.uteis;
function horasAteProva() {
  let h = 0, d = hoje();
  while (d < DIA_PROVA) { h += horasDo(d); d = somaDias(d, 1); }
  return h;
}
function metasHoje() {
  const d = hoje(), fase = faseDe(d), h = horasDo(d), lg = S.log[d] || {};
  if (!fase) return { fase: null, horas: h, itens: [], pct: 0 };
  const itens = [];
  const restam = pendentes().length, feitosCards = lg.cards || 0;
  itens.push({ txt: 'Revisar flashcards', feito: feitosCards, alvo: feitosCards + restam, go: ['cartoes'], vazio: 'Sem cartões para hoje' });
  const fator = fase.id === 4 ? 0.6 : 1;
  itens.push({ txt: 'Responder questões', feito: lg.q || 0, alvo: Math.max(3, Math.round(h * 5 * fator)), go: ['estudar'] });
  if (fase.id <= 2) {
    const sem = topicosDisp().filter(id => !(S.topics[id] && S.topics[id].lesson)).length;
    const alvoL = Math.max(1, Math.floor(h * 60 * 0.5 / 40));
    if (sem > 0 || (lg.lic || 0) > 0) itens.push({ txt: 'Concluir lições novas', feito: lg.lic || 0, alvo: Math.min(alvoL, (lg.lic || 0) + sem), go: ['estudar'] });
  }
  if (fase.id >= 2 && fase.id <= 3 && fimDeSemana(d)) itens.push({ txt: 'Fazer um simulado', feito: lg.sim || 0, alvo: 1, go: ['simulado'] });
  if (fase.id === 3 && fimDeSemana(d)) {
    const fez = S.reds.some(r => r.d >= somaDias(d, -6));
    itens.push({ txt: 'Redação da semana', feito: fez ? 1 : 0, alvo: 1, go: ['redacao', null, 'escrever'] });
  }
  const ativos = itens.filter(i => i.alvo > 0);
  const pct = ativos.length ? Math.round(100 * ativos.reduce((s, i) => s + Math.min(1, i.feito / i.alvo), 0) / ativos.length) : 100;
  return { fase, horas: h, itens, pct };
}

/* ---------- render ---------- */
function render() {
  const n = pendentes().length;
  const dona = view.name === 'topic' ? (TOPICS[view.id].adv ? 'advocacia' : 'estudar') : view.name === 'sessao' ? 'home' : view.name;
  const nav = (nm, ic, rot, extra = '') => `<button class="nav ${dona === nm ? 'on' : ''}" data-go="${nm}">${ic} ${rot}${extra}</button>`;
  $('#app').innerHTML = `
    <aside class="side" id="menu"><button class="ip-fecha" data-ip="menu">✕ Fechar</button>
      <div class="brand"><img src="icone.svg" alt=""><span>Sabiar<small>O saber em voz alta</small></span></div>
      ${falaBotaoMenu()}
      ${nav('home', '🏠', 'Início')}
      <div class="grupo">Concurso TJSP</div>
      ${nav('plano', '🗓️', 'Plano')}
      ${nav('estudar', '📚', 'Estudar')}
      ${nav('treino', '✏️', 'Treino')}
      ${nav('simulado', '⏱️', 'Simulado')}
      ${nav('provas', '📄', 'Provas anteriores')}
      ${nav('redacao', '✍️', 'Redação')}
      <div class="grupo">Advocacia</div>
      ${nav('advocacia', '💼', 'Aulas de Direito')}
      ${nav('leis', '⚖️', 'Biblioteca de leis')}
      <div class="grupo">Idiomas</div>
      ${nav('ingles', '🇺🇸', 'Inglês')}
      <div class="grupo">Leitura</div>
      ${nav('livros', '📖', 'Meus livros')}
      <div class="grupo">Revisão</div>
      ${nav('cartoes', '🧠', 'Flashcards', n ? `<span class="badge">${n}</span>` : '')}
      ${nav('anotacoes', '📝', 'Minhas anotações')}
      <div class="sp"></div>
      <button class="nav" data-act="exportar">💾 Salvar backup</button>
      <button class="nav" data-act="importar">📂 Restaurar backup</button>
      <div class="mini">Seu progresso fica salvo neste iPhone.<br><span id="ipOffline">${ipOffline()}</span></div>
    </aside>
    <main class="main" id="main">${conteudo()}</main>${ipBarra(dona, n)}`;
  aposRender();
}
function conteudo() {
  switch (view.name) {
    case 'home': return telaHome();
    case 'sessao': return telaSessao();
    case 'plano': return telaPlano();
    case 'estudar': return telaEstudar();
    case 'topic': return telaTopico();
    case 'treino': return telaTreinos();
    case 'advocacia': return telaAdvocacia();
    case 'ingles': return telaIngles();
    case 'leis': return telaLeis();
    case 'cartoes': return telaCartoes();
    case 'anotacoes': return telaAnotacoes();
    case 'provas': return telaProvas();
    case 'livros': return telaLivros();
    case 'simulado': return telaSimulado();
    case 'redacao': return telaRedacao();
  }
  return '';
}
function aposRender() {
  limpaTimers(); fechaGlossario(); montaPlanilhas(); montaTreinos(); livroAposRender();
  document.querySelectorAll('audio').forEach(consertaDuracao);
  if (OUVINDO) OUVINDO.tocar = false;
  if (view.name === 'redacao' && view.tab === 'escrever' && S.rd && S.rd.ini) {
    const tick = () => { const el = $('#redTimer'); if (el) el.textContent = tempo((Date.now() - S.rd.ini) / 1000); };
    tick(); timerRed = setInterval(tick, 1000);
  }
  falaAposRender(); trilhaAposRender(); ipAposRender();
}

/* ---------- Início ---------- */
function telaHome() {
  const dias = Math.max(0, Math.ceil((EXAM_DATE - new Date()) / 864e5));
  const ids = topicosDisp();
  const feitos = ids.filter(i => statusTopico(i) === 'ok').length;
  let acertos = 0, total = 0;
  ids.forEach(id => S.topics[id] && S.topics[id].tries.forEach(x => { acertos += x.score; total += x.total; }));
  const aprov = total ? Math.round(100 * acertos / total) + '%' : '–';
  const sq = dadosSequencia(), np = proximoPasso(), pend = pendentes().length;
  const meio = SES && SES.pos > 0 && SES.pos < SES.itens.length;
  const outro = np ? [np.txt, `data-go="topic" data-id="${np.act[1]}" data-tab="${np.act[2]}"`] : pend ? [`Revisar ${pend} flashcard${pend > 1 ? 's' : ''} de hoje`, 'data-go="cartoes"'] : ['Fazer um simulado', 'data-go="simulado"'];
  const prox = `<div class="card next"><h3>Só 5 minutos</h3><p>Sem escolher nada: um pouco de cada matéria, e termina com uma que você já sabe.</p>
      <button class="btn gr" ${meio ? 'data-go="sessao"' : 'data-act="sesInicio"'}>${meio ? `Continuar a sessão (${SES.pos + 1} de ${SES.itens.length}) →` : 'Começar agora →'}</button>
      <p class="ou">Tem mais tempo? <button class="lkb" ${outro[1]}>${esc(outro[0])} →</button></p></div>`;
  const m = metasHoje();
  const metaHtml = m.fase ? `<div class="card meta" style="margin-top:14px">
      <div class="row" style="justify-content:space-between"><h3 style="margin:0">Meta de hoje</h3><span class="tag">Fase ${m.fase.id} · ${esc(m.fase.nome)}</span></div>
      <p class="sub" style="margin:4px 0 10px">Você disponibilizou ${m.horas}h para hoje (ajuste em <a href="#" data-go="plano">Plano</a>).</p>
      ${m.itens.map(i => {
        if (i.alvo === 0) return `<div class="mrow done"><span class="ck">✔</span><span class="mt">${i.txt}</span><span class="mut">${i.vazio || ''}</span></div>`;
        const ok = i.feito >= i.alvo;
        return `<div class="mrow ${ok ? 'done' : ''}"><span class="ck">${ok ? '✔' : '○'}</span><span class="mt">${i.txt}</span><div class="bar"><i style="width:${Math.min(100, 100 * i.feito / i.alvo)}%"></i></div><b>${Math.min(i.feito, 999)}/${i.alvo}</b><button class="btn gh sm" data-go="${i.go[0]}" ${i.go[1] ? `data-id="${i.go[1]}"` : ''} ${i.go[2] ? `data-tab="${i.go[2]}"` : ''}>Ir</button></div>`;
      }).join('')}
      <div class="bar big" style="margin-top:12px"><i style="width:${m.pct}%;background:var(--ok)"></i></div>
      <p class="sub" style="margin:6px 0 0">${m.pct >= 100 ? '🎉 Meta do dia cumprida!' : `Progresso do dia: ${m.pct}%`}</p>
    </div>` : `<div class="card" style="margin-top:14px"><h3>A data da prova chegou</h3><p class="sub">Boa prova, Mestre!</p></div>`;
  const pesos = PESOS.map(([n, q, c]) => `<div class="li"><span>${n}</span><div class="bar"><i style="width:${q / 30 * 100}%;background:${c}"></i></div><b>${q} questões</b></div>`).join('');
  const fracos = ids.filter(i => ultimo(i) !== null).map(i => [i, ultimo(i)]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const fr = fracos.length
    ? fracos.map(([i, p]) => `<div class="li"><span>${esc(TOPICS[i].titulo)}</span><b style="color:${p >= 70 ? 'var(--ok)' : p >= 50 ? 'var(--warn)' : 'var(--no)'}">${p}%</b></div>`).join('')
    : '<p class="sub">Faça as primeiras questões para ver aqui onde você mais erra.</p>';
  return `
    <h1>Olá! Vamos estudar?</h1>
    <p class="sub">Prova prevista para 14/03/2027 (Edital nº 02/2026 · Vunesp). Conteúdo organizado conforme o edital.</p>
    <div class="hero">
      ${prox}
      <div class="card"><div class="big">${dias}</div><div class="sub" style="margin:2px 0 8px">dias para a prova</div>
        <span class="tag">🔥 ${sq.n} ${sq.n === 1 ? 'dia' : 'dias'} de estudo em sequência</span><p class="mut" style="margin:8px 0 0">${textoFolga(sq)}</p></div>
    </div>
    ${metaHtml}
    ${mapaEdital()}
    <div class="grid g3" style="margin-top:14px">
      <div class="card tile"><div class="n">${feitos}/${ids.length}</div><div class="l">tópicos concluídos</div></div>
      <div class="card tile"><div class="n">${aprov}</div><div class="l">aproveitamento nas questões</div></div>
      <div class="card tile"><div class="n">${pend}</div><div class="l">flashcards para hoje</div></div>
    </div>
    <div class="grid g2" style="margin-top:14px">
      <div class="card pesos"><h3>Peso de cada matéria na prova</h3>${pesos}<p class="sub" style="margin:8px 0 0;font-size:13px">70 questões · Blocos I e II exigem 50% de acertos cada.</p></div>
      <div class="card pesos"><h3>Onde você mais erra</h3><div class="weak">${fr}</div></div>
    </div>`;
}

/* ---------- Plano ---------- */
function telaPlano() {
  const d = hoje(), fa = faseDe(d), dias = Math.max(0, Math.ceil((EXAM_DATE - new Date()) / 864e5));
  const fases = FASES.map(f => {
    const atual = fa && fa.id === f.id, passou = d > f.fim;
    const sem = Math.max(1, Math.round((parse(f.fim) - parse(f.ini)) / 864e5 / 7));
    return `<div class="fase ${atual ? 'atual' : passou ? 'passou' : ''}">
      <div class="fn">${f.id}</div>
      <div class="fb"><h3>${esc(f.nome)} ${atual ? '<span class="tag">você está aqui</span>' : passou ? '<span class="tag ok">concluída</span>' : ''}</h3>
      <div class="mut">${br(f.ini)} a ${br(f.fim)} · ${sem} semana${sem > 1 ? 's' : ''}</div><p>${esc(f.foco)}</p></div></div>`;
  }).join('');
  let semana = '';
  for (let i = 0; i < 7; i++) {
    const x = somaDias(d, i); if (x >= DIA_PROVA) break;
    const f = faseDe(x); const fds = fimDeSemana(x);
    let tarefa = 'Lições + questões + flashcards';
    if (f && f.id === 3) tarefa = fds ? 'Simulado + redação' : 'Questões + flashcards';
    else if (f && f.id === 2) tarefa = fds ? 'Mini-simulado + lei seca' : 'Lei seca + questões';
    else if (f && f.id === 4) tarefa = 'Flashcards de erro + descanso';
    semana += `<div class="dia ${i === 0 ? 'hoje' : ''}"><b>${DSEM[parse(x).getDay()]} ${x.slice(8)}/${x.slice(5, 7)}</b><span>${horasDo(x)}h</span><small>${tarefa}</small></div>`;
  }
  return `<h1>Plano de estudos</h1>
    <p class="sub">${dias} dias até 14/03/2027. Você tem cerca de <b>${horasAteProva()} horas</b> de estudo previstas com a sua rotina atual.</p>
    <div class="card"><h3>Sua rotina</h3>
      <div class="row">
        <label class="campo">Horas por dia útil<input type="number" min="0" max="12" step="0.5" id="cfgUteis" value="${S.cfg.uteis}"></label>
        <label class="campo">Horas por dia de fim de semana<input type="number" min="0" max="12" step="0.5" id="cfgFds" value="${S.cfg.fds}"></label>
      </div>
      <p class="sub" style="margin:8px 0 0">A meta diária (questões, lições e simulados) é calculada a partir dessas horas.</p></div>
    <h2>Os próximos 7 dias</h2><div class="semana">${semana}</div>
    <h2>As 4 fases até a prova</h2><div class="fases">${fases}</div>
    <p class="sub">Regra da prova: Blocos I e II exigem pelo menos 50% de acertos cada; a redação exige 24 de 40 pontos.</p>`;
}

/* ---------- Estudar ---------- */
function telaEstudar() {
  const chip = id => {
    if (!id) return '<span class="tag so">em breve</span>';
    const s = statusTopico(id), m = melhor(id);
    if (s === 'ok') return `<span class="tag ok">concluído · ${m}%</span>`;
    if (s === 'andamento') return '<span class="tag wa">em andamento</span>';
    return '<span class="tag">novo</span>';
  };
  const html = EDITAL.map(b => `
    <div class="bloco card">
      <div class="hd"><h2 style="margin:0">${esc(b.nome)}</h2><span class="tag ${b.tag === 'Eliminatório' ? '' : 'cl'}">${b.tag}</span><span class="tag cl">${b.questoes} questões</span></div>
      ${b.disciplinas.map(d => `<div class="disc">${esc(d.nome)}${d.questoes && b.disciplinas.length > 1 ? ` <span class="tag cl">${d.questoes} questões</span>` : ''}</div>
        ${d.topicos.map(t => t.id
          ? `<button class="topic av" data-go="topic" data-id="${t.id}"><span class="nm">${esc(t.nome)}</span>${chip(t.id)}</button>`
          : `<div class="topic soon"><span class="nm">${esc(t.nome)}</span>${chip(null)}</div>`).join('')}`).join('')}
    </div>`).join('');
  const ids = topicosDisp(), prontos = [...ids.filter(i => statusTopico(i) === 'andamento'), ...ids.filter(i => !S.topics[i] || statusTopico(i) !== 'andamento' && statusTopico(i) !== 'ok')].slice(0, 3).map(cartaoTopico).join('');
  return `<h1>Estudar</h1><p class="sub">Em cada tópico: entenda a lição e treine com questões.</p>
    ${prontos ? `<h2>Continue por aqui</h2><div class="grid g3">${prontos}</div>` : ''}
    <h2>O edital completo</h2><p class="sub">Escolha qualquer tópico. A etiqueta mostra o que você já concluiu.</p>${html}`;
}
function cartaoTopico(id) {
    const tp = TOPICS[id], t = S.topics[id] || { tries: [] }, m = melhor(id);
    const et = (ok, txt) => `<li class="${ok ? 'ok' : ''}">${ok ? '✔' : '○'} ${txt}</li>`;
    return `<button class="card pronto" data-go="topic" data-id="${id}"><span class="mut">${esc(tp.bloco)}</span><b>${esc(tp.titulo)}</b>
      <ul>${et(t.lesson, `Lição · ${tp.passos.length} passos`)}${et(m !== null, `Questões${m !== null ? ` · melhor: ${m}%` : ` · ${tp.questoes.length}`}`)}</ul></button>`;
}

/* ---------- Tópico ---------- */
function telaTopico() {
  const tp = TOPICS[view.id], t = T(view.id);
  const tabs = `<div class="tabs"><button class="tab ${view.tab === 'licao' ? 'on' : ''}" data-tab="licao">1 · Lição</button><button class="tab ${view.tab === 'questoes' ? 'on' : ''}" data-tab="questoes">2 · Questões</button></div>`;
  return `<button class="back" data-go="${tp.adv ? 'advocacia' : 'estudar'}">← ${tp.adv ? 'Aulas de Direito' : 'Voltar ao edital'}</button>
    <h1>${esc(tp.titulo)}</h1><p class="sub">${esc(tp.bloco)}</p>${tabs}
    ${view.tab === 'licao' ? telaLicao(tp, t) : telaQuestoes(tp, t)}
    ${cartaoNota(view.id)}
    <footer class="fonte">Fonte: ${esc(tp.fonte)}</footer>`;
}
/* Quatro formas de explicar a mesma ideia; a escolha vale para os próximos passos. */
const JEITOS = [['simples', '💬 Em palavras simples'], ['comparacao', '🎯 Com uma comparação'], ['tecnica', '🔧 Explicação técnica'], ['pratica', '👣 Passo a passo']];
/* [[chave|texto]] vira um termo clicável com o significado do GLOSSARIO */
/* {{cpc 335|art. 335}} vira um link para o artigo na biblioteca */
const rico = html => html.replace(/\{\{(\w+) ([\w-]+)\|([^}]+)\}\}/g, (m, lei, art, txt) => `<button type="button" class="lk" data-lei="${lei}" data-art="${art}">${txt}</button>`).replace(/\[\[(\w+)\|([^\]]+)\]\]([.,;:)]*)/g, (m, k, txt, p) => GLOSSARIO[k] ? `<span class="junto"><button type="button" class="gl" data-gl="${k}">${txt}</button>${p}</span>` : txt + p);

function telaLicao(tp, t) {
  const n = tp.passos.length, p = view.passo, ps = tp.passos[p], fim = p === n - 1;
  const trilha = tp.passos.map((x, i) => `<button class="${i === p ? 'on' : i < p || t.lesson ? 'done' : ''}" data-act="irPasso" data-i="${i}" title="${esc(x.titulo)}" aria-label="Passo ${i + 1}: ${esc(x.titulo)}">${i + 1}</button>`).join('');
  const jeito = S.cfg.jeito || 'simples';
  const abas = [...JEITOS, ['todas', 'Ver as quatro']].map(([k, rot]) => `<button class="jt ${jeito === k ? 'on' : ''}" data-act="jeito" data-i="${k}" aria-pressed="${jeito === k}">${rot}</button>`).join('');
  const textos = JEITOS.filter(([k]) => jeito === 'todas' || jeito === k).map(([k, rot]) => `<div class="jeito">${jeito === 'todas' ? `<h4>${rot}</h4>` : ''}${rico(ps.jeitos[k])}</div>`).join('');
  const c = ps.checar, r = view.checou;
  const alts = c.alts.map((a, i) => `<button class="alt ${r === undefined ? '' : i === c.c ? 'right' : i === r ? 'wrong' : ''}" data-act="checar" data-i="${i}" ${r === undefined ? '' : 'disabled'}><span class="l">${L[i]}</span><span class="t">${fmt(a)}</span></button>`).join('');
  return `<div class="trilha">${trilha}<span class="prog">Passo ${p + 1} de ${n}</span></div>
    <div class="card lesson"><h3>${esc(ps.titulo)}</h3>${rico(ps.html)}</div>${telaPlanilha(ps)}${telaTreino(ps)}
    <div class="card" style="margin-top:14px"><h3>Entenda de outro jeito</h3><div class="jts">${abas}</div>${textos}</div>${telaCamadas(ps)}
    <div class="card" style="margin-top:14px"><h3>Confira se entendeu</h3><p>${fmt(c.q)}</p>${alts}
      ${r === undefined ? '' : `<div class="aviso ${r === c.c ? 'ok' : 'wa'}" role="status"><b>${r === c.c ? 'Isso mesmo.' : 'Ainda não.'}</b> ${fmt(c.exp)}</div>`}</div>
    <div class="row" style="margin-top:14px">
      <button class="btn gh" data-act="anterior" ${p === 0 ? 'disabled' : ''}>← Anterior</button>
      ${fim ? `<button class="btn ok" data-act="concluirLicao">${t.lesson ? 'Lição concluída ✔ · ir às questões' : 'Concluir lição e fazer questões →'}</button>` : '<button class="btn" data-act="proximo">Próximo →</button>'}
    </div>`;
}
function irPasso(i) {
  view.passo = Math.max(0, Math.min(TOPICS[view.id].passos.length - 1, i)); view.checou = view.camada = undefined;
  T(view.id).passo = view.passo; salvar(); render(); window.scrollTo(0, 0);
}

/* balão com o significado de um termo */
function fechaGlossario() { const b = $('#balao'); if (b) b.remove(); }
function abreGlossario(el) {
  const g = GLOSSARIO[el.dataset.gl], aberto = $('#balao'), mesmo = aberto && aberto.dono === el;
  fechaGlossario(); if (!g || mesmo) return;
  const b = document.createElement('div'); b.id = 'balao'; b.dono = el; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${esc(g[0])}</b><p>${esc(g[1])}</p><p class="mut">Exemplo: ${esc(g[2])}</p>`;
  document.body.appendChild(b);
  const r = el.getBoundingClientRect(), acima = r.bottom + b.offsetHeight + 12 > innerHeight;
  b.style.left = Math.max(8, Math.min(r.left, innerWidth - b.offsetWidth - 12)) + 'px';
  b.style.top = (acima ? r.top - b.offsetHeight - 8 : r.bottom + 8) + 'px';
}
// explicação da alternativa, com o “Correta” / “Errada” do começo em destaque
const fmtExp = x => fmt(x).replace(/^(Corret[ao]|Errad[ao](?: como resposta)?)/, (m) => `<b class="${m[0] === 'C' ? 'vc' : 've'}">${m[0] === 'C' ? '✔' : '✖'} ${m}</b>`);
function telaQuestoes(tp, t) {
  if (!Q) {
    const u = ultimo(view.id);
    return `<div class="card"><h3>${tp.adv ? 'Questões para advogar e para a prova' : 'Questões no estilo Vunesp'}</h3>
      <p>${tp.questoes.length} questões de múltipla escolha (A a E). Depois de responder, você vê o comentário de <b>todas</b> as alternativas.</p>
      <p>As questões que você errar viram <b>flashcards</b> automaticamente.</p>
      ${u !== null ? `<p class="sub">Sua última tentativa: <b>${u}%</b> · melhor: <b>${melhor(view.id)}%</b></p>` : ''}
      <button class="btn" data-act="iniciarQuestoes">${t.tries.length ? 'Refazer as questões' : 'Começar'}</button>
      ${!t.lesson ? '<p class="sub" style="margin-top:12px">Dica: faça a lição antes para render mais.</p>' : ''}</div>`;
  }
  if (Q.fim) return resultadoQuestoes(tp);
  const q = tp.questoes[Q.i], resp = Q.resp[Q.i];
  const alts = q.alts.map((a, i) => {
    let cls = '', why = '';
    if (resp !== undefined) {
      if (i === q.correta) cls = 'right'; else if (i === resp) cls = 'wrong';
      why = `<span class="why">${fmtExp(q.exp[i])}</span>`;
    }
    return `<button class="alt ${cls}" data-alt="${i}" ${resp !== undefined ? 'disabled' : ''}><span class="l">${L[i]}</span><span class="t">${fmt(a)}${why}</span></button>`;
  }).join('');
  const ult = Q.i === tp.questoes.length - 1;
  return `<div class="card q"><div class="prog">Questão ${Q.i + 1} de ${tp.questoes.length}</div>
    <div class="enun">${fmt(q.q)}</div>${alts}
    ${resp !== undefined ? `<div class="row" style="margin-top:10px"><button class="btn" data-act="proximaQ">${ult ? 'Ver resultado' : 'Próxima questão →'}</button></div>` : ''}</div>`;
}
function resultadoQuestoes(tp) {
  const acertos = Q.resp.filter((r, i) => r === tp.questoes[i].correta).length, tot = tp.questoes.length;
  const pct = Math.round(100 * acertos / tot);
  const msg = pct >= 80 ? 'Excelente! Domínio sólido.' : pct >= 60 ? 'Bom! Revise os pontos errados.' : 'Vale reler a lição e refazer.';
  const erros = tp.questoes.map((q, i) => [q, i]).filter(([q, i]) => Q.resp[i] !== q.correta);
  return `<div class="card"><h3>Resultado: ${acertos} de ${tot} (${pct}%)</h3><p>${msg}</p>
    ${erros.length ? `<p>🧠 ${erros.length} flashcard${erros.length > 1 ? 's' : ''} criado${erros.length > 1 ? 's' : ''} a partir dos seus erros.</p>` : '<p>Nenhum erro: nada novo para revisar.</p>'}
    <div class="row"><button class="btn" data-act="iniciarQuestoes">Refazer</button><button class="btn sec" data-go="${tp.adv ? 'advocacia' : 'estudar'}">${tp.adv ? 'Voltar às aulas' : 'Voltar ao edital'}</button>${pendentes().length ? '<button class="btn sec" data-go="cartoes">Revisar flashcards</button>' : ''}</div></div>`;
}

/* ---------- Anotações ---------- */
const notaDe = id => (S.notas[id] && S.notas[id].t) || '';
const dataBR = d => d ? d.split('-').reverse().join('/') : '';
function cartaoNota(id) {
  const n = S.notas[id];
  return `<div class="card nota"><h3>📝 Minhas anotações</h3>
    <p class="sub">Escreva com suas palavras o que quiser lembrar desta matéria. Fica salvo sozinho, enquanto você digita.</p>
    <textarea id="notaTexto" class="nota-txt" data-nota="${id}" placeholder="Ex.: o que eu mais confundo aqui, um macete, um artigo de lei para reler...">${esc(notaDe(id))}</textarea>
    <p class="mut" id="notaAviso">${n && n.t ? `Salvo em ${dataBR(n.d)}.` : 'Ainda sem anotações.'}</p></div>`;
}
function guardaNota(el) {
  const id = el.dataset.nota, txt = el.value;
  if (txt.trim()) S.notas[id] = { t: txt, d: hoje() }; else delete S.notas[id];
  salvar();
  const av = $('#notaAviso'); if (av) av.textContent = txt.trim() ? 'Salvo ✔' : 'Ainda sem anotações.';
}
function telaAnotacoes() {
  const ids = Object.keys(S.notas).filter(id => TOPICS[id] && notaDe(id).trim())
    .sort((a, b) => (S.notas[b].d || '').localeCompare(S.notas[a].d || '') || TOPICS[a].titulo.localeCompare(TOPICS[b].titulo));
  const lista = ids.map(id => `<div class="card nota-item">
      <div class="row" style="justify-content:space-between"><div><span class="mut">${esc(TOPICS[id].bloco)}</span><h3 style="margin:2px 0 0">${esc(TOPICS[id].titulo)}</h3></div>
      <button class="btn sec sm" data-go="topic" data-id="${id}">Abrir a matéria</button></div>
      <div class="nota-ver">${esc(notaDe(id))}</div><p class="mut" style="margin:8px 0 0">Última alteração: ${dataBR(S.notas[id].d)}</p></div>`).join('');
  return `<h1>Minhas anotações</h1><p class="sub">Tudo o que você escreveu nas matérias, num lugar só. Para mudar uma anotação, abra a matéria.</p>
    ${ids.length ? lista : `<div class="card"><p>Você ainda não escreveu nenhuma anotação.</p><p class="sub">Abra qualquer matéria (em Estudar ou em Aulas de Direito). No fim da página há o quadro "📝 Minhas anotações".</p><button class="btn" data-go="estudar">Ir para Estudar</button></div>`}`;
}

/* ---------- Flashcards ---------- */
function iniciaCartoes() { F = { fila: pendentes().map(c => c.id), mostra: false, feitos: 0, total: pendentes().length }; }
function telaCartoes() {
  const all = baralho();
  if (!all.length) return `<h1>Flashcards</h1><div class="card empty"><h3>Seu baralho está vazio</h3><p>Os cartões de cada tópico são liberados quando você <b>conclui a lição</b>, e seus erros nas questões viram cartões extras.</p><button class="btn" data-go="estudar">Ir estudar</button></div>`;
  if (!F.fila.length) {
    const prox = all.map(c => estadoCartao(c.id).due).filter(d => d > hoje()).sort()[0];
    return `<h1>Flashcards</h1><div class="card empty"><h3>🎉 Revisão de hoje concluída</h3><p>${F.total ? `Você revisou ${F.total} cartão(ões).` : 'Não há cartões para hoje.'}${prox ? ` Próxima revisão: <b>${br(prox)}</b>.` : ''}</p><p class="sub">Baralho: ${all.length} cartões.</p></div>`;
  }
  const c = all.find(x => x.id === F.fila[0]);
  if (!c) { F.fila.shift(); return telaCartoes(); }
  const st = estadoCartao(c.id);
  return `<h1>Flashcards</h1><p class="sub">${F.fila.length} restante(s) hoje · caixa ${st.box + 1} de 6</p>
    <div class="card fc"><div><span class="tag ${c.erro ? 'wa' : ''}">${c.erro ? (c.id.startsWith('voz:') ? 'faltou na sua explicação' : 'veio de um erro seu') : esc(TOPICS[c.topic].titulo)}</span></div>
      <div style="margin-top:14px">${fmt(c.f)}</div>
      ${F.mostra ? `<div class="back">${fmt(c.b)}</div>` : ''}</div>
    <div class="row" style="margin-top:14px;justify-content:center">
      ${F.mostra
        ? '<button class="btn no" data-act="errei">✘ Errei</button><button class="btn ok" data-act="acertei">✔ Acertei</button>'
        : '<button class="btn" data-act="mostrar">Mostrar resposta</button>'}</div>`;
}

/* ---------- Simulado ---------- */
const NOME_BLOCO = { b1: 'Bloco I · Língua Portuguesa', b2: 'Bloco II · Direito', b3: 'Bloco III · Conhecimentos Gerais' };
function simPool(modo) {
  const itens = [];
  for (const id of topicosDisp()) {
    const tp = TOPICS[id]; if (modo !== 'all' && tp.blocoId !== modo) continue;
    tp.questoes.forEach((q, i) => itens.push({ topic: id, i, q, bloco: tp.blocoId }));
  }
  return itens;
}
/* sorteia como na prova: cada disciplina com o seu número de questões, espalhadas pelos tópicos */
/* uma fila por tópico; os de mesmo "grupo" (as aulas de Excel para iniciantes) dividem uma fila só, para não pesarem mais que os outros */
function filasDeQuestoes(topicos, bloco) {
  const f = {};
  for (const t of topicos) if (TOPICS[t.id] && !TOPICS[t.id].adv) TOPICS[t.id].questoes.forEach((q, i) => (f[t.grupo || t.id] = f[t.grupo || t.id] || []).push({ topic: t.id, i, q, bloco }));
  return embaralha(Object.values(f)).map(embaralha);
}
function sorteiaSimulado(modo) {
  const out = [];
  for (const b of EDITAL) {
    if (modo !== 'all' && b.id !== modo) continue;
    for (const g of b.disciplinas.some(d => d.questoes) ? b.disciplinas : [{ questoes: b.questoes, topicos: b.disciplinas.flatMap(d => d.topicos) }]) {
      const filas = filasDeQuestoes(g.topicos, b.id);
      for (let n = 0, v = 0; n < g.questoes && filas.some(f => f.length); v++) { const f = filas[v % filas.length]; if (f.length) { out.push(f.pop()); n++; } }
    }
  }
  return out;
}
function iniciarSimulado(modo) {
  const itens = sorteiaSimulado(modo); if (!itens.length) return;
  const dur = itens.length * SEG_POR_QUESTAO;
  SIM = { modo, itens, resp: Array(itens.length).fill(undefined), pos: 0, fim: false, ini: Date.now(), dur, resto: dur, timer: null };
  SIM.timer = setInterval(() => {
    if (!SIM || SIM.fim) return;
    SIM.resto = Math.max(0, SIM.dur - Math.floor((Date.now() - SIM.ini) / 1000));
    const el = $('#simTimer'); if (el) { el.textContent = tempo(SIM.resto); el.classList.toggle('urg', SIM.resto < 300); }
    if (SIM.resto <= 0) finalizarSimulado();
  }, 1000);
  render(); window.scrollTo(0, 0);
}
function finalizarSimulado() {
  if (!SIM || SIM.fim) return;
  clearInterval(SIM.timer); SIM.fim = true;
  SIM.usado = Math.min(SIM.dur, Math.round((Date.now() - SIM.ini) / 1000));
  const por = {}; let ac = 0;
  SIM.itens.forEach((it, k) => {
    const b = por[it.bloco] = por[it.bloco] || [0, 0];
    b[1]++; if (SIM.resp[k] === it.q.correta) { b[0]++; ac++; } else criaCartaoErro(it.topic, it.i);
  });
  SIM.por = por; SIM.ac = ac;
  S.sims.push({ d: hoje(), modo: SIM.modo, n: SIM.itens.length, ac, seg: SIM.usado, por });
  logHoje().sim++; marcaDia(); salvar(); render(); window.scrollTo(0, 0);
}
function telaSimulado() {
  if (!SIM) {
    const total = simPool('all').length;
    const opc = (id, rot) => { const n = sorteiaSimulado(id).length; return `<button class="btn ${id === 'all' ? '' : 'sec'}" data-sim="${id}" ${n ? '' : 'disabled'}>${rot} <small>(${n} questões · ${Math.ceil(n * SEG_POR_QUESTAO / 60)} min)</small></button>`; };
    const hist = S.sims.slice(-5).reverse().map(s => `<tr><td>${br(s.d)}</td><td>${s.modo === 'all' ? 'Completo' : NOME_BLOCO[s.modo].split(' · ')[0]}</td><td>${s.ac}/${s.n} (${Math.round(100 * s.ac / s.n)}%)</td><td>${tempo(s.seg)}</td></tr>`).join('');
    return `<h1>Simulado</h1>
      <p class="sub">Treine como na prova: sem ver a resposta, com cronômetro. A correção vem no final, com a regra dos 50% por bloco.</p>
      <div class="card"><h3>Escolha o simulado</h3>
        <p>Ritmo de ${SEG_POR_QUESTAO / 60} minutos por questão (a prova real tem 70 questões e a redação, em 5 horas). A cada vez, o programa sorteia novas questões na mesma proporção da prova, entre as ${total} disponíveis.</p>
        <div class="row">${opc('all', 'Completo')}${opc('b1', 'Só Português')}${opc('b2', 'Só Direito')}${opc('b3', 'Só Conhecimentos Gerais')}</div></div>
      ${hist ? `<h2>Últimos simulados</h2><div class="card"><table class="tab"><tr><th>Data</th><th>Tipo</th><th>Acertos</th><th>Tempo</th></tr>${hist}</table></div>` : ''}`;
  }
  if (SIM.fim) return resultadoSimulado();
  const it = SIM.itens[SIM.pos], q = it.q, r = SIM.resp[SIM.pos];
  const alts = q.alts.map((a, i) => `<button class="alt ${r === i ? 'sel' : ''}" data-simalt="${i}"><span class="l">${L[i]}</span><span class="t">${fmt(a)}</span></button>`).join('');
  const mapa = SIM.itens.map((_, k) => `<button class="qn ${k === SIM.pos ? 'on' : ''} ${SIM.resp[k] !== undefined ? 'resp' : ''}" data-simgo="${k}">${k + 1}</button>`).join('');
  const respondidas = SIM.resp.filter(x => x !== undefined).length;
  return `<div class="row" style="justify-content:space-between"><h1 style="margin:0">Simulado</h1><div class="cron ${SIM.resto < 300 ? 'urg' : ''}" id="simTimer">${tempo(SIM.resto)}</div></div>
    <p class="sub">${respondidas} de ${SIM.itens.length} respondidas. Você pode voltar e mudar as respostas até finalizar.</p>
    <div class="qmap">${mapa}</div>
    <div class="card q"><div class="prog">Questão ${SIM.pos + 1} de ${SIM.itens.length}</div><div class="enun">${fmt(q.q)}</div>${alts}</div>
    <div class="row" style="margin-top:12px">
      <button class="btn gh" data-act="simAnt" ${SIM.pos === 0 ? 'disabled' : ''}>← Anterior</button>
      <button class="btn gh" data-act="simProx" ${SIM.pos === SIM.itens.length - 1 ? 'disabled' : ''}>Próxima →</button>
      <span style="flex:1"></span>
      <button class="btn ok" data-act="simFim">Finalizar simulado</button></div>`;
}
function resultadoSimulado() {
  const n = SIM.itens.length, pct = Math.round(100 * SIM.ac / n);
  const blocos = Object.entries(SIM.por).map(([b, [a, t]]) => {
    const p = Math.round(100 * a / t), elim = b !== 'b3', ok = p >= 50;
    const tag = !elim ? '<span class="tag cl">classificatório</span>' : ok ? '<span class="tag ok">acima de 50%</span>' : '<span class="tag no">abaixo de 50%: eliminatório</span>';
    return `<div class="li li4"><span>${NOME_BLOCO[b]}</span><div class="bar"><i style="width:${p}%;background:${!elim || ok ? 'var(--ok)' : 'var(--no)'}"></i></div><b>${a}/${t} · ${p}%</b>${tag}</div>`;
  }).join('');
  const rev = SIM.itens.map((it, k) => {
    const r = SIM.resp[k], certo = r === it.q.correta;
    return `<div class="rev ${certo ? 'c' : 'e'}"><div class="prog">Questão ${k + 1} · ${certo ? 'acertou' : r === undefined ? 'em branco' : 'errou'}</div><div>${fmt(it.q.q)}</div>
      <div class="mut">Sua resposta: ${r === undefined ? '—' : L[r] + ') ' + fmt(it.q.alts[r])}</div>
      <div><b>Correta: ${L[it.q.correta]}) ${fmt(it.q.alts[it.q.correta])}</b></div><div class="exp">${fmtExp(it.q.exp[it.q.correta])}</div>${!certo && r !== undefined ? `<div class="exp">Você marcou ${L[r]}. ${fmtExp(it.q.exp[r])}</div>` : ''}</div>`;
  }).join('');
  const erros = n - SIM.ac;
  return `<h1>Resultado do simulado</h1>
    <div class="card"><div class="row" style="gap:24px"><div><div class="big2">${SIM.ac}/${n}</div><div class="mut">${pct}% de acertos</div></div><div><div class="big2">${tempo(SIM.usado)}</div><div class="mut">de ${tempo(SIM.dur)} disponíveis</div></div></div>
      <div class="pesos" style="margin-top:14px">${blocos}</div>
      <p class="sub" style="margin:10px 0 0">Questões em branco contam como erro. Nos Blocos I e II é preciso acertar pelo menos 50% de cada um.</p>
      ${erros ? `<p>🧠 ${erros} flashcard${erros > 1 ? 's' : ''} criado${erros > 1 ? 's' : ''} a partir dos seus erros.</p>` : ''}
      <div class="row"><button class="btn" data-go="simulado">Novo simulado</button>${pendentes().length ? '<button class="btn sec" data-go="cartoes">Revisar flashcards</button>' : ''}</div></div>
    <h2>Revisão das questões</h2>${rev}`;
}

/* ---------- Redação ---------- */
const contaTexto = t => {
  const palavras = (t.trim().match(/\S+/g) || []).length;
  const paragrafos = t.split(/\n\s*\n|\n/).filter(x => x.trim()).length;
  return { palavras, paragrafos, linhas: Math.ceil(palavras / PALAVRAS_POR_LINHA) };
};
function avisoLinhas(c) {
  if (c.palavras === 0) return ['', 'mut'];
  if (c.linhas <= 7) return ['Atenção: com 7 linhas ou menos a prova é anulada.', 'no'];
  if (c.linhas <= 15) return ['Com 15 linhas ou menos você perde 1 ponto em Língua e em Coesão.', 'no'];
  if (c.linhas <= 20) return ['Com 20 linhas ou menos não é possível ter a nota máxima em Língua e Coesão.', 'wa'];
  return ['Tamanho bom: acima de 20 linhas não há limitação de nota pelo tamanho.', 'ok'];
};
function telaRedacao() {
  const tabs = `<div class="tabs"><button class="tab ${view.tab === 'guia' ? 'on' : ''}" data-tab="guia">Guia</button><button class="tab ${view.tab === 'escrever' ? 'on' : ''}" data-tab="escrever">Escrever</button><button class="tab ${view.tab === 'historico' ? 'on' : ''}" data-tab="historico">Histórico (${S.reds.length})</button></div>`;
  let corpo = '';
  if (view.tab === 'guia') {
    corpo = `<div class="card"><h3>O que o edital diz sobre a redação</h3><ul class="lista sim">${REDACAO.regras.map(r => `<li><span style="color:var(--ink);font-size:15px">${esc(r)}</span></li>`).join('')}</ul></div>
      <div class="card" style="margin-top:14px"><h3>Roteiro de 60 minutos</h3>${REDACAO.roteiro.map(([t, d], i) => `<div class="passo"><span class="n">${i + 1}</span><div><b>${esc(t)}</b><br><span class="mut">${esc(d)}</span></div></div>`).join('')}<p class="dica">${esc(REDACAO.aviso)}</p></div>
      <div class="row" style="margin-top:14px"><button class="btn" data-go="redacao" data-tab="escrever">Começar a escrever →</button></div>`;
  } else if (view.tab === 'escrever') {
    corpo = telaEscrever();
  } else {
    corpo = S.reds.length ? S.reds.map((r, i) => `<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b>${esc(r.tema)}</b><span class="tag">${br(r.d)}</span></div>
      <p class="mut" style="margin:4px 0">${r.palavras} palavras (≈ ${r.linhas} linhas) · autoavaliação: ${r.pct}% dos itens atendidos</p>
      <div class="row"><button class="btn sec sm" data-act="copiarHist" data-i="${i}">Copiar para correção</button><button class="btn gh sm" data-act="verHist" data-i="${i}">${r.aberto ? 'Ocultar texto' : 'Ver texto'}</button></div>
      ${r.aberto ? `<pre class="texto">${esc(r.texto)}</pre>` : ''}</div>`).join('')
      : '<div class="card empty"><h3>Nenhuma redação salva ainda</h3><p>Escreva a primeira e faça a autoavaliação.</p><button class="btn" data-go="redacao" data-tab="escrever">Escrever agora</button></div>';
  }
  return `<h1>Redação</h1><p class="sub">Prova discursiva: 0 a 40 pontos, mínimo de 24. Treine uma redação por semana.</p>${tabs}${corpo}`;
}
function telaEscrever() {
  const rd = S.rd;
  if (!rd) {
    return `<div class="card"><h3>Escolha o tema do treino</h3>
      <p class="mut">Temas de treino criados por mim, sobre assuntos comuns em provas. Na prova real o tema vem com textos de apoio.</p>
      ${REDACAO.temas.map((t, i) => `<button class="topic av" data-act="escolheTema" data-i="${i}"><span class="nm">${esc(t)}</span></button>`).join('')}
      <div class="row" style="margin-top:12px"><button class="btn" data-act="temaSorteio">🎲 Sortear um tema</button></div></div>`;
  }
  const c = contaTexto(rd.texto || ''), [msg, cls] = avisoLinhas(c);
  const auto = rd.auto ? painelAuto() : '';
  return `<div class="card"><div class="row" style="justify-content:space-between"><div><span class="tag">Tema</span><div style="font-size:18px;margin-top:6px"><b>${esc(rd.tema)}</b></div></div>
      <div class="cron" title="Tempo de escrita">⏱ <span id="redTimer">${rd.ini ? tempo((Date.now() - rd.ini) / 1000) : '0:00'}</span></div></div>
    <textarea id="redTexto" class="redacao" placeholder="Escreva aqui o seu texto dissertativo-argumentativo. O título não é avaliado." ${rd.auto ? 'readonly' : ''}>${esc(rd.texto || '')}</textarea>
    <div class="row" style="justify-content:space-between"><div id="redContagem" class="mut">${c.palavras} palavras · ${c.paragrafos} parágrafo(s) · ≈ ${c.linhas} linhas manuscritas</div></div>
    <div id="redAviso" class="aviso ${cls}">${esc(msg)}</div>
    <div class="row" style="margin-top:12px">
      ${rd.auto ? '' : '<button class="btn ok" data-act="concluirRed">Concluir e autoavaliar</button>'}
      <button class="btn sec" data-act="copiarRd">Copiar para correção</button>
      <button class="btn gh" data-act="descartarRd">Descartar e trocar tema</button></div>
    <p class="sub" style="margin:10px 0 0;font-size:13px">As linhas são estimadas (${PALAVRAS_POR_LINHA} palavras por linha); na prova você escreve à mão. O rascunho é salvo automaticamente.</p></div>${auto}`;
}
function painelAuto() {
  const chk = S.rd.chk || {};
  const grupos = REDACAO.checklist.map(([crit, itens], gi) => `<div class="box" style="margin-bottom:10px"><h4>${crit}</h4>${itens.map((it, ii) => `<label class="ck2"><input type="checkbox" data-chk="${gi}-${ii}" ${chk[`${gi}-${ii}`] ? 'checked' : ''}> ${esc(it)}</label>`).join('')}</div>`).join('');
  return `<div class="card" style="margin-top:14px"><h3>Autoavaliação pelos critérios do edital</h3>
    <p class="mut">Seja honesto: marque só o que realmente fez. Depois, copie o texto e cole aqui no chat com o Claude para uma correção detalhada.</p>${grupos}
    <div class="row"><button class="btn ok" data-act="salvarRed">Salvar no histórico</button></div></div>`;
}
function textoParaCorrecao(tema, texto) {
  return `Corrija esta redação de treino (concurso Escrevente TJSP · Vunesp) pelos critérios do edital: Tema, Estrutura, Língua e Coesão. A nota vai de 0 a 40 e o mínimo é 24. Aponte erros, o que melhorar e dê uma nota estimada.\n\nTema: ${tema}\n\nTexto:\n${texto}`;
}
async function copiar(txt, msg = 'Texto copiado! Agora é só colar no chat com o Claude.') {
  try { await navigator.clipboard.writeText(txt); alert(msg); return; } catch (e) {}
  const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); alert(msg); } catch (e) { alert('Não consegui copiar automaticamente. Selecione o texto e toque em Copiar.'); }
  ta.remove();
}

/* ---------- ações ---------- */
function agirQuestao(i) {
  const tp = TOPICS[view.id], q = tp.questoes[Q.i];
  if (Q.resp[Q.i] !== undefined) return;
  Q.resp[Q.i] = i;
  if (!tp.adv) { const lg = logHoje(); lg.q++; if (i === q.correta) lg.qok++; }
  marcaDia(); salvar(); render();
}
function finalizaQuestoes() {
  const tp = TOPICS[view.id], t = T(view.id);
  const acertos = Q.resp.filter((r, i) => r === tp.questoes[i].correta).length;
  t.tries.push({ d: hoje(), score: acertos, total: tp.questoes.length });
  tp.questoes.forEach((q, i) => { if (Q.resp[i] !== q.correta) criaCartaoErro(view.id, i); });
  marcaDia(); salvar(); Q.fim = true; render();
}
function anotaCartao(id, ok) {
  const box = ok ? Math.min(estadoCartao(id).box + 1, 5) : 0;
  S.cards[id] = { box, due: somaDias(hoje(), ok ? INTERVALOS[box] : 1) }; logHoje().cards++;
}
function responderCartao(ok) {
  const id = F.fila.shift();
  anotaCartao(id, ok); if (ok) F.feitos++; else F.fila.push(id);
  F.mostra = false; marcaDia(); salvar(); render();
}
function exportar() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }); if (ipCompartilha(blob, `backup-sabiar-${hoje()}.json`)) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `backup-sabiar-${hoje()}.json`; document.body.appendChild(a); a.click(); a.remove();
}
function importar() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain'; inp.style.display = 'none'; document.body.appendChild(inp);
  inp.onchange = () => {
    const f = inp.files[0]; inp.remove(); if (!f || !confirm('Restaurar troca TODO o progresso deste iPhone pelo que está no arquivo. Continuar?')) return;
    const r = new FileReader();
    r.onload = () => {
      try { const v = JSON.parse(r.result); if (!v || v.v !== 1) throw 0; S = normaliza(v); salvar(); go('home'); alert('Backup restaurado com sucesso.'); }
      catch (e) { alert('Esse arquivo não parece ser um backup deste programa.'); }
    };
    r.readAsText(f);
  };
  inp.click();
}
function novoRascunho(tema) { S.rd = { tema, texto: '', ini: Date.now(), auto: false, chk: {} }; salvar(); render(); }
function atualizaContagem() {
  const ta = $('#redTexto'); if (!ta || !S.rd) return;
  S.rd.texto = ta.value; salvar();
  const c = contaTexto(ta.value), [msg, cls] = avisoLinhas(c);
  $('#redContagem').textContent = `${c.palavras} palavras · ${c.paragrafos} parágrafo(s) · ≈ ${c.linhas} linhas manuscritas`;
  const av = $('#redAviso'); av.textContent = msg; av.className = 'aviso ' + cls;
}

/* ---------- eventos ---------- */
document.addEventListener('input', e => {
  if (e.target.id === 'redTexto') atualizaContagem();
  else if (e.target.id === 'notaTexto') guardaNota(e.target);
  else if (e.target.id === 'cfgUteis' || e.target.id === 'cfgFds') {
    const v = Math.max(0, Math.min(12, parseFloat(e.target.value) || 0));
    if (e.target.id === 'cfgUteis') S.cfg.uteis = v; else S.cfg.fds = v;
    salvar();
  }
});
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.chk !== undefined && S.rd) { S.rd.chk = S.rd.chk || {}; S.rd.chk[e.target.dataset.chk] = e.target.checked; salvar(); }
  if (e.target.id === 'cfgUteis' || e.target.id === 'cfgFds') render();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') fechaGlossario(); });
document.addEventListener('scroll', fechaGlossario, { passive: true });
document.addEventListener('click', e => {
  const termo = e.target.closest('[data-gl]');
  if (termo) { abreGlossario(termo); return; }
  if (!e.target.closest('#balao')) fechaGlossario();
  const el = e.target.closest('[data-lei],[data-link],[data-go],[data-act],[data-tab],[data-alt],[data-sim],[data-simalt],[data-simgo]'); if (!el) return;
  if (el.tagName === 'A') e.preventDefault();
  if (el.dataset.lei || el.dataset.link) { cliqueLei(el); return; }
  if (el.dataset.sim) { iniciarSimulado(el.dataset.sim); return; }
  if (el.dataset.simalt !== undefined) { SIM.resp[SIM.pos] = +el.dataset.simalt; render(); return; }
  if (el.dataset.simgo !== undefined) { SIM.pos = +el.dataset.simgo; render(); return; }
  if (el.dataset.go) { go(el.dataset.go, el.dataset.id, el.dataset.tab, el.dataset.passo); return; }
  if (el.dataset.alt !== undefined) { agirQuestao(+el.dataset.alt); return; }
  if (el.dataset.tab) { if (!podeSairDaVoz()) return; view.tab = el.dataset.tab; Q = null; render(); window.scrollTo(0, 0); return; }
  const a = el.dataset.act, tp = view.id ? TOPICS[view.id] : null;
  if (acaoVoz(a, el) || acaoLei(a, el) || acaoSessao(a, el) || acaoProva(a, el)) return;
  if (a === 'proximo') irPasso(view.passo + 1);
  else if (a === 'anterior') irPasso(view.passo - 1);
  else if (a === 'irPasso') irPasso(+el.dataset.i);
  else if (a === 'treino') { trAberto = el.dataset.i || null; render(); window.scrollTo(0, 0); }
  else if (a === 'jeito') { S.cfg.jeito = el.dataset.i; salvar(); render(); }
  else if (a === 'camada') { view.camada = S.cfg.camada = el.dataset.i; salvar(); const y = window.scrollY; render(); window.scrollTo(0, y); }
  else if (a === 'checar') { view.checou = +el.dataset.i; render(); }
  else if (a === 'concluirLicao') { const t = T(view.id); if (!t.lesson && !tp.adv) logHoje().lic++; t.lesson = true; marcaDia(); salvar(); view.tab = 'questoes'; Q = null; render(); window.scrollTo(0, 0); }
  else if (a === 'iniciarQuestoes') { Q = { i: 0, resp: [] }; render(); window.scrollTo(0, 0); }
  else if (a === 'proximaQ') { if (Q.i === tp.questoes.length - 1) finalizaQuestoes(); else { Q.i++; render(); window.scrollTo(0, 0); } }
  else if (a === 'mostrar') { F.mostra = true; render(); }
  else if (a === 'acertei') responderCartao(true);
  else if (a === 'errei') responderCartao(false);
  else if (a === 'exportar') exportar();
  else if (a === 'importar') importar();
  else if (a === 'simAnt') { SIM.pos = Math.max(0, SIM.pos - 1); render(); }
  else if (a === 'simProx') { SIM.pos = Math.min(SIM.itens.length - 1, SIM.pos + 1); render(); }
  else if (a === 'simFim') {
    const branco = SIM.resp.filter(x => x === undefined).length;
    if (!branco || confirm(`Você deixou ${branco} questão(ões) em branco. Finalizar mesmo assim?`)) finalizarSimulado();
  }
  else if (a === 'escolheTema') novoRascunho(REDACAO.temas[+el.dataset.i]);
  else if (a === 'temaSorteio') novoRascunho(REDACAO.temas[Math.floor(Math.random() * REDACAO.temas.length)]);
  else if (a === 'descartarRd') { if (confirm('Descartar este texto e escolher outro tema?')) { S.rd = null; salvar(); render(); } }
  else if (a === 'copiarRd') copiar(textoParaCorrecao(S.rd.tema, S.rd.texto || ''));
  else if (a === 'concluirRed') {
    const c = contaTexto(S.rd.texto || '');
    if (c.palavras < 20) { alert('Escreva um pouco mais antes de autoavaliar.'); return; }
    S.rd.auto = true; salvar(); render();
  }
  else if (a === 'salvarRed') {
    const c = contaTexto(S.rd.texto || ''), tot = REDACAO.checklist.reduce((s, g) => s + g[1].length, 0);
    const marcados = Object.values(S.rd.chk || {}).filter(Boolean).length;
    S.reds.unshift({ d: hoje(), tema: S.rd.tema, texto: S.rd.texto, palavras: c.palavras, linhas: c.linhas, pct: Math.round(100 * marcados / tot), chk: S.rd.chk || {} });
    S.rd = null; logHoje().red++; marcaDia(); salvar(); go('redacao', null, 'historico');
  }
  else if (a === 'copiarHist') { const r = S.reds[+el.dataset.i]; copiar(textoParaCorrecao(r.tema, r.texto)); }
  else if (a === 'verHist') { const r = S.reds[+el.dataset.i]; r.aberto = !r.aberto; render(); }
});

document.addEventListener('DOMContentLoaded', () => {
  render(); carregaGravacoes(); listaMics();
  if (navigator.mediaDevices) navigator.mediaDevices.addEventListener('devicechange', listaMics);
});
