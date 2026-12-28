/* Provas anteriores: o caderno oficial é baixado do site da Vunesp pelo próprio programa
   (fica no iPhone da pessoa); aqui só ficam o gabarito oficial e a divisão das matérias.
   Separado das questões do programa: não entra no simulado, nas metas nem nos flashcards. */
const PROVAS_ANT = [
  { id: 'tjsp2025', nome: 'Escrevente TJSP 2025', quando: '07/12/2025', regiao: 'Capital e 1ª Região (Grande São Paulo)', projeto: 'TJSP2503', kb: 646,
    gab: 'ABACDABCECAADEEBDACEAEBBDCADBCEADBECCADBAECEABDEACBEBADCCBDEBDACABDEDE',
    obs: 'Gabarito oficial (Versão 1). A Vunesp manteve todas as respostas depois dos recursos. A prova também tinha redação, que não é corrigida aqui.',
    mats: [['Língua Portuguesa', 1, 16, 1], ['Direito Penal', 17, 20, 2], ['Direito Processual Penal', 21, 25, 2], ['Direito Processual Civil', 26, 30, 2],
      ['Direito Constitucional', 31, 35, 2], ['Direito Administrativo', 36, 41, 2], ['Legislação Interna', 42, 46, 2],
      ['Atualidades', 47, 50, 3], ['Matemática', 51, 54, 3], ['Informática', 55, 63, 3], ['Raciocínio Lógico', 64, 70, 3]] },
  { id: 'tjsp2024-capital', nome: 'Escrevente TJSP 2024 · Capital', quando: '24/11/2024', regiao: 'Comarca de São Paulo (Capital)', projeto: 'TJSP2401', kb: 798,
    gab: 'ACACBEBADCEADBCDAEDENBAEDEBCADEDBAACEBDAACECBADDAECECBDAAEDBCECDBACBDECBCADBEDANDBCBECDAEBDECAABDCED',
    obs: 'Gabarito definitivo (Versão 1), depois dos recursos. As questões 21 e 80 foram anuladas: contam como certas para todos.',
    mats: null },
  { id: 'tjsp2024-set', nome: 'Escrevente TJSP 2024 · Interior e litoral', quando: '08/09/2024', regiao: '2ª a 10ª Regiões Administrativas Judiciárias', projeto: 'TJSP2401', kb: 630,
    gab: 'BBDCADECBCADEBCAADAEBDACBNECANDCEBCDBCAEBECADABECADBACEABDBACEDNAADBCECADBECBBDACEDCAEBBDBECABDAENBA',
    obs: 'Gabarito definitivo (Versão 1), depois dos recursos. As questões 26, 30, 64 e 98 foram anuladas: contam como certas para todos.',
    mats: null }
];
const MATS_2024 = [['Língua Portuguesa', 1, 24, 1], ['Direito Penal', 25, 30, 2], ['Direito Processual Penal', 31, 37, 2], ['Direito Processual Civil', 38, 44, 2],
  ['Direito Constitucional', 45, 51, 2], ['Direito Administrativo', 52, 64, 2],
  ['Atualidades', 65, 70, 3], ['Matemática', 71, 76, 3], ['Informática', 77, 90, 3], ['Raciocínio Lógico', 91, 100, 3]];
PROVAS_ANT.forEach(p => { if (!p.mats) p.mats = MATS_2024; p.q = p.gab.length; });
const BLOCOS_PV = { 1: 'Bloco I · Língua Portuguesa', 2: 'Bloco II · Conhecimentos em Direito', 3: 'Bloco III · Conhecimentos Gerais' };
const LETRAS_PV = ['A', 'B', 'C', 'D', 'E'];

let PV = { estado: null, baixando: null, erro: {} };
const provaAnt = id => PROVAS_ANT.find(p => p.id === id);
const pvS = id => (S.pv[id] = S.pv[id] || { resp: {}, hist: [] });
const materiaDe = (p, n) => p.mats.find(m => n >= m[1] && n <= m[2]);
const temPonte = () => !!window.provas;

async function pvAtualizaEstado() {
  if (!temPonte()) { PV.estado = {}; return; }
  try { PV.estado = await window.provas.estado(); } catch (e) { PV.estado = {}; }
}
const baixada = id => !!(PV.estado && PV.estado[id]);

function corrigeProva(p, resp) {
  const porMat = p.mats.map(m => ({ nome: m[0], bloco: m[3], ini: m[1], fim: m[2], ok: 0, tot: m[2] - m[1] + 1 }));
  const blocos = { 1: { ok: 0, tot: 0 }, 2: { ok: 0, tot: 0 }, 3: { ok: 0, tot: 0 } };
  const erros = []; let ok = 0;
  for (let n = 1; n <= p.q; n++) {
    const g = p.gab[n - 1], r = resp[n] || '', m = porMat.find(x => n >= x.ini && n <= x.fim);
    const certa = g === 'N' || r === g;
    blocos[m.bloco].tot++;
    if (certa) { ok++; m.ok++; blocos[m.bloco].ok++; } else erros.push({ n, r, g, mat: m.nome });
  }
  return { ok, tot: p.q, porMat, blocos, erros };
}
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;

/* ---------- telas ---------- */
function telaProvas() {
  if (PV.estado === null) { pvAtualizaEstado().then(() => { if (view.name === 'provas') render(); }); }
  if (view.id && provaAnt(view.id)) return view.tab === 'resultado' ? telaResultadoProva(provaAnt(view.id)) : telaFolhaProva(provaAnt(view.id));
  const cards = PROVAS_ANT.map(p => {
    const s = S.pv[p.id], h = s && s.hist.length ? s.hist[s.hist.length - 1] : null, resp = s ? Object.keys(s.resp).length : 0;
    const est = PV.estado === null ? '<span class="mut">Verificando…</span>'
      : baixada(p.id) ? '<span class="tag ok">Caderno oficial no site da Vunesp</span>' : `<span class="tag cl">Ainda não baixada (cerca de ${p.kb} KB)</span>`;
    const botoes = PV.baixando === p.id ? '<button class="btn" disabled>Baixando a prova da Vunesp…</button>'
      : baixada(p.id) ? `<button class="btn" data-act="pvAbre" data-id="${p.id}">📄 Abrir a prova</button><button class="btn sec" data-go="provas" data-id="${p.id}" data-tab="folha">✏️ ${resp ? `Continuar a folha de respostas (${resp}/${p.q})` : 'Marcar minhas respostas'}</button>`
      : `<button class="btn" data-act="pvBaixa" data-id="${p.id}" ${temPonte() ? '' : 'disabled'}>⬇️ Baixar a prova da Vunesp</button>`;
    return `<div class="card pv-card">
      <span class="mut">${esc(p.regiao)} · prova de ${p.quando}</span><h3 style="margin:2px 0 6px">${esc(p.nome)}</h3>
      <p class="sub" style="margin:0 0 8px">${p.q} questões objetivas · ${p.mats.filter(m => m[3] === 1).reduce((a, m) => a + m[2] - m[1] + 1, 0)} de Português, ${p.mats.filter(m => m[3] === 2).reduce((a, m) => a + m[2] - m[1] + 1, 0)} de Direito e ${p.mats.filter(m => m[3] === 3).reduce((a, m) => a + m[2] - m[1] + 1, 0)} de Conhecimentos Gerais.</p>
      <div class="row" style="gap:8px;margin-bottom:10px">${est}${h ? `<span class="tag">Última vez: ${h.ok}/${h.tot} (${pct(h.ok, h.tot)}%) em ${dataBR(h.d)}</span>` : ''}</div>
      ${PV.erro[p.id] ? `<div class="aviso wa" role="status">${esc(PV.erro[p.id])}</div>` : ''}
      <div class="row" style="gap:8px">${botoes}${h ? `<button class="btn gh" data-go="provas" data-id="${p.id}" data-tab="resultado">Ver último resultado</button>` : ''}</div>
      <p class="mut" style="margin:10px 0 0;font-size:13px">${esc(p.obs)} <a href="#" data-link="https://www.vunesp.com.br/${p.projeto}">Página oficial do concurso</a></p>
    </div>`;
  }).join('');
  return `<h1>Provas anteriores</h1>
    <p class="sub">Provas de verdade de Escrevente do TJSP, feitas pela Vunesp. Esta aba é separada: as questões do programa continuam as mesmas, e o que você fizer aqui não entra no simulado, nas metas nem nos flashcards.</p>
    <div class="card pv-como"><h3>Como funciona</h3>
      <ol>
      <li><b>Abra a prova</b>: o caderno oficial abre no site da Vunesp (precisa de internet). Para guardar, toque em Compartilhar e em “Salvar em Arquivos”.</li>
      <li><b>Marque suas respostas</b> na folha de respostas do programa e toque em <b>Corrigir</b>. A correção usa o gabarito oficial e mostra a nota de cada bloco.</li></ol>
      <p class="mut" style="margin:0">Dica: para treinar como no dia, marque o tempo. Na prova de 2025 eram 70 questões e a redação.</p></div>
    ${temPonte() ? '' : '<div class="aviso wa">Esta função só funciona no programa instalado.</div>'}
    <div class="pv-lista">${cards}</div>
    <p class="mut" style="font-size:13px">As provas de 2021, 2022 e 2023 não aparecem aqui porque a Vunesp só deixa baixar esses cadernos na Área do Candidato, com login.</p>`;
}

function telaFolhaProva(p) {
  const s = pvS(p.id), feitas = Object.keys(s.resp).length;
  const grupos = p.mats.map(m => {
    const linhas = [];
    for (let n = m[1]; n <= m[2]; n++) linhas.push(`<div class="pv-q ${s.resp[n] ? 'feita' : ''}"><b>${n}</b>${LETRAS_PV.map(l => `<button class="pv-l ${s.resp[n] === l ? 'on' : ''}" data-act="pvMarca" data-n="${n}" data-l="${l}" aria-label="Questão ${n}, letra ${l}">${l}</button>`).join('')}</div>`);
    return `<div class="pv-mat"><h3>${esc(m[0])} <span class="mut">· questões ${m[1]} a ${m[2]}</span></h3><div class="pv-grade">${linhas.join('')}</div></div>`;
  });
  let html = '', bl = 0;
  p.mats.forEach((m, i) => { if (m[3] !== bl) { bl = m[3]; html += `<h2 class="pv-bloco">${BLOCOS_PV[bl]}</h2>`; } html += grupos[i]; });
  return `<button class="back" data-go="provas">← Provas anteriores</button>
    <h1>${esc(p.nome)}</h1><p class="sub">Folha de respostas · prova de ${p.quando}. Toque na letra que você escolheu; toque de novo para desmarcar. Fica salvo sozinho.</p>
    <div class="card pv-topo">
      <div><b>${feitas} de ${p.q}</b> respondidas<div class="bar" style="margin-top:6px"><i style="width:${pct(feitas, p.q)}%"></i></div></div>
      <div class="row" style="gap:8px">${baixada(p.id) ? `<button class="btn sec" data-act="pvAbre" data-id="${p.id}">📄 Abrir a prova</button>` : `<button class="btn sec" data-act="pvBaixa" data-id="${p.id}">⬇️ Baixar a prova</button>`}
      <button class="btn ok" data-act="pvCorrige">Corrigir</button></div>
    </div>
    ${PV.erro[p.id] ? `<div class="aviso wa" role="status">${esc(PV.erro[p.id])}</div>` : ''}
    ${html}
    <div class="row" style="margin-top:16px;gap:8px"><button class="btn ok" data-act="pvCorrige">Corrigir</button><button class="btn gh" data-act="pvLimpa">Apagar minhas respostas</button></div>`;
}

function telaResultadoProva(p) {
  const s = pvS(p.id), h = s.hist[s.hist.length - 1];
  if (!h) { view.tab = 'folha'; return telaFolhaProva(p); }
  const r = corrigeProva(p, h.resp);
  const linhaBloco = b => { const x = r.blocos[b], pc = pct(x.ok, x.tot), min = b < 3;
    return `<tr><td>${BLOCOS_PV[b]}</td><td>${x.ok} de ${x.tot}</td><td><b>${pc}%</b></td><td>${min ? (pc >= 50 ? '<span class="tag ok">✔ passou dos 50%</span>' : '<span class="tag wa">abaixo de 50%</span>') : '<span class="mut">sem mínimo</span>'}</td></tr>`; };
  const passou = pct(r.blocos[1].ok, r.blocos[1].tot) >= 50 && pct(r.blocos[2].ok, r.blocos[2].tot) >= 50;
  const mats = r.porMat.map(m => { const pc = pct(m.ok, m.tot); return `<div class="li"><span>${esc(m.nome)}</span><div class="bar"><i style="width:${pc}%;background:${pc >= 70 ? 'var(--ok)' : pc >= 50 ? 'var(--warn)' : 'var(--no)'}"></i></div><b>${m.ok}/${m.tot}</b></div>`; }).join('');
  const anul = [...p.gab].map((g, i) => g === 'N' ? i + 1 : 0).filter(Boolean);
  const erros = r.erros.map(e => `<tr><td><b>${e.n}</b></td><td>${esc(e.mat)}</td><td>${e.r || '<span class="mut">em branco</span>'}</td><td><b>${e.g}</b></td></tr>`).join('');
  return `<button class="back" data-go="provas">← Provas anteriores</button>
    <h1>Resultado · ${esc(p.nome)}</h1><p class="sub">Corrigido pelo gabarito oficial em ${dataBR(h.d)}.${anul.length ? ` Questões anuladas (${anul.join(', ')}) contam como certas, como fez a Vunesp.` : ''}</p>
    <div class="grid g3">
      <div class="card tile"><div class="n">${r.ok}/${r.tot}</div><div class="l">acertos</div></div>
      <div class="card tile"><div class="n">${pct(r.ok, r.tot)}%</div><div class="l">aproveitamento</div></div>
      <div class="card tile"><div class="n">${passou ? '✔' : '✖'}</div><div class="l">${passou ? 'passaria no mínimo dos Blocos I e II' : 'ficaria abaixo do mínimo em algum bloco'}</div></div>
    </div>
    <div class="card" style="margin-top:14px"><h3>Nota por bloco</h3>
      <table class="tab"><tr><th>Bloco</th><th>Acertos</th><th>%</th><th>Mínimo</th></tr>${[1, 2, 3].map(linhaBloco).join('')}</table>
      <p class="mut" style="margin:8px 0 0;font-size:13px">Pela regra do seu edital (2026), é preciso acertar pelo menos 50% no Bloco I e 50% no Bloco II.</p></div>
    <div class="card pesos" style="margin-top:14px"><h3>Por matéria</h3>${mats}</div>
    <div class="card" style="margin-top:14px"><h3>${r.erros.length ? `Questões para rever (${r.erros.length})` : 'Nenhum erro. Parabéns!'}</h3>
      ${r.erros.length ? `<p class="sub">Abra a prova e releia estas questões com calma, olhando a resposta certa.</p><table class="tab"><tr><th>Questão</th><th>Matéria</th><th>Você marcou</th><th>Certa</th></tr>${erros}</table>` : ''}</div>
    <div class="row" style="margin-top:14px;gap:8px">${baixada(p.id) ? `<button class="btn sec" data-act="pvAbre" data-id="${p.id}">📄 Abrir a prova</button>` : ''}<button class="btn" data-act="pvRefaz">Refazer esta prova</button><button class="btn gh" data-go="provas">Voltar às provas</button></div>`;
}

/* ---------- ações ---------- */
async function pvBaixa(id) {
  const p = provaAnt(id); if (!p || !temPonte() || PV.baixando) return;
  PV.baixando = id; delete PV.erro[id]; render();
  let r; try { r = await window.provas.baixa(id); } catch (e) { r = { erro: 'rede' }; }
  PV.baixando = null;
  if (!r || !r.ok) PV.erro[id] = r && r.erro === 'http' ? `O site da Vunesp não entregou a prova agora (código ${r.status}). Tente de novo mais tarde.`
    : r && r.erro === 'formato' ? 'O arquivo que veio do site não é a prova em PDF. Tente de novo mais tarde.'
    : 'Não consegui baixar a prova. Confira se o iPhone está com internet e tente de novo.';
  await pvAtualizaEstado(); render();
}
async function pvAbre(id) {
  if (!temPonte()) return;
  const ok = await window.provas.abre(id);
  if (!ok) { PV.erro[id] = 'Não encontrei a prova no iPhone. Baixe de novo.'; await pvAtualizaEstado(); render(); }
}
function acaoProva(a, el) {
  if (!a || !a.startsWith('pv')) return false;
  const p = provaAnt(view.id);
  if (a === 'pvBaixa') pvBaixa(el.dataset.id);
  else if (a === 'pvAbre') pvAbre(el.dataset.id);
  else if (a === 'pvMarca' && p) {
    const s = pvS(p.id), n = el.dataset.n;
    if (s.resp[n] === el.dataset.l) delete s.resp[n]; else s.resp[n] = el.dataset.l;
    salvar(); const y = window.scrollY; render(); window.scrollTo(0, y);
  }
  else if (a === 'pvCorrige' && p) {
    const s = pvS(p.id), falta = p.q - Object.keys(s.resp).length;
    if (falta && !confirm(`Ainda há ${falta} questão(ões) em branco. Elas contam como erradas. Corrigir assim mesmo?`)) return true;
    const r = corrigeProva(p, s.resp);
    s.hist.push({ d: hoje(), resp: { ...s.resp }, ok: r.ok, tot: r.tot }); if (s.hist.length > 20) s.hist.shift();
    marcaDia(); salvar(); view.tab = 'resultado'; render(); window.scrollTo(0, 0);
  }
  else if (a === 'pvLimpa' && p) { if (confirm('Apagar todas as respostas marcadas nesta folha?')) { pvS(p.id).resp = {}; salvar(); render(); } }
  else if (a === 'pvRefaz' && p) { pvS(p.id).resp = {}; salvar(); view.tab = 'folha'; render(); window.scrollTo(0, 0); }
  return true;
}
