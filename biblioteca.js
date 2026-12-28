/* ===== Biblioteca de leis: leitura por título/artigo e busca, tudo sem internet =====
   Os textos ficam em leis/<id>.js (gerados por ferramentas/importar-leis.js e importar-concurso.js) e só são
   carregados quando você abre a biblioteca ou a aba "A lei" de uma aula. */
const LISTA_LEIS = [
  { id: 'cf', sigla: 'CF', nome: 'Constituição Federal', sub: 'Corpo permanente, arts. 1º a 250', outros: ['constituicao federal', 'constituicao', 'crfb'] },
  { id: 'cpc', sigla: 'CPC', nome: 'Código de Processo Civil', sub: 'Lei nº 13.105/2015', outros: ['codigo de processo civil', 'processo civil', 'ncpc'] },
  { id: 'cc', sigla: 'CC', nome: 'Código Civil', sub: 'Lei nº 10.406/2002', outros: ['codigo civil'] },
  { id: 'clt', sigla: 'CLT', nome: 'Consolidação das Leis do Trabalho', sub: 'Decreto-Lei nº 5.452/1943', outros: ['consolidacao das leis do trabalho'] },
  { id: 'cp', sigla: 'CP', nome: 'Código Penal', sub: 'Decreto-Lei nº 2.848/1940', outros: ['codigo penal'] },
  { id: 'cpp', sigla: 'CPP', nome: 'Código de Processo Penal', sub: 'Decreto-Lei nº 3.689/1941', outros: ['codigo de processo penal', 'processo penal'] },
  { id: 'l9099', sigla: 'Lei 9.099', nome: 'Juizados Especiais Cíveis e Criminais', sub: 'Lei nº 9.099/1995', outros: ['lei 9.099', 'lei 9099', 'juizados especiais', 'jecrim'] },
  { id: 'l12153', sigla: 'Lei 12.153', nome: 'Juizados da Fazenda Pública', sub: 'Lei nº 12.153/2009', outros: ['lei 12.153', 'lei 12153'] },
  { id: 'lia', sigla: 'Lei 8.429', nome: 'Improbidade Administrativa', sub: 'Lei nº 8.429/1992', outros: ['lei 8.429', 'lei 8429', 'improbidade'] },
  { id: 'lbi', sigla: 'Lei 13.146', nome: 'Estatuto da Pessoa com Deficiência', sub: 'Lei nº 13.146/2015', outros: ['lei 13.146', 'lei 13146', 'lbi'] },
  { id: 'estatuto', sigla: 'Lei 10.261', nome: 'Estatuto dos Servidores de SP', sub: 'Lei estadual nº 10.261/1968', outros: ['lei 10.261', 'lei 10261', 'estatuto'] },
  { id: 'lc1111', sigla: 'LC 1.111', nome: 'Plano de Cargos e Carreiras do TJSP', sub: 'Lei Complementar estadual nº 1.111/2010', outros: ['lc 1.111', 'lc 1111'] },
  { id: 'r850', sigla: 'Res. 850', nome: 'Teletrabalho no TJSP', sub: 'Resolução TJSP nº 850/2021', outros: ['resolucao 850', 'res 850', 'res. 850'] },
  { id: 'r963', sigla: 'Res. 963', nome: 'Sistema eproc no TJSP', sub: 'Resolução TJSP nº 963/2025', outros: ['resolucao 963', 'res 963', 'res. 963'] },
  { id: 'ritjsp', sigla: 'RITJSP', nome: 'Regimento Interno do TJSP', sub: 'Arquivo do tribunal de 27/06/2025', outros: ['regimento'] },
  { id: 'nscgj', sigla: 'NSCGJ', nome: 'Normas da Corregedoria', sub: 'Tomo I, capítulos II, III e XI', outros: ['normas da corregedoria', 'ns'] }
];
const LEIS = {};
const MAX_ACHADOS = 40;
const BUSCA = { q: '', lei: '', max: MAX_ACHADOS };
let leisPedido = null, buscaEspera = null;

/* ---------- carregar ---------- */
const leisProntas = () => LISTA_LEIS.every(l => LEIS[l.id]);
function carregaLeis() {
  if (!leisPedido) {
    leisPedido = Promise.all(LISTA_LEIS.map(l => new Promise((ok, erro) => {
      const s = document.createElement('script'); s.src = `leis/${l.id}.js`; s.onload = ok; s.onerror = () => erro(new Error(l.sigla));
      document.head.appendChild(s);
    }))).catch(e => { leisPedido = null; throw e; });
  }
  return leisPedido;
}
/* pede as leis e redesenha a tela, se ela ainda precisar delas */
function precisaDasLeis() {
  carregaLeis().then(() => { if (view.name === 'leis' || (view.name === 'topic' && view.tab === 'licao')) render(); })
    .catch(() => { const el = $('#leisCarregando'); if (el) el.textContent = 'Não consegui abrir os arquivos das leis. Feche e abra o programa de novo.'; });
}
const CARREGANDO = '<p class="mut" id="leisCarregando" role="status">Abrindo as leis…</p>';

/* ---------- utilidades ---------- */
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[ºª°]/g, '');
function numArt(n) {
  const [, d, r = ''] = n.match(/^(\d+)(.*)$/) || [null, n];
  return (d.length > 3 ? d.slice(0, -3) + '.' + d.slice(-3) : d.length === 1 ? d + 'º' : d) + r;
}
const metaLei = id => LISTA_LEIS.find(l => l.id === id);
const achaArtigo = (id, n) => LEIS[id] ? LEIS[id].itens.findIndex(x => x.d && x.n === n) : -1;
const rotuloArt = a => a.fim ? `Arts. ${numArt(a.n)} a ${numArt(a.fim)}` : `Art. ${numArt(a.n)}`;
const revogado = a => a.d.length && a.d.every(d => /^\(?(Artigo |Par[áa]grafo |Inciso |“?Caput”? )?\(?(revogad|vetad)/i.test(d[2].trim()) || !d[2].trim());
/* títulos acima de um artigo: Livro › Título › Capítulo… */
function caminho(itens, i) {
  const out = []; let nivel = 99;
  for (let k = i; k >= 0 && nivel > 1; k--) if (itens[k].h && itens[k].h < nivel) { out.unshift(k); nivel = itens[k].h; }
  return out;
}
function fimSecao(itens, i) { let k = i + 1; while (k < itens.length && !(itens[k].h && itens[k].h <= itens[i].h)) k++; return k; }
function faixa(itens, i) {
  const a = itens.slice(i + 1, fimSecao(itens, i)).filter(x => x.d); if (!a.length) return '';
  const u = a[a.length - 1], fim = u.fim || u.n;
  return a[0].n === fim ? `art. ${numArt(fim)}` : `arts. ${numArt(a[0].n)} a ${numArt(fim)}`;
}
const tituloSecao = s => s.t ? `${s.n}: ${s.t}` : s.n;

/* ---------- texto do artigo ---------- */
function grifa(txt, termos) {
  if (!termos || !termos.length) return esc(txt);
  // compara sem acento, letra a letra, para grifar o trecho original
  const letras = [...txt.normalize('NFC')], base = letras.map(c => semAcento(c) || ' ').map(c => c[0]).join('');
  const marca = new Array(letras.length).fill(false);
  termos.forEach(t => { let i = -1; while ((i = base.indexOf(t, i + 1)) >= 0) if (i === 0 || !/[a-z0-9]/.test(base[i - 1])) for (let k = i; k < i + t.length; k++) marca[k] = true; });
  let out = '', on = false;
  letras.forEach((c, i) => { if (marca[i] !== on) { out += on ? '</mark>' : '<mark>'; on = marca[i]; } out += esc(c); });
  return out + (on ? '</mark>' : '');
}
function rotuloDisp(d, a) {
  if (d[0] === 'c') return `<b>${rotuloArt(a)}${a.fim || /^\d$/.test(a.n) ? '' : '.'}</b> `;
  if (!d[1]) return '';
  return `<b>${esc(d[1])}${d[0] === 'i' || d[0] === 't' ? ' –' : d[1] === 'Parágrafo único' ? '.' : ''}</b> `;
}
/* so = lista opcional de trechos: 'caput' (inteiro), 'caput-só' (só a frase inicial), 'XI' (inciso do caput) ou '§ 1º' (com tudo que vem dentro) */
function corpoArtigo(a, termos, so) {
  const niveis = { c: 0, p: 0, t: 1, i: 1, a: 2, m: 3, b: 1 };
  const incisos = so ? so.filter(s => /^[IVXLC]+(-[A-Z])?$/.test(s)) : [], frase = so && (incisos.length || so.includes('caput-só'));
  let pega = !so, cortou = false, noCaput = false;
  const linhas = a.d.map(d => {
    if (so) {
      if (d[0] === 'c') { noCaput = true; pega = so.includes('caput'); }
      else if (d[0] === 'p') { noCaput = false; pega = so.includes(d[1]); } // incisos e alíneas acompanham o parágrafo
      else if (d[0] === 'i' && noCaput && !so.includes('caput')) pega = incisos.includes(d[1]);
      if (!pega && !(d[0] === 'c' && frase)) { cortou = true; return d[0] === 'c' ? `<p class="disp">${rotuloDisp(d, a)}[…]</p>` : ''; }
    }
    const x = d[3] || {};
    return `${x.t ? `<p class="rubrica">${esc(x.t)}</p>` : ''}<p class="disp n${niveis[d[0]] || 0} ${x.x ? 'inconst' : ''}">${rotuloDisp(d, a)}${grifa(d[2], termos)}${x.r ? ` <small>(${esc(x.r.replace(/^\(|\)$/g, ''))})</small>` : ''}</p>${x.s ? `<div class="notastf"><b>STF${x.x ? ' · declarado inconstitucional' : ''}:</b> ${esc(x.s)}</div>` : ''}`;
  }).join('');
  return `${a.t ? `<p class="rubrica">${esc(a.t)}</p>` : ''}${linhas}${cortou ? '<p class="mut">[trecho selecionado do artigo]</p>' : ''}`;
}
const AVISO_CF = 'As Emendas 141, 142 e 143 são posteriores ao edital do concurso (14/10/2026): na prova de Direito vale o texto anterior a elas.';
const dataLei = l => `Texto com alterações até ${br(l.ate)} · conferido em ${br(l.conf)}${l === LEIS.cf ? '. ' + AVISO_CF : ''}`;

/* ---------- busca ---------- */
/* "cpc 335" e "art. 335 do CPC" vão ao artigo; o resto procura as palavras dentro de cada artigo */
function entendeBusca(q) {
  let t = ' ' + semAcento(q).replace(/[“”]/g, '"') + ' ', lei = '';
  const frases = []; t = t.replace(/"([^"]+)"/g, (m, f) => { frases.push(f.trim()); return ' '; });
  for (const l of LISTA_LEIS.slice().sort((a, b) => b.id.length - a.id.length)) {
    const re = new RegExp(`[\\s,]${l.id}(?=[\\s,.])`); if (re.test(t)) { lei = l.id; t = t.replace(re, ' '); break; }
  }
  if (!lei) for (const [nome, id] of LISTA_LEIS.flatMap(l => l.outros.map(o => [o, l.id])).sort((a, b) => b[0].length - a[0].length)) {
    // o nome por extenso só indica a lei quando o resto é um número de artigo (“código civil art. 186”)
    if (t.includes(nome) && /^\s*(do |da )?(art\w*\.?)?\s*\d[\d.]*(\s?-?\s?[a-z])?\s*(do |da |,)?\s*$/.test(t.replace(nome, ' '))) { lei = id; t = t.replace(nome, ' '); break; }
  }
  const palavras = t.replace(/[^a-z0-9§.\-\s]/g, ' ').split(/\s+/).map(p => p.replace(/^[.\-]+|[.\-]+$/g, '')).filter(Boolean);
  const semLigacao = palavras.filter(p => !/^(art|arts|artigo|artigos|do|da|de|o|a|n|no|lei)$/.test(p));
  if (!frases.length && semLigacao.length === 1 && /^\d[\d.]*(-?[a-z](-?[a-z])?)?$/.test(semLigacao[0])) {
    const m = semLigacao[0].replace(/\./g, '').match(/^(\d+)-?(.*)$/);
    return { lei, art: String(+m[1]) + (m[2] ? '-' + m[2].toUpperCase() : '') };
  }
  return { lei, termos: [...frases, ...palavras.filter(p => p.length > 1 && !/^(do|da|de|dos|das|os|as|em|no|na|ao|e|o|a|um|uma|para|por|com)$/.test(p))] };
}
const contem = (txt, t) => { let i = -1; while ((i = txt.indexOf(t, i + 1)) >= 0) if (i === 0 || !/[a-z0-9]/.test(txt[i - 1])) return true; return false; };
function procura(q, filtro) {
  const b = entendeBusca(q), lei = b.lei || filtro, ids = LISTA_LEIS.map(l => l.id).filter(id => !lei || id === lei), out = [];
  if (b.art) {
    ids.forEach(id => { const i = LEIS[id].itens.findIndex(x => x.d && (x.n === b.art || (x.fim && !b.art.includes('-') && parseInt(x.n) <= parseInt(b.art) && parseInt(b.art) <= parseInt(x.fim)))); if (i >= 0) out.push({ id, i, p: 0 }); });
    return { ...b, termos: [], achados: out };
  }
  if (!b.termos.length) return { ...b, achados: [] };
  ids.forEach(id => {
    LEIS[id].itens.forEach((a, i) => {
      if (!a.d) return;
      if (!a.norm) a.norm = a.d.map(d => semAcento(`${d[3] && d[3].t || ''} ${d[2]}`));
      const tit = semAcento(a.t || ''), tudo = tit + ' ' + a.norm.join(' ');
      if (!b.termos.every(t => contem(tudo, t))) return;
      const juntos = a.norm.some(n => b.termos.every(t => contem(n, t)));
      out.push({ id, i, p: (b.termos.some(t => contem(tit, t)) ? 4 : 0) + (juntos ? 2 : 0) + (b.termos.every(t => contem(a.norm[0] || '', t)) ? 1 : 0) });
    });
  });
  // artigo dentro do capítulo que trata do assunto vem primeiro
  out.forEach(r => { const it = LEIS[r.id].itens, c = caminho(it, r.i).slice(-2).map(k => semAcento(it[k].t || '')).join(' '); if (b.termos.some(t => contem(c, t))) r.p += 3; });
  return { ...b, achados: out.sort((x, y) => y.p - x.p) };
}
function trecho(a, termos) {
  const d = a.d.find((d, k) => a.norm && termos.length && termos.every(t => contem(a.norm[k], t))) || a.d.find((d, k) => a.norm && termos.some(t => contem(a.norm[k], t))) || a.d[0];
  let txt = d[2];
  if (txt.length > 260) {
    const pos = termos.length ? Math.max(0, semAcento(txt).indexOf(termos[0]) - 90) : 0;
    txt = (pos ? '…' : '') + txt.slice(pos, pos + 260).trim() + '…';
  }
  return `${d[0] === 'c' || !d[1] ? '' : esc(d[1]) + ' '}${grifa(txt, termos)}`;
}
function htmlResultados() {
  if (!BUSCA.q.trim()) return '';
  if (!leisProntas()) return CARREGANDO;
  const r = procura(BUSCA.q, BUSCA.lei), n = r.achados.length;
  if (!n) return `<div class="card empty"><h3>Nada encontrado</h3><p>${r.art ? `Não há art. ${esc(numArt(r.art))} ${r.lei || BUSCA.lei ? 'nesta lei' : 'nas leis da biblioteca'}.` : 'Tente menos palavras, ou só o começo delas (por exemplo, “contest” encontra contestação e contestar).'}</p></div>`;
  return `<p class="sub" role="status">${n} ${n > 1 ? 'artigos encontrados' : 'artigo encontrado'}</p>` + r.achados.slice(0, BUSCA.max).map(({ id, i }) => {
    const a = LEIS[id].itens[i], cam = caminho(LEIS[id].itens, i).slice(-1)[0];
    return `<button class="achado" data-lei="${id}" data-i="${i}"><span><b>${metaLei(id).sigla}, ${rotuloArt(a).replace(/^A/, 'a')}</b> <span class="mut">${cam !== undefined ? esc(LEIS[id].itens[cam].t || LEIS[id].itens[cam].n) : ''}</span></span><span>${a.t ? `<i>${grifa(a.t, r.termos)}.</i> ` : ''}${trecho(a, r.termos)}</span></button>`;
  }).join('') + (n > BUSCA.max ? `<button class="btn sec" data-act="maisAchados">Mostrar mais ${Math.min(MAX_ACHADOS, n - BUSCA.max)}</button>` : '');
}

/* ---------- telas ---------- */
function abreLei(id, extra) {
  const antes = view, y = window.scrollY;
  go('leis', id); if (view === antes) return; // a pessoa preferiu ficar (gravação ou simulado em andamento)
  antes.y = y; Object.assign(view, extra, { de: antes }); render(); window.scrollTo(0, 0);
}
function voltaLei() {
  const a = view.de; if (!a) { go('leis'); return; }
  view = a; render(); window.scrollTo(0, a.y || 0);
}
function nomeDaVolta() {
  const d = view.de; if (!d) return 'Biblioteca';
  if (d.name === 'topic') return `Voltar à aula: ${TOPICS[d.id].titulo}`;
  if (!d.id) return BUSCA.q.trim() ? 'Voltar aos resultados' : 'Biblioteca';
  return d.i === undefined ? `Voltar ao índice · ${metaLei(d.id).sigla}` : 'Voltar';
}
function telaLeis() {
  if (!leisProntas()) { precisaDasLeis(); return `<h1>Biblioteca de leis</h1>${CARREGANDO}`; }
  if (view.id) return view.i === undefined ? telaIndiceLei(LEIS[view.id]) : telaTextoLei(LEIS[view.id]);
  const chips = [{ id: '', sigla: 'Todas' }, ...LISTA_LEIS].map(l => `<button class="jt ${BUSCA.lei === l.id ? 'on' : ''}" data-act="filtraLei" data-i="${l.id}" aria-pressed="${BUSCA.lei === l.id}">${l.sigla}</button>`).join('');
  return `<h1>Biblioteca de leis</h1><p class="sub">Texto das leis guardado no programa. Funciona sem internet.</p>
    <div class="card"><label class="busca"><span>Procure por artigo ou por palavra</span>
      <input type="search" id="buscaLei" value="${esc(BUSCA.q)}" placeholder="cpc 335 · art. 5 da CF · prazo em dobro" autocomplete="off" spellcheck="false"></label>
      <div class="jts" style="margin:10px 0 0">${chips}</div></div>
    <div id="achados" style="margin-top:14px">${htmlResultados()}</div>
    <div id="listaLeis" ${BUSCA.q.trim() ? 'hidden' : ''}><div class="grid g3">${LISTA_LEIS.map(l => `<button class="card pronto" data-lei="${l.id}"><span class="mut">${esc(l.sub)}</span><b>${esc(l.sigla)} · ${esc(l.nome)}</b><span class="mut" style="margin-top:8px">Alterações até ${br(LEIS[l.id].ate)}</span></button>`).join('')}</div>
      <p class="dica">Antes de usar um artigo em um processo, confira o texto no site oficial: a lei pode ter mudado depois da data indicada. Ainda não estão aqui o ADCT (disposições transitórias da Constituição) e as leis que não aparecem na lista.</p></div>`;
}
function telaIndiceLei(l) {
  const it = l.itens;
  const ramo = (ini, fim) => {
    let h = '';
    for (let i = ini; i < fim;) {
      if (!it[i].h) { i++; continue; }
      const f = fimSecao(it, i), filhos = it.slice(i + 1, f).some(x => x.h), fx = faixa(it, i);
      const rot = `<span class="grow">${esc(tituloSecao(it[i]))}</span><span class="mut">${fx}</span>`;
      h += filhos
        ? `<details class="sum"><summary>${rot}</summary><div>${fx ? `<button class="topic av" data-lei="${l.id}" data-i="${i}"><span class="nm">Ler tudo desta parte</span></button>` : ''}${ramo(i + 1, f)}</div></details>`
        : `<button class="topic av" data-lei="${l.id}" data-i="${i}">${rot}</button>`;
      i = f;
    }
    return h;
  };
  return `<button class="back" data-act="voltaLei">← ${esc(nomeDaVolta())}</button><h1>${esc(l.nome)}</h1><p class="sub">${esc(l.numero)} · ${dataLei(l)}</p>
    <div class="card">${ramo(0, it.length)}</div>${fonteLei(l)}`;
}
const fonteLei = l => `<footer class="fonte">Fonte: ${esc(l.fonte)}. ${l.planalto !== l.url ? `<button class="lk" data-link="${esc(l.planalto)}">Conferir no site do Planalto</button> · ` : ''}<button class="lk" data-link="${esc(l.url)}">Abrir a fonte usada</button></footer>`;
function telaTextoLei(l) {
  const it = l.itens, i = view.i, a = it[i], secao = !!a.h;
  const trilha = caminho(it, i).filter(k => k !== i).map(k => `<button class="lk" data-lei="${l.id}" data-i="${k}">${esc(it[k].t || it[k].n)}</button>`).join(' › ');
  const topo = `<button class="back" data-act="voltaLei">← ${esc(nomeDaVolta())}</button><p class="trilhalei"><button class="lk" data-lei="${l.id}">${l.sigla}</button>${trilha ? ' › ' + trilha : ''}</p>`;
  if (secao) {
    const f = fimSecao(it, i), max = view.max || 60; let n = 0, corte = f;
    for (let k = i + 1; k < f; k++) if (it[k].d && ++n > max) { corte = k; break; }
    const corpo = it.slice(i + 1, corte).map((x, k) => x.h ? `<h3 class="sech">${esc(tituloSecao(x))}</h3>` : `<div class="artigo">${corpoArtigo(x)}<button class="lk artlk" data-lei="${l.id}" data-i="${i + 1 + k}">Abrir só este artigo</button></div>`).join('');
    return `${topo}<h1>${esc(tituloSecao(a))}</h1><p class="sub">${faixa(it, i)} · ${dataLei(l)}</p><div class="card textolei">${corpo}</div>
      ${corte < f ? '<button class="btn sec" style="margin-top:14px" data-act="maisArtigos">Mostrar os próximos artigos</button>' : ''}${fonteLei(l)}`;
  }
  const viz = p => { let k = i + p; while (it[k] && !it[k].d) k += p; return it[k] ? k : -1; }, ant = viz(-1), pro = viz(1);
  const termos = view.de && view.de.name === 'leis' && !view.de.id && BUSCA.q.trim() ? entendeBusca(BUSCA.q).termos || [] : [];
  const aulas = Object.keys(TOPICS).flatMap(id => TOPICS[id].passos.map((p, k) => [id, k, p])).filter(([, , p]) => (p.lei || []).some(([x, n]) => x === l.id && n === a.n));
  return `${topo}<h1>${l.sigla}, ${rotuloArt(a).replace(/^A/, 'a')}</h1><p class="sub">${dataLei(l)}</p>
    <div class="card textolei">${revogado(a) ? '<span class="tag no">revogado</span>' : ''}${corpoArtigo(a, termos)}</div>
    ${aulas.length ? `<div class="card" style="margin-top:14px"><h3>Este artigo aparece na aula</h3>${aulas.map(([id, k, p]) => `<button class="topic av" data-go="topic" data-id="${id}" data-tab="licao" data-passo="${k}"><span class="nm">${esc(TOPICS[id].titulo)}: ${esc(p.titulo)}</span></button>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:14px">${ant >= 0 ? `<button class="btn gh" data-act="vizinho" data-i="${ant}">← ${rotuloArt(it[ant])}</button>` : ''}${pro >= 0 ? `<button class="btn gh" data-act="vizinho" data-i="${pro}">${rotuloArt(it[pro])} →</button>` : ''}
      <span style="flex:1"></span><button class="btn sec" data-act="copiaArtigo">Copiar com a citação</button></div>${fonteLei(l)}`;
}
function textoArtigo(l, a) {
  const rot = d => d[0] === 'c' ? rotuloArt(a) + (a.fim || /^\d$/.test(a.n) ? ' ' : '. ') : d[1] ? d[1] + (d[0] === 'i' ? ' – ' : d[1] === 'Parágrafo único' ? '. ' : ' ') : '';
  return a.d.map(d => rot(d) + d[2] + (d[3] && d[3].x ? ' [declarado inconstitucional pelo STF]' : '')).join('\n') + `\n\n(${l.nome}, ${l.numero}. Texto com alterações até ${br(l.ate)}.)`;
}

/* ---------- eventos ---------- */
function atualizaBusca() {
  const el = $('#achados'); if (!el) return;
  el.innerHTML = htmlResultados(); $('#listaLeis').hidden = !!BUSCA.q.trim();
}
document.addEventListener('input', e => {
  if (e.target.id !== 'buscaLei') return;
  BUSCA.q = e.target.value; BUSCA.max = MAX_ACHADOS;
  clearTimeout(buscaEspera); buscaEspera = setTimeout(atualizaBusca, 160);
});
document.addEventListener('keydown', e => {
  if (e.target.id !== 'buscaLei' || e.key !== 'Enter' || !leisProntas()) return;
  clearTimeout(buscaEspera); atualizaBusca();
  const r = procura(BUSCA.q, BUSCA.lei); if (r.achados.length === 1) abreLei(r.achados[0].id, { i: r.achados[0].i });
});
function acaoLei(a, el) {
  if (a === 'voltaLei') voltaLei();
  else if (a === 'filtraLei') { BUSCA.lei = el.dataset.i; BUSCA.max = MAX_ACHADOS; render(); const b = $('#buscaLei'); if (b) b.focus(); }
  else if (a === 'maisAchados') { BUSCA.max += MAX_ACHADOS; atualizaBusca(); }
  else if (a === 'maisArtigos') { view.max = (view.max || 60) + 60; render(); }
  else if (a === 'vizinho') { view.i = +el.dataset.i; render(); window.scrollTo(0, 0); }
  else if (a === 'copiaArtigo') copiar(textoArtigo(LEIS[view.id], LEIS[view.id].itens[view.i]), 'Artigo copiado com a citação da lei.');
  else return false;
  return true;
}
/* clique em um artigo: data-lei + data-i (posição) ou data-art (número) */
function cliqueLei(el) {
  if (el.dataset.link) { window.open(el.dataset.link); return; }
  const id = el.dataset.lei;
  if (el.dataset.art !== undefined) { carregaLeis().then(() => { const i = achaArtigo(id, el.dataset.art); if (i >= 0) abreLei(id, { i }); }); return; }
  abreLei(id, el.dataset.i !== undefined ? { i: +el.dataset.i } : {});
}
