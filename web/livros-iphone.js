/* Meus livros no iPhone: faz o papel de livros-main.js e abre-livro.py. Só EPUB; tudo fica no IndexedDB do aparelho. */
(() => {
  let bd = null;
  const abreBD = () => bd = bd || new Promise((ok, falha) => { const r = indexedDB.open('sabiar_livros', 1); r.onupgradeneeded = () => ['texto', 'capa', 'estado'].forEach(n => r.result.createObjectStore(n)); r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; falha(r.error); }; });
  const usa = async (lojas, modo, f) => { const b = await abreBD(); return new Promise((ok, falha) => { const t = b.transaction(lojas, modo); let r; t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => falha(t.error); r = f(t); }); };
  const le = (loja, id) => usa([loja], 'readonly', t => t.objectStore(loja).get(id));
  class Erro extends Error {}

  /* ---------- zip ---------- */
  async function zip(buf) {
    const v = new DataView(buf), u = new Uint8Array(buf); let f = buf.byteLength - 22; while (f >= 0 && f > buf.byteLength - 66000 && v.getUint32(f, true) !== 0x06054b50) f--;
    if (f < 0 || v.getUint32(f, true) !== 0x06054b50) throw new Erro('formato');
    const itens = new Map(), dec = new TextDecoder(); let p = v.getUint32(f + 16, true);
    for (let i = v.getUint16(f + 10, true); i > 0; i--) {
      if (v.getUint32(p, true) !== 0x02014b50) throw new Erro('formato'); const nl = v.getUint16(p + 28, true);
      itens.set(dec.decode(u.subarray(p + 46, p + 46 + nl)).toLowerCase(), { m: v.getUint16(p + 10, true), c: v.getUint32(p + 20, true), t: v.getUint32(p + 24, true), o: v.getUint32(p + 42, true) });
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return async n => {
      const x = itens.get(n.toLowerCase()); if (!x) return null; if (x.t > 40e6) throw new Erro('formato');
      const a = x.o + 30 + v.getUint16(x.o + 26, true) + v.getUint16(x.o + 28, true), d = u.subarray(a, a + x.c);
      if (x.m === 0) return d; if (x.m !== 8) throw new Erro('formato');
      return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    };
  }

  /* ---------- epub (mesmas regras de abre-livro.py) ---------- */
  const limpa = t => t.replace(/[\x00-\x08\x0b-\x1f\u200b\ufeff]/g, m => /\s/.test(m) ? ' ' : '').replace(/\s+/g, ' ').trim();
  const texto = b => { const m = /encoding=["']([\w-]+)/.exec(String.fromCharCode(...b.subarray(0, 200))); try { return new TextDecoder(m ? m[1] : 'utf-8').decode(b); } catch (e) { return new TextDecoder().decode(b); } };
  const xml = b => { if (!b) throw new Erro('formato'); const d = new DOMParser().parseFromString(texto(b), 'application/xml'); if (d.querySelector('parsererror')) throw new Erro('formato'); return d; };
  const pagina = b => { const t = texto(b); let d = new DOMParser().parseFromString(t, 'application/xhtml+xml'); if (d.querySelector('parsererror')) d = new DOMParser().parseFromString(t.replace(/<(title|script|style)\b([^>]*)\/>/g, '<$1$2></$1>'), 'text/html'); return d; };
  const nome = e => e.localName.toLowerCase(), todos = (d, n) => [...d.getElementsByTagName('*')].filter(e => nome(e) === n);
  const pastaDe = n => n.includes('/') ? n.slice(0, n.lastIndexOf('/')) : '';
  const junto = (base, h) => { let p = h.split('#')[0]; try { p = decodeURIComponent(p); } catch (e) {} const o = []; for (const s of (base ? base + '/' : '').concat(p).split('/')) if (s === '..') o.pop(); else if (s && s !== '.') o.push(s); return o.join('/'); };
  const BLOCO = new Set('p div li h1 h2 h3 h4 h5 h6 blockquote section article aside td th tr table ul ol dl dt dd pre figure figcaption hr header footer main'.split(' ')), PULA = new Set('script style head svg math nav audio video rt rp'.split(' '));
  function extrai(raiz, ids) {
    const pars = [], marcas = [], sobre = []; let buf = '';
    const fecha = c => { const t = limpa(buf.replace(/\{\s*(?:\d{1,4}|[IVXLCivxlc]{1,7})\s*\}|\[(?:Pg|p[áa]g)\.?\s*[\p{L}\d_]{1,7}\]/gu, '')); buf = ''; if (/[\p{L}\d]/u.test(t)) { if (c.g) sobre.push([t, 'n', 0]); else pars.push([t, c.n ? 'n' : c.h ? 'h' : 'p', 0]); } };
    const anda = (no, c) => {
      if (no.nodeType === 3 || no.nodeType === 4) { if (!(c.sup && /^\s*[[(]?[\d*†]{1,4}[\])]?\s*$/.test(no.data))) buf += no.data; return; }
      if (no.nodeType !== 1) return;
      const tg = nome(no), et = no.getAttribute('epub:type') || no.getAttribute('role') || '', bl = BLOCO.has(tg); if (bl) fecha(c);
      for (const k of ['id', 'name']) { const a = no.getAttribute(k); if (a && ids.has(a)) { fecha(c); marcas.push([pars.length, ids.get(a)]); } }
      if (tg === 'br') buf += ' ';
      if (PULA.has(tg) || /noteref|pagebreak/.test(et)) return;
      const d = { g: c.g || /pg-boilerplate/.test(no.getAttribute('class') || ''), n: c.n || /footnote|endnote/.test(et), h: c.h || /^h[1-4]$/.test(tg), sup: c.sup || tg === 'sup' };
      for (const f of no.childNodes) anda(f, d); if (bl) fecha(d);
    };
    anda(raiz, {}); fecha({}); return { pars, marcas, sobre };
  }
  function corta(pars, marcas) {
    const pos = new Map(); for (const [i, t] of marcas.slice().sort((a, b) => a[0] - b[0])) if (!pos.has(i)) pos.set(i, t);
    if (!pos.has(0)) pos.set(0, 'Começo'); const ini = [...pos.keys()].sort((a, b) => a - b);
    return ini.map((a, k) => ({ t: pos.get(a), p: pars.slice(a, ini[k + 1] === undefined ? pars.length : ini[k + 1]) })).filter(c => c.p.length);
  }
  async function abreEpub(buf) {
    const arq = await zip(buf), enc = await arq('META-INF/encryption.xml');
    if (enc && /Algorithm="(?![^"]*(?:embedding|obfuscation))[^"]*"/.test(texto(enc))) throw new Erro('drm');
    const rf = todos(xml(await arq('META-INF/container.xml')), 'rootfile')[0]; if (!rf) throw new Erro('formato');
    const opf = rf.getAttribute('full-path'), o = xml(await arq(opf)), pasta = pastaDe(opf), acha = n => { const e = todos(o, n).find(x => x.textContent.trim()); return e ? limpa(e.textContent) : ''; };
    const man = new Map(todos(o, 'item').map(e => [e.getAttribute('id'), { n: junto(pasta, e.getAttribute('href') || ''), tipo: e.getAttribute('media-type') || '', prop: (e.getAttribute('properties') || '').split(/\s+/) }]));
    const spine = todos(o, 'itemref').filter(e => e.getAttribute('linear') !== 'no').map(e => e.getAttribute('idref')), cap = new Map(), poeCap = (base, h, t) => { const k = junto(base, h) + '#' + (h.split('#')[1] || ''); if (t && !cap.has(k)) cap.set(k, t); };
    const navs = [...man.values()].filter(x => x.prop.includes('nav')).map(x => x.n);
    for (const n of navs) { const b = await arq(n); if (!b) continue; const ns = todos(pagina(b), 'nav'), nv = ns.find(x => x.getAttribute('epub:type') === 'toc') || ns[0]; if (nv) for (const a of todos(nv, 'a')) if (a.getAttribute('href')) poeCap(pastaDe(n), a.getAttribute('href'), limpa(a.textContent)); }
    if (!cap.size) for (const x of man.values()) if (x.tipo === 'application/x-dtbncx+xml') { let d; try { d = xml(await arq(x.n)); } catch (e) { continue; } for (const np of todos(d, 'navpoint')) { const t = todos(np, 'text')[0], c = [...np.children].find(y => nome(y) === 'content'); if (t && c) poeCap(pastaDe(x.n), c.getAttribute('src') || '', limpa(t.textContent)); } }
    const itens = [...man.entries()], meta = todos(o, 'meta').find(e => e.getAttribute('name') === 'cover' && man.has(e.getAttribute('content')));
    const nc = (itens.find(([, x]) => x.prop.includes('cover-image')) || [])[1] || meta && man.get(meta.getAttribute('content')) || (itens.find(([k, x]) => x.tipo.startsWith('image/') && /cover|capa/i.test(k + x.n)) || [])[1];
    let capa = null; try { capa = nc ? await arq(nc.n) : null; } catch (e) {} if (capa && capa.length > 8e6) capa = null;
    const origem = acha('source'), wiki = origem.includes('wikisource.org') || todos(o, 'source').some(e => e.textContent.includes('wikisource.org')), sobre = []; let pars = [], marcas = [];
    for (const i of spine) {
      const x = man.get(i); if (!x || navs.includes(x.n) || !x.tipo.includes('html')) continue; const b = await arq(x.n); if (!b) continue;
      const doc = pagina(b), corpo = todos(doc, 'body')[0]; if (!corpo) continue;
      const p = extrai(corpo, new Map([...cap].filter(([k]) => k.startsWith(x.n + '#') && k.length > x.n.length + 1).map(([k, t]) => [k.slice(x.n.length + 1), t]))); sobre.push(...p.sobre); let t = cap.get(x.n + '#');
      if (wiki) {
        for (const y of p.pars) y[0] = limpa(y[0].replace(/\{\{(lang\|\w+\|)?(\w{0,12}(\}\}|\]\]))?/g, '')); const nm = x.n.split('/').pop();
        if (nm === 'title.xhtml') continue; if (nm === 'about.xhtml') { sobre.push(...p.pars.map(y => [y[0].replace(/\[\]/g, ''), 'n', 0])); continue; }
        if (nm.startsWith('c0_')) { let fora = false; p.pars = p.pars.filter(y => { if (/^[íi]ndice$|^sum[áa]rio(?![\p{L}])|^cap[íi]tulos ?\(|seguintes cap[íi]tulos/iu.test(y[0])) fora = true; else if (fora && y[0].length > 140) fora = false; return !fora; }); t = 'Folha de rosto'; if (!p.pars.length) continue; }
        p.pars = p.pars.filter(y => y[0]);
      }
      if (t) marcas.push([pars.length, t]); else if (!cap.size && p.pars.length) { const h = p.pars.slice(0, 4).find(y => y[1] === 'h'); marcas.push([pars.length, h ? h[0].slice(0, 90) : `Parte ${marcas.length + 1}`]); }
      marcas.push(...p.marcas.map(([a, v]) => [pars.length + a, v])); pars = pars.concat(p.pars);
    }
    if (!pars.length) throw new Erro('vazio');
    let caps = corta(pars, marcas); if (sobre.length) caps.push({ t: `Sobre esta edição (${wiki ? 'Wikisource' : 'Projeto Gutenberg'})`, p: sobre });
    caps = caps.flatMap(c => c.p.length <= 260 ? [c] : Array.from({ length: Math.ceil(c.p.length / 200) }, (_, k) => ({ t: `${c.t} · parte ${k + 1}`, p: c.p.slice(k * 200, k * 200 + 200) })));
    /* veio de "Buscar livros"? usa o título, a capa e a grafia do catálogo */
    const ids = [...todos(o, 'identifier'), ...todos(o, 'source')].map(e => { try { return decodeURIComponent(e.textContent).replace(/_/g, ' ').trim(); } catch (x) { return e.textContent.trim(); } });
    const cat = LIVROS_GUT.find(l => l[9] ? ids.some(s => /wikisource\.org/.test(s) && s.endsWith('/' + l[9].replace(/_/g, ' '))) : ids.some(s => new RegExp(`gutenberg\\.org/(ebooks/)?${l[0]}$`).test(s)));
    return { livro: { titulo: acha('title'), autor: acha('creator'), tipo: 'epub', paginas: 0, caps }, capa, cat };
  }

  /* identidade do arquivo; a segunda forma vale onde o iPhone não oferece a primeira */
  async function marca(buf) {
    if (window.crypto && crypto.subtle) return new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
    let a = 0x811c9dc5, b = 0x1000193; for (const x of new Uint8Array(buf)) { a = Math.imul(a ^ x, 0x01000193); b = Math.imul(b ^ x, 0x85ebca6b) + 1 | 0; } return new Uint8Array(new Uint32Array([a, b]).buffer);
  }
  async function adiciona(f, gut) {
    try {
      if (f.size > 400e6) return { erro: 'grande' }; const buf = await f.arrayBuffer(), ini = new TextDecoder('latin1').decode(new Uint8Array(buf, 0, Math.min(1024, buf.byteLength)));
      if (ini.includes('%PDF-')) return { erro: 'pdf' }; if (!ini.startsWith('PK')) return { erro: 'formato' };
      const id = [...await marca(buf)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
      if (await le('estado', id)) return { id, jaTinha: true };
      const { livro: r, capa, cat: achado } = await abreEpub(buf), cat = LIVROS_GUT.find(l => l[0] === gut) || achado; r.titulo = (cat ? cat[1] : r.titulo || f.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim()).slice(0, 200); if (cat) r.autor = cat[2]; r.autor = r.autor.slice(0, 120);
      const letras = r.caps.reduce((n, c) => n + c.p.reduce((k, x) => k + (x[1] === 'n' ? 0 : x[0].length), 0), 0), poeCapa = capa && !cat;
      await usa(['texto', 'capa', 'estado'], 'readwrite', t => { t.objectStore('texto').put(r, id); if (poeCapa) t.objectStore('capa').put(capa.slice().buffer, id); return t.objectStore('estado').put({ titulo: r.titulo, autor: r.autor, tipo: 'epub', imagem: false, paginas: 0, caps: r.caps.length, letras, cap: 0, par: 0, lido: 0, quando: Date.now(), temCapa: !!poeCapa, ...(cat ? { gut: cat[0] } : {}) }, id); });
      return { id };
    } catch (e) { return { erro: e instanceof Erro ? e.message : e && e.name === 'QuotaExceededError' ? 'espaco' : 'formato' }; }
  }
  window.livros = {
    adiciona,
    lista: async () => { const [ks, vs] = await Promise.all([usa(['estado'], 'readonly', t => t.objectStore('estado').getAllKeys()), usa(['estado'], 'readonly', t => t.objectStore('estado').getAll())]); return ks.map((id, i) => ({ id, ...vs[i] })); },
    abre: async id => (await le('texto', id)) || null,
    capa: async id => (await le('capa', id)) || null,
    guarda: (id, d) => usa(['estado'], 'readwrite', t => { const s = t.objectStore('estado'), r = s.get(id); r.onsuccess = () => { const x = r.result; if (!x) return; for (const k of ['cap', 'par', 'lido']) if (Number.isFinite(d[k]) && d[k] >= 0) x[k] = d[k]; if (typeof d.titulo === 'string' && d.titulo.trim()) x.titulo = d.titulo.trim().slice(0, 200); if (typeof d.trilha === 'string') x.trilha = d.trilha.slice(0, 20); x.quando = Date.now(); s.put(x, id); }; }).then(() => true, () => false),
    tira: id => usa(['texto', 'capa', 'estado'], 'readwrite', t => { for (const n of ['texto', 'capa', 'estado']) t.objectStore(n).delete(id); }).then(() => true),
    baixa: async () => ({ erro: 'semarquivo' }), pagina: async () => null
  };
})();
const ipTextoBaixar = () => ipNativo ? 'Baixou, a voz já lê.' : 'Toque em “Baixar”, salve o arquivo e depois adicione em “Minha estante”.';
/* os sites dos livros não deixam um aplicativo web baixar direto: o arquivo é salvo pelo Safari e depois adicionado */
async function ipBaixaLivro(n) {
  const l = LIVROS_GUT.find(x => x[0] === n); if (!l || LV.baixando) return;
  if (ipNativo) {
    LV.baixando = n; LV.avisoBusca = ''; lvPoeResultado(); let r;
    const wiki = `https://ws-export.wmcloud.org/?${new URLSearchParams({ lang: 'pt', format: 'epub-3', images: 'false', page: l[9] || '' })}`, gut = `https://gutenberg.pglaf.org/cache/epub/${n}/pg${n}`;
    try { r = await ipPede({ acao: 'baixa', urls: l[9] ? [wiki, wiki] : [`${gut}-images-3.epub`, `https://mirror.cs.odu.edu/gutenberg-epub/${n}/pg${n}-images-3.epub`, `${gut}-images.epub`, `${gut}.epub`] }); if (r.dados) r = await window.livros.adiciona(new File([Uint8Array.from(atob(r.dados), c => c.charCodeAt(0))], l[1] + '.epub'), n); } catch (e) { r = { erro: 'internet' }; }
    LV.baixando = 0; LV.lista = await window.livros.lista(); LV.avisoOk = !r.erro;
    LV.avisoBusca = r.erro ? `<b>${esc(l[1])}</b> ${LV_ERRO[r.erro] || LV_ERRO.formato}` : `<b>${esc(l[1])}</b> está na sua estante. Toque em “Abrir” para começar.`; lvPoeResultado(); return;
  }
  window.open(l[9] ? `https://ws-export.wmcloud.org/?${new URLSearchParams({ lang: 'pt', format: 'epub-3', images: 'false', page: l[9] })}` : `https://gutenberg.pglaf.org/cache/epub/${n}/pg${n}-images-3.epub`, '_blank', 'noopener');
  LV.avisoOk = true; LV.avisoBusca = `Salve o arquivo de <b>${esc(l[1])}</b> no app Arquivos. Depois volte aqui, abra <b>Minha estante</b> e toque em <b>Adicionar livro</b>.`; lvPoeResultado(); window.scrollTo(0, $('#lvResultado').offsetTop - 80);
}
