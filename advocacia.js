/* ===== Módulo Advocacia: lista de aulas e as camadas "Aprofunde como advogado" ===== */
function telaAdvocacia() {
  const prontas = topicosTodos().filter(id => TOPICS[id].adv);
  const chip = id => { const s = statusTopico(id), m = melhor(id); return s === 'ok' ? `<span class="tag ok">concluída · ${m}%</span>` : s === 'andamento' ? '<span class="tag wa">em andamento</span>' : '<span class="tag">nova</span>'; };
  const materias = ADV.map(d => `<div class="bloco card"><div class="hd"><h2 style="margin:0;flex:1">${esc(d.nome)}</h2>${d.lei ? `<button class="btn gh sm" data-lei="${d.lei}">Abrir ${d.lei === 'cf' ? 'a' : d.lei === 'clt' ? 'a' : 'o'} ${metaLei(d.lei).sigla}</button>` : ''}</div>
    ${d.temas.map(t => t.id ? `<button class="topic av" data-go="topic" data-id="${t.id}"><span class="nm">${esc(t.nome)}</span>${chip(t.id)}</button>` : `<div class="topic soon"><span class="nm">${esc(t.nome)}</span><span class="tag so">em breve</span></div>`).join('')}</div>`).join('');
  return `<h1>Aulas de Direito</h1><p class="sub">Cada aula traz a explicação em quatro formas, a lei, a doutrina, os tribunais e a prática. Elas não contam no simulado nem nas metas do concurso.</p>
    <h2>Prontas para estudar</h2><div class="grid g3">${prontas.map(id => cartaoTopico(id)).join('')}
      <button class="card pronto" data-go="leis"><span class="mut">Consulta</span><b>Biblioteca de leis</b><span class="mut" style="margin-top:8px">Códigos, leis do concurso e normas do TJSP, com busca por artigo e por palavra</span></button></div>
    <h2>Todas as matérias</h2>${materias}`;
}

const CAMADAS = [['caso', '🧩 O caso'], ['lei', '📜 A lei'], ['doutrina', '📖 Doutrina'], ['juris', '🏛️ Tribunais'], ['oficio', '💼 Na prática']];
function telaCamadas(ps) {
  const tem = CAMADAS.filter(([k]) => ps[k]); if (!tem.length) return '';
  const atual = ps.caso && !view.camada ? 'caso' : tem.some(([k]) => k === (view.camada || S.cfg.camada)) ? (view.camada || S.cfg.camada) : tem[0][0];
  const abas = tem.map(([k, rot]) => `<button class="jt ${atual === k ? 'on' : ''}" data-act="camada" data-i="${k}" aria-pressed="${atual === k}">${rot}</button>`).join('');
  let corpo = '';
  if (atual === 'lei') {
    if (!leisProntas()) { precisaDasLeis(); corpo = CARREGANDO; }
    else corpo = `<p class="mut">${[...new Set(ps.lei.map(x => x[0]))].map(id => `${metaLei(id).sigla}: alterações até ${br(LEIS[id].ate)}`).join(' · ')}. Conferido em ${br(LEIS.cpc.conf)}.${ps.lei.some(x => x[0] === 'cf') ? ' ' + AVISO_CF : ''}</p>` + ps.lei.map(([id, n, so]) => {
      const i = achaArtigo(id, n); if (i < 0) return '';
      return `<div class="artigo"><span class="tag cl">${metaLei(id).sigla}</span>${corpoArtigo(LEIS[id].itens[i], null, so)}<button class="lk artlk" data-lei="${id}" data-i="${i}">Abrir na biblioteca</button></div>`;
    }).join('');
  } else if (atual === 'juris') corpo = ps.juris.map(([t, x, f, u]) => `<div class="juris"><b>${esc(t)}</b><p>${esc(x)}</p><button class="lk" data-link="${esc(u)}">${esc(f)}</button></div>`).join('');
  else if (atual === 'caso') corpo = `<p>${esc(ps.caso.texto)}</p>` + ps.caso.itens.map(([q, r], i) => `<details class="solucao"><summary>${i + 1}. ${esc(q)}</summary><div>${rico(r)}</div></details>`).join('');
  else corpo = rico(ps[atual]);
  return `<div class="card camadas" style="margin-top:14px"><h3>${TOPICS[view.id].adv ? 'Aprofunde como advogado' : tem.length > 1 ? 'Aprofunde' : 'A letra da lei'}</h3>${tem.length > 1 ? `<div class="jts">${abas}</div>` : ''}<div class="${atual === 'lei' ? 'textolei' : 'jeito'}">${corpo}</div></div>`;
}
