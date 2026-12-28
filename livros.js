/* ===== Meus livros: leitor de PDF e EPUB com voz =====
   Módulo separado do concurso, pensado para um dia virar um programa próprio. Depende só de:
   window.livros (livros-main.js), da voz (fala.js: FALA, falaCfg, falaDesde) e de go/render/esc/$ (app.js).
   Não mexe no progresso dos estudos; o ponto de leitura fica em <dados do programa>/livros/estado.json. */
const LV = { capas: new Map(), lista: null, id: null, livro: null, cap: 0, par: 0, somas: [], aviso: '', ocupado: '', salva: null, rolar: false, quieto: 0 };
const LETRAS_POR_SEG = 12.3; // ritmo medido da voz em velocidade 1
const LV_ERRO = {
  senha: 'está protegido por senha. Abra no leitor de PDF, salve uma cópia sem senha e tente com ela.',
  drm: 'tem proteção contra cópia (DRM), e o programa não abre livros protegidos.',
  espaco: 'não pôde ser copiado para a estante. Confira se há espaço livre no iPhone.', ocupado: 'não foi baixado: espere o outro livro terminar.',
  internet: 'não foi baixado: não consegui falar com o site do livro. Confira a internet e tente de novo.', semarquivo: 'não pôde ser baixado do site neste momento. Tente de novo mais tarde.',
  pdf: 'é um PDF. A versão para iPhone só abre livros em EPUB.',
  vazio: 'não tem texto para ler.', grande: 'é grande demais (mais de 400 MB).', demorou: 'demorou demais para abrir.',
  python: 'não pôde ser aberto: falta a pasta "kokoro", que fica ao lado da pasta do programa.', formato: 'não pôde ser aberto. Confira se é um PDF ou EPUB e se o arquivo não está danificado.'
};
const lvTempo = letras => { const m = Math.round(letras / LETRAS_POR_SEG / (falaCfg().vel || 1) / 60); return m < 1 ? 'menos de 1 min' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}`; };
const lvFonte = () => S.cfg.livroFonte || 19;

/* ---------- telas ---------- */
function telaLivros() {
  if (view.id) { if (LV.id === view.id && LV.livro) return telaLivro(); lvCarrega(view.id); return '<p class="mut" role="status">Abrindo o livro…</p>'; }
  if (!LV.lista) { window.livros.lista().then(l => { LV.lista = l; if (view.name === 'livros' && !view.id) render(); }); return '<h1>Meus livros</h1><p class="mut" role="status">Abrindo a biblioteca…</p>'; }
  const l = LV.lista.slice().sort((a, b) => b.quando - a.quando);
  const abas = `<div class="tabs"><button class="tab ${LV.aba === 'busca' ? '' : 'on'}" data-lv="aba" data-k="estante">Minha estante</button><button class="tab ${LV.aba === 'busca' ? 'on' : ''}" data-lv="aba" data-k="busca">Buscar livros</button></div>`;
  if (LV.aba === 'busca') return `<h1>Meus livros</h1>${abas}${lvTelaBusca()}`;
  return `<h1>Meus livros</h1><p class="sub">Abra um livro em EPUB, e a voz lê para você. O programa guarda onde você parou.</p>${abas}
    <div class="card lv-solta" id="lvSolta"><label class="btn ${LV.ocupado ? 'gh' : ''}">＋ Adicionar livro<input type="file" id="lvArquivo" accept=".epub,application/epub+zip" multiple ${LV.ocupado ? 'disabled' : ''}></label>
      <span class="mut">no formato EPUB, guardado no app Arquivos</span>
      ${LV.ocupado ? `<p role="status">⏳ Preparando <b>${esc(LV.ocupado)}</b>… Livro muito grande pode levar meio minuto.</p>` : ''}${LV.aviso ? `<div class="aviso ${LV.avisoOk ? 'ok' : 'wa'}" role="status">${LV.aviso}</div>` : ''}</div>
    ${l.length ? `<div class="lv-estante">${l.map(x => `<div class="card lv-item"><button class="lv-abre" data-lv="abre" data-id="${x.id}">${lvCapa(x.titulo, x.autor, lvCapaSrc(x), x.id)}
        <span class="lv-dados"><b>${esc(x.titulo)}</b>${x.autor ? `<span class="mut">${esc(x.autor)}</span>` : ''}
        <span class="bar" role="progressbar" aria-label="Quanto você já leu" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(x.lido * 100)}"><i style="width:${Math.round(x.lido * 100)}%"></i></span>
        <span class="mut">${x.imagem ? `${x.lido >= .995 ? 'Lido ✔' : x.lido > 0 ? `Página ${x.par + 1} de ${x.paginas}` : `Novo · ${x.paginas} página${x.paginas > 1 ? 's' : ''}`} · em fotos, sem voz` : x.lido >= .995 ? 'Lido ✔' : x.lido > 0 ? `${Math.max(1, Math.round(x.lido * 100))}% lido · faltam ${lvTempo(x.letras * (1 - x.lido))}` : `Novo · ${lvTempo(x.letras)} de leitura em voz alta`}</span></span></button>
        <div class="row"><button class="btn gh sm" data-lv="nome" data-id="${x.id}">Mudar o nome</button><button class="btn gh sm" data-lv="tira" data-id="${x.id}">Tirar da lista</button></div></div>`).join('')}</div>`
    : '<div class="card empty"><h3>Sua estante está vazia</h3><p>Adicione um livro do seu iPhone no botão acima ou escolha um clássico grátis em <b>Buscar livros</b>.</p></div>'}`;
}
function telaLivro() {
  if (LV.livro.imagem) return lvTelaFotos();
  const c = LV.livro.caps[LV.cap], n = LV.livro.caps.length, item = lvItem();
  let pg = 0;
  const texto = c.p.map(([t, tipo, p], i) => {
    const marca = p && p !== pg ? `<span class="lv-pag" aria-hidden="true">pág. ${p}</span>` : ''; pg = p || pg;
    return marca + (tipo === 'h' ? `<h3 data-p="${i}">${esc(t)}</h3>` : `<p data-p="${i}" ${tipo === 'n' ? 'class="lv-nota"' : ''}>${esc(t)}</p>`);
  }).join('');
  const nav = `<div class="row lv-nav"><button class="btn gh" data-lv="cap" data-i="${LV.cap - 1}" ${LV.cap ? '' : 'disabled'}>← Anterior</button><span class="mut">${LV.cap + 1} de ${n}</span><button class="btn ${LV.cap < n - 1 ? '' : 'gh'}" data-lv="cap" data-i="${LV.cap + 1}" ${LV.cap < n - 1 ? '' : 'disabled'}>Próximo →</button></div>`;
  return `<button class="back" data-go="livros">← Meus livros</button><h1>${esc(item ? item.titulo : LV.livro.titulo)}</h1>
    <p class="sub">${item && item.autor ? esc(item.autor) + ' · ' : ''}<span id="lvResta">${lvResta()}</span></p>
    <div class="lv-topo"><label>Capítulo <select id="lvCap">${LV.livro.caps.map((x, i) => `<option value="${i}" ${i === LV.cap ? 'selected' : ''}>${esc(x.t.slice(0, 80))}</option>`).join('')}</select></label>
      <span class="lv-letra">Letra <button class="btn gh sm" data-lv="menos" aria-label="Diminuir a letra">A−</button><button class="btn gh sm" data-lv="mais" aria-label="Aumentar a letra">A+</button></span></div>${trPainel()}
    <div class="card lv-texto" style="font-size:${lvFonte()}px">${texto}</div>${nav}`;
}
const lvItem = () => (LV.lista || []).find(x => x.id === LV.id);
/* fração lida: letras dos capítulos anteriores mais as do capítulo até o parágrafo atual */
function lvLido() {
  if (LV.livro.imagem) return LV.par ? (LV.par + 1) / LV.livro.paginas : LV.livro.paginas > 1 ? 0 : 1;
  const tot = LV.somas[LV.somas.length - 1] || 1, c = LV.livro.caps[LV.cap].p; let a = LV.somas[LV.cap];
  for (let i = 0; i < LV.par; i++) if (c[i][1] !== 'n') a += c[i][0].length;
  const resta = c.slice(LV.par + 1).some(x => x[1] !== 'n') || LV.somas[LV.cap + 1] < tot;
  return resta ? a / tot : 1;
}
const lvResta = () => { const f = lvLido(); if (LV.livro.imagem) return `Página ${LV.par + 1} de ${LV.livro.paginas}`; return f >= 1 ? 'Fim do livro' : `${Math.round(f * 100)}% lido · faltam ${lvTempo(LV.somas[LV.somas.length - 1] * (1 - f))}`; };

/* ---------- abrir e guardar o ponto ---------- */
async function lvCarrega(id) {
  if (LV.pedindo === id) return; LV.pedindo = id;
  const [l, lista] = await Promise.all([window.livros.abre(id), window.livros.lista()]); LV.pedindo = null; LV.lista = lista;
  if (view.name !== 'livros' || view.id !== id) return;
  const x = lista.find(y => y.id === id);
  if (!l || !x) { LV.aviso = 'Não encontrei esse livro. Adicione de novo.'; LV.avisoOk = false; view.id = null; render(); return; }
  if (l.imagem) { LV.id = id; LV.livro = l; LV.cap = 0; LV.par = Math.min(x.par, l.paginas - 1); LV.rolar = LV.par > 0; render(); return; }
  LV.antigo = !!x.gut && lvEhAntigo(l.caps.slice(0, 12).map(c => c.p.filter(p => p[1] !== 'n').map(p => p[0]).join(' ')).join(' ').slice(0, 60000));
  LV.id = id; LV.livro = l; LV.cap = Math.min(x.cap, l.caps.length - 1); LV.par = Math.min(x.par, l.caps[LV.cap].p.length - 1); LV.rolar = LV.par > 0;
  LV.somas = [0]; for (const c of l.caps) LV.somas.push(LV.somas[LV.somas.length - 1] + c.p.reduce((n, p) => n + (p[1] === 'n' ? 0 : p[0].length), 0));
  render();
}
function lvGuarda(ja) {
  if (!LV.livro) return;
  const d = { cap: LV.cap, par: LV.par, lido: lvLido() }, id = LV.id, x = lvItem(); if (x) Object.assign(x, d, { quando: Date.now() });
  clearTimeout(LV.salva); if (ja) window.livros.guarda(id, d); else LV.salva = setTimeout(() => window.livros.guarda(id, d), 1200);
  const r = $('#lvResta'); if (r) r.textContent = lvResta();
}
function lvVaiCap(i) {
  if (!LV.livro || i < 0 || i >= LV.livro.caps.length) return false;
  LV.cap = i; LV.par = 0; LV.quieto = Date.now(); lvGuarda(true); render(); window.scrollTo(0, 0); return true;
}
function livroAposRender() {
  if (view.name === 'livros' && !view.id && LV.lista) lvPoeCapas();
  if (view.name !== 'livros' || !view.id || !LV.livro) { if (LV.livro && LV.id) { lvGuarda(true); LV.livro = null; LV.id = null; } return; }
  if (LV.livro.imagem) { lvFotosAposRender(); return; }
  if (LV.rolar) { LV.rolar = false; LV.quieto = Date.now(); requestAnimationFrame(() => { const p = $(`[data-p="${LV.par}"]`); if (p) p.scrollIntoView({ block: 'center' }); }); }
}

/* ---------- ligação com a voz (chamado por fala.js) ---------- */
const livroChave = () => view.id && LV.livro && !LV.livro.imagem ? `livros|${LV.id}|${LV.cap}` : '';
const livroDaqui = bl => { const i = bl.findIndex(b => +b.el.dataset.p >= LV.par); return i > 0 ? bl.slice(i) : bl; };
function livroMarca(el) { if (el.dataset.p === undefined) return; LV.par = +el.dataset.p; LV.quieto = Date.now(); lvGuarda(); }
const livroFala = t => LV.antigo ? lvAntigo(t) : t;
const livroSegue = () => { const c = LV.livro && LV.livro.caps[LV.cap + 1]; return !!c && c.p.some(x => x[1] !== 'n') && lvVaiCap(LV.cap + 1); }; // acabou o capítulo: continua no seguinte

/* ---------- botões ---------- */
async function lvAdiciona(arquivos) {
  if (LV.ocupado) return; const fs = [...arquivos]; if (!fs.length) return;
  const novos = [], ruins = [], fotos = []; let ja = 0;
  for (const f of fs) {
    LV.ocupado = f.name; LV.aviso = ''; if (view.name === 'livros' && !view.id) render();
    const r = await window.livros.adiciona(f).catch(() => ({ erro: 'formato' }));
    if (r.erro) ruins.push(`<b>${esc(f.name)}</b> ${LV_ERRO[r.erro] || LV_ERRO.formato}`); else if (r.jaTinha) ja++; else { novos.push(r.id); if (r.imagem) fotos.push(`<b>${esc(f.name)}</b> é feito de fotos das páginas: dá para ler na tela, mas a voz não consegue ler.`); }
  }
  LV.ocupado = ''; LV.lista = await window.livros.lista(); LV.avisoOk = !ruins.length;
  LV.aviso = [novos.length ? (novos.length > 1 ? `${novos.length} livros adicionados.` : 'Livro adicionado. Toque nele para começar.') : '', ja ? 'Esse livro já estava na sua estante.' : '', ...fotos, ...ruins].filter(Boolean).join('<br>');
  if (view.name === 'livros' && !view.id) render();
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-lv]'); if (!b) return; const a = b.dataset.lv, id = b.dataset.id;
  if (a === 'aba') { LV.aba = b.dataset.k; LV.aviso = ''; render(); const q = $('#lvBusca'); if (q) q.focus(); }
  else if (a === 'baixa') ipBaixaLivro(+b.dataset.n);
  else if (a === 'gen') { LV.gen = b.dataset.k; render(); }
  else if (a === 'tam') { LV.tam = b.dataset.k; render(); }
  else if (a === 'limpa') { LV.gen = LV.tam = LV.q = ''; render(); }
  else if (a === 'pag') lvVaiPag(+b.dataset.i + LV.par);
  else if (a === 'abre') { LV.aviso = ''; go('livros', id); }
  else if (a === 'cap') lvVaiCap(+b.dataset.i);
  else if ((a === 'mais' || a === 'menos') && LV.livro && LV.livro.imagem) { S.cfg.livroZoom = Math.max(50, Math.min(200, lvZoom() + (a === 'mais' ? 10 : -10))); salvar(); LV.rolar = true; render(); }
  else if (a === 'mais' || a === 'menos') { S.cfg.livroFonte = Math.max(14, Math.min(34, lvFonte() + (a === 'mais' ? 2 : -2))); salvar(); const t = $('.lv-texto'); if (t) t.style.fontSize = lvFonte() + 'px'; }
  else if (a === 'tira') {
    const x = LV.lista.find(y => y.id === id); if (!confirm(`Tirar "${x.titulo}" da estante? O ponto em que você parou será perdido. O arquivo original continua no seu iPhone.`)) return;
    await window.livros.tira(id); LV.capas.delete(id); LV.lista = await window.livros.lista(); LV.aviso = ''; render();
  } else if (a === 'nome') { const d = b.closest('.lv-item'), x = LV.lista.find(y => y.id === id); d.innerHTML = `<label class="lv-nome">Nome do livro <input type="text" maxlength="200" value="${esc(x.titulo)}" data-id="${id}"></label><div class="row"><button class="btn sm" data-lv="salvaNome" data-id="${id}">Salvar</button></div>`; $('input', d).select(); }
  else if (a === 'salvaNome') { const v = $('input', b.closest('.lv-item')).value; const x = LV.lista.find(y => y.id === id); if (v.trim()) { await window.livros.guarda(id, { titulo: v }); x.titulo = v.trim(); } render(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.lv-nome input')) $('[data-lv=salvaNome]', e.target.closest('.lv-item')).click(); });
document.addEventListener('change', e => { if (e.target.id === 'lvArquivo') lvAdiciona(e.target.files); else if (e.target.id === 'lvCap') lvVaiCap(+e.target.value); else if (e.target.id === 'lvPag') lvVaiPag(e.target.value - 1); });
document.addEventListener('input', e => { if (e.target.id === 'lvBusca') { LV.q = e.target.value; lvPoeResultado(); } else if (e.target.id === 'lvOrdem') { LV.ordem = e.target.checked; lvPoeResultado(); } });
/* arrastar: solto fora do quadro, o arquivo não pode trocar a tela do programa */
for (const ev of ['dragover', 'drop']) document.addEventListener(ev, e => { if (![...(e.dataTransfer ? e.dataTransfer.types : [])].includes('Files')) return; e.preventDefault(); if (ev === 'drop' && view.name === 'livros' && !view.id) lvAdiciona(e.dataTransfer.files); });
/* lendo com os olhos: o ponto acompanha a rolagem, se a voz não estiver falando */
let lvRola = null;
document.addEventListener('scroll', () => {
  if (view.name === 'livros' && view.id && LV.livro && LV.livro.imagem) { lvRolaFotos(); return; }
  if (view.name !== 'livros' || !view.id || !LV.livro || Date.now() - LV.quieto < 800 || ['lendo', 'preparando'].includes(FALA.estado)) return;
  clearTimeout(lvRola); lvRola = setTimeout(() => {
    if (!LV.livro || view.name !== 'livros') return; const ps = [...document.querySelectorAll('[data-p]')], fim = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const p = fim ? ps[ps.length - 1] : ps.find(x => x.getBoundingClientRect().bottom > 80); if (p && +p.dataset.p !== LV.par) { LV.par = +p.dataset.p; lvGuarda(); }
  }, 250);
}, { passive: true });
window.addEventListener('beforeunload', () => { if (LV.livro) lvGuarda(true); });

/* ---------- capas: a do livro, a de época (pasta capas/) ou uma desenhada pelo programa ---------- */
const LV_COR = ['#1f4e5f', '#7a2e3a', '#2f5d3a', '#5b3a73', '#8a5a1c', '#24406e', '#6b3f2a', '#3c4a4f'];
function lvCapa(titulo, autor, src, id) {
  let h = 0; for (const c of titulo) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `<span class="lv-cp" style="background-color:${LV_COR[h % LV_COR.length]}" aria-hidden="true" ${id && !src ? `data-capa="${id}"` : ''}>${src ? `<img src="${src}" alt="">` : `<span class="lv-cp-t"${(m => m > 9 ? ` style="font-size:${m > 11 ? 8.8 : m > 10 ? 9.6 : 10.8}px"` : '')(Math.max(...titulo.split(/\s+/).map(w => w.length)))}>${esc(titulo.length > 60 ? titulo.slice(0, 58) + '…' : titulo)}</span><span class="lv-cp-a">${esc((autor || '').slice(0, 40))}</span>`}</span>`;
}
const lvCapaSrc = x => LV.capas.get(x.id) || (LIVROS_GUT.some(l => l[0] === x.gut && l[6]) ? `capas/${x.gut}.jpg` : '');
function lvPoeCapas() {
  document.querySelectorAll('[data-capa]').forEach(async el => {
    const id = el.dataset.capa, x = LV.lista.find(y => y.id === id); if (!x || !x.temCapa) return;
    const b = await window.livros.capa(id); if (!b) return;
    if (!LV.capas.has(id)) LV.capas.set(id, URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })));
    if (el.isConnected) { el.innerHTML = `<img src="${LV.capas.get(id)}" alt="">`; el.removeAttribute('data-capa'); }
  });
}

/* ---------- buscar livros: Projeto Gutenberg, português do Brasil, em domínio público (livros-catalogo.js) ---------- */
/* compara sem acento e sem a grafia antiga: "o guarany" encontra "O Guarani" */
const lvNorma = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ph/g, 'f').replace(/y/g, 'i').replace(/z/g, 's').replace(/k/g, 'c').replace(/mpt/g, 'nt').replace(/ct/g, 't').replace(/mn/g, 'n').replace(/sc(?=[ei])/g, 'c').replace(/h/g, '').replace(/(.)\1/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
let lvIndice = null;
/* tamanho: páginas aproximadas, contadas pelo texto de cada livro (LIVROS_GUT[7]) */
const LV_TAM = [['', 'Qualquer tamanho', 0, 1e9], ['p', 'Até 100 páginas', 0, 100], ['m', '101 a 200', 101, 200], ['g', '201 a 300', 201, 300], ['x', 'Mais de 300', 301, 1e9]];
function lvAcha() {
  if (!lvIndice) lvIndice = LIVROS_GUT.map(l => ({ l, t: lvNorma(l[1]), x: ' ' + lvNorma([l[1], l[2], l[4], LIVROS_CAT.find(c => c[0] === l[3])[1]].join(' ')) }));
  const q = lvNorma(LV.q || ''), [, , de, ate] = LV_TAM.find(x => x[0] === (LV.tam || '')), ps = q.split(' ').filter(p => p && !/^(de|da|do|e|o|a|os|as)$/.test(p)), g = LV.gen || '';
  return lvIndice.filter(i => (!g || (g === 'classicos' ? i.l[5] : i.l[3] === g)) && i.l[7] >= de && i.l[7] <= ate && ps.every(p => i.x.includes(' ' + p))).sort((a, b) => (q ? b.t.startsWith(q) - a.t.startsWith(q) : 0) || (LV.ordem ? a.l[7] - b.l[7] : 0)).map(i => i.l);
}
function lvTelaBusca() {
  const g = LV.gen || '', chip = (k, n, a = 'gen', v = g) => `<button class="btn gh sm ${v === k ? 'on' : ''}" aria-pressed="${v === k}" data-lv="${a}" data-k="${k}">${n}</button>`;
  return `<p class="sub">${LIVROS_GUT.length} livros grátis em português do Brasil, em domínio público. Toque em “Baixar”, salve o arquivo e depois adicione em “Minha estante”. Vêm do <a href="https://www.gutenberg.org" target="_blank" rel="noopener">Projeto Gutenberg</a> e do <a href="https://pt.wikisource.org" target="_blank" rel="noopener">Wikisource</a>.</p>
    <div class="card lv-busca"><label for="lvBusca">Título, autor ou assunto</label><input type="search" id="lvBusca" placeholder="Ex.: Dom Casmurro, José de Alencar, sertão" value="${esc(LV.q || '')}" autocomplete="off">
      <div class="lv-gens" role="group" aria-label="Gênero">${chip('', 'Todos')}${chip('classicos', '★ Só clássicos')}${LIVROS_CAT.map(c => chip(c[0], c[1])).join('')}</div>
      <div class="lv-gens" role="group" aria-label="Número de páginas"><span class="lv-rot">Páginas:</span>${LV_TAM.map(x => chip(x[0], x[1], 'tam', LV.tam || '')).join('')}<label class="lv-ord"><input type="checkbox" id="lvOrdem" ${LV.ordem ? 'checked' : ''}> Menores primeiro</label></div>
      <p class="mut">São edições antigas: no texto, algumas palavras aparecem com a grafia da época, como “elle” e “pharmacia”. A voz lê na forma de hoje. O número de páginas é aproximado, calculado pelo tamanho do texto.</p></div>
    <div id="lvResultado">${lvResultado()}</div>`;
}
function lvResultado() {
  const r = lvAcha(), tem = new Map(LV.lista.filter(x => x.gut).map(x => [x.gut, x.id]));
  const item = ([g, t, a, k, s, c, capa, pag, letras, wiki]) => `<div class="card lv-res">${lvCapa(t, a, capa ? `capas/${g}.jpg` : '')}<div class="lv-res-t"><b>${esc(t)}</b><span class="mut">${esc(a)}${c ? ' · <span class="lv-cl">★ Clássico</span>' : ''}</span><span>${esc(s)}</span><span class="lv-pag">📄 cerca de ${pag} páginas · 🔊 ${lvTempo(letras)}</span>
      <span class="lv-res-b">${tem.has(g) ? `<button class="btn gh sm" data-lv="abre" data-id="${tem.get(g)}">Abrir</button>` : `<button class="btn sm" data-lv="baixa" data-n="${g}" ${LV.baixando ? 'disabled' : ''} aria-label="Baixar ${esc(t)}">${LV.baixando === g ? '⏳ Baixando…' : 'Baixar'}</button>`}<a class="mut" href="${wiki ? `https://pt.wikisource.org/wiki/${encodeURIComponent(wiki.replace(/ /g, '_'))}` : `https://www.gutenberg.org/ebooks/${g}`}" target="_blank" rel="noopener" aria-label="Página de ${esc(t)} no site de origem">página do livro</a></span></div></div>`;
  const aviso = LV.avisoBusca ? `<div class="aviso ${LV.avisoOk ? 'ok' : 'wa'}" role="status">${LV.avisoBusca}</div>` : '';
  if (!r.length && !LV.q && (LV.tam || LV.gen)) return aviso + '<p class="mut" role="status">Nenhum livro deste gênero com esse número de páginas.</p><button class="btn gh sm" data-lv="limpa">Ver todos os livros</button>';
  if (!r.length) return aviso + '<p class="mut" role="status">Nenhum livro encontrado. Aqui só há obras antigas em português do Brasil, em domínio público; os lançamentos não aparecem.</p>';
  const conta = `<p class="mut" role="status">${r.length} livro${r.length > 1 ? 's' : ''}</p>`;
  if (LV.q || LV.ordem) return `${aviso}${conta}<div class="lv-grade">${r.map(item).join('')}</div>`;
  return aviso + (LV.tam || LV.gen ? conta : '') + LIVROS_CAT.map(([k, n, d]) => { const l = r.filter(x => x[3] === k); return l.length ? `<section class="lv-prat"><h2>${n}</h2><p class="mut">${d}</p><div class="lv-grade">${l.map(item).join('')}</div></section>` : ''; }).join('');
}
const lvPoeResultado = () => { const d = $('#lvResultado'); if (d) d.innerHTML = lvResultado(); };
async function lvBaixa(n) {
  const l = LIVROS_GUT.find(x => x[0] === n); if (!l || LV.baixando) return;
  LV.baixando = n; LV.avisoBusca = ''; lvPoeResultado();
  const r = await window.livros.baixa(n, l[1], l[2], l[9]).catch(() => ({ erro: 'internet' })); LV.baixando = 0; LV.lista = await window.livros.lista();
  LV.avisoOk = !r.erro; LV.avisoBusca = r.erro ? `<b>${esc(l[1])}</b> ${LV_ERRO[r.erro] || LV_ERRO.formato}` : `<b>${esc(l[1])}</b> está na sua estante. Toque em “Abrir” para começar.`; lvPoeResultado();
}

/* ---------- PDF feito de fotos: mostra as páginas, sem voz ---------- */
const lvZoom = () => S.cfg.livroZoom || 100;
function lvTelaFotos() {
  const x = lvItem(), n = LV.livro.paginas;
  return `<button class="back" data-go="livros">← Meus livros</button><h1>${esc(x ? x.titulo : LV.livro.titulo)}</h1>
    <div class="aviso wa">Este PDF é feito de fotos das páginas, por isso a voz não consegue ler. Você lê na tela, e o programa guarda a página em que você parou.</div>${trPainel()}
    <div class="lv-topo lv-fixo"><span id="lvResta">${lvResta()}</span><button class="btn gh sm" data-lv="pag" data-i="-1">← Anterior</button><button class="btn gh sm" data-lv="pag" data-i="1">Próxima →</button>
      <label>Ir para a página <input type="number" id="lvPag" min="1" max="${n}" value="${LV.par + 1}"></label>
      <span class="lv-letra">Tamanho <button class="btn gh sm" data-lv="menos" aria-label="Diminuir a página">−</button>${lvZoom()}%<button class="btn gh sm" data-lv="mais" aria-label="Aumentar a página">+</button></span></div>
    <div class="lv-fotos">${LV.livro.tam.map(([w, h], i) => `<div class="lv-foto" data-foto="${i}" style="width:${lvZoom()}%;aspect-ratio:${w}/${h}"><span>${i + 1}</span></div>`).join('')}</div>`;
}
function lvVaiPag(i) {
  if (!LV.livro || !LV.livro.imagem || !Number.isFinite(i)) return; i = Math.max(0, Math.min(LV.livro.paginas - 1, Math.round(i))); LV.par = i; LV.quieto = Date.now();
  const p = $(`[data-foto="${i}"]`); if (p) p.scrollIntoView({ block: 'start' }); lvGuarda(); lvPagCampo(); lvPintaFotos();
}
const lvPagCampo = () => { const c = $('#lvPag'); if (c && document.activeElement !== c) c.value = LV.par + 1; else if (c && Date.now() - LV.quieto < 100) c.value = LV.par + 1; };
function lvFotosAposRender() { const rola = LV.rolar; LV.rolar = false; if (rola) lvVaiPag(LV.par); else lvPintaFotos(); }
/* só as páginas perto da tela ficam na memória */
async function lvPintaFotos() {
  const id = LV.id, vez = LV.vezFoto = (LV.vezFoto || 0) + 1;
  document.querySelectorAll('.lv-foto img').forEach(im => { const d = im.parentElement; if (Math.abs(d.dataset.foto - LV.par) > 5) { URL.revokeObjectURL(im.src); im.remove(); } });
  for (const k of [0, 1, -1, 2, 3, -2]) {
    const d = $(`[data-foto="${LV.par + k}"]`); if (!d || d.querySelector('img') || d.dataset.erro) continue;
    const b = await window.livros.pagina(id, +d.dataset.foto, Math.min(2400, Math.max(300, Math.round(d.clientWidth * Math.max(1.25, devicePixelRatio || 1)))));
    if (!d.isConnected) return;
    if (b && !d.querySelector('img')) { const im = new Image(); im.alt = `Página ${+d.dataset.foto + 1}`; im.src = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })); d.appendChild(im); }
    else if (!b && vez === LV.vezFoto) { d.dataset.erro = 1; d.querySelector('span').textContent = `Não consegui mostrar a página ${+d.dataset.foto + 1}.`; }
    if (vez !== LV.vezFoto) return;
  }
}
let lvTR = null;
function lvRolaFotos() {
  clearTimeout(lvTR); lvTR = setTimeout(() => {
    if (!LV.livro || !LV.livro.imagem || view.name !== 'livros') return;
    const ps = [...document.querySelectorAll('.lv-foto')], fim = innerHeight + scrollY >= document.documentElement.scrollHeight - 4, i = fim ? ps.length - 1 : ps.findIndex(p => p.getBoundingClientRect().bottom > innerHeight * .4);
    if (i >= 0 && i !== LV.par && Date.now() - LV.quieto > 400) { LV.par = i; lvGuarda(); lvPagCampo(); } lvPintaFotos();
  }, 150);
}
