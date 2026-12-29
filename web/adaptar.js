/* ===== O que só existe na versão para iPhone: barra de baixo, voz do aparelho, uso sem internet e toque na planilha ===== */
/* no aplicativo de verdade (pasta app) há uma ponte com o iPhone; no site instalado, não */
const ipNativo = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.sabiar);
const ipPede = d => window.webkit.messageHandlers.sabiar.postMessage(d);
/* no aplicativo, quem fala é a voz do iPhone (AVSpeechSynthesizer), com a mesma forma que a página já usa */
if (ipNativo) {
  /* as vozes naturais (as mesmas do computador) vão dentro do aplicativo: faz o papel do leitor do main.js */
  window.leitor = {
    tem: () => ipPede({ acao: 'leitorTem' }).catch(() => []), prepara: () => ipPede({ acao: 'leitorPrepara' }).catch(() => false), limpa: () => ipPede({ acao: 'leitorLimpa' }).catch(() => {}),
    fala: (texto, voz, pausa, passos) => ipPede({ acao: 'leitorFala', texto, voz, pausa, ...(passos ? { passos } : {}) }).then(r => r.wav ? { ...r, wav: Uint8Array.from(atob(r.wav), c => c.charCodeAt(0)) } : r, () => ({ erro: 'voz' }))
  };
  const ouve = [], voz = { lista: [], atual: null, getVoices: () => voz.lista, addEventListener: (n, f) => n === 'voiceschanged' && ouve.push(f),
    cancel() { voz.atual = null; ipPede({ acao: 'cala' }).catch(() => {}); },
    speak(u) { voz.atual = u; ipPede({ acao: 'fala', texto: u.text, voz: u.voice ? u.voice.voiceURI : '', vel: u.rate || 1 }).then(ok => { if (voz.atual !== u) return; voz.atual = null; if (ok && u.onend) u.onend({}); else if (!ok && u.onerror) u.onerror({ error: 'falhou' }); }, () => { if (voz.atual === u && u.onerror) u.onerror({ error: 'falhou' }); }); } };
  Object.defineProperty(window, 'speechSynthesis', { value: voz, configurable: true });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { constructor(t) { this.text = t; this.rate = 1; } }, configurable: true });
  const busca = () => ipPede({ acao: 'vozes' }).then(l => { voz.lista = l.map(v => ({ name: v.nome, voiceURI: v.id, lang: 'pt-BR' })); ouve.forEach(f => f()); }).catch(() => {});
  busca(); document.addEventListener('visibilitychange', () => { if (!document.hidden) busca(); }); // a pessoa pode ter baixado outra voz em Ajustes
}
const ipInstalado = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/* ---------- barra de baixo e menu ---------- */
function ipBarra(dona, n) {
  const b = (nm, ic, rot, extra = '') => `<button class="${dona === nm ? 'on' : ''}" data-go="${nm}" ${dona === nm ? 'aria-current="page"' : ''}><span aria-hidden="true">${ic}</span>${rot}${extra}</button>`;
  const fora = !['home', 'estudar', 'cartoes', 'livros'].includes(dona);
  return `<nav class="ip-barra" aria-label="Principal">${b('home', '🏠', 'Início')}${b('estudar', '📚', 'Estudar')}${b('cartoes', '🧠', 'Cartões', n ? `<i class="badge">${n > 99 ? '99+' : n}</i>` : '')}${b('livros', '📖', 'Livros')}<button class="${fora ? 'on' : ''}" data-ip="menu" aria-controls="menu"><span aria-hidden="true">☰</span>Menu</button></nav>`;
}
function ipAposRender() {
  document.body.classList.remove('ip-menu');
  if (view.name === 'home' && !ipNativo && navigator.standalone === false) $('#main').insertAdjacentHTML('afterbegin', '<div class="card ip-instala" role="note"><h3>Instale o Sabiar antes de começar</h3><p>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima) e em <b>Adicionar à Tela de Início</b>. Depois, abra sempre pelo ícone: o progresso feito aqui no Safari não passa para lá.</p></div>');
}

/* ---------- voz do iPhone ---------- */
const ipVozes = () => {
  const l = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^pt[-_]BR/i.test(v.lang)) : [];
  const nota = v => /premium/i.test(v.name + v.voiceURI) ? 0 : /enhanced|aprimorad|melhorad/i.test(v.name + v.voiceURI) ? 1 : /luciana|felipe|fernanda/i.test(v.name) ? 2 : 3; // Eddy, Flo, Rocko e outras são vozes de brincadeira
  return l.sort((a, b) => nota(a) - nota(b));
};
const ipVoz = () => { const l = ipVozes(); return l.find(v => v.voiceURI === falaCfg().vozIphone) || l[0]; };
const ipVozOpcoes = () => { const a = ipVoz(); return ipVozes().map(v => `<option value="${esc(v.voiceURI)}" ${v === a ? 'selected' : ''}>${esc(v.name)}</option>`).join(''); };
if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { const b = $('#falaBarra'); if (b) { b.dataset.jeito = ''; falaBarra(); } });
/* enquanto a voz lê, a tela não apaga: com a tela bloqueada o iPhone para a voz */
let ipTrava = null, ipPedindo = false;
async function ipTelaAcesa() {
  document.body.classList.toggle('ip-semvoz', FALA.estado === 'semvoz');
  const quer = () => (FALA.estado === 'lendo' || FALA.estado === 'preparando') && !document.hidden;
  if (!navigator.wakeLock || ipPedindo) return;
  if (quer() && (!ipTrava || ipTrava.released)) { ipPedindo = true; try { ipTrava = await navigator.wakeLock.request('screen'); } catch (e) {} ipPedindo = false; if (!quer()) ipTelaAcesa(); }
  else if (!quer() && ipTrava) { const t = ipTrava; ipTrava = null; t.release().catch(() => {}); }
}

/* ---------- sair e voltar ao programa ---------- */
let ipDia = hoje();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (LV.livro) lvGuarda(true); if (FALA.estado === 'lendo') falaPausaOuSegue(); return; }
  if (ipDia !== hoje()) { ipDia = hoje(); if (view.name === 'home') render(); }
});
/* o iPhone só libera a música depois de um toque; e a chave de silêncio não deve calar a trilha */
document.addEventListener('click', () => {
  const toca = !!TRI.chave; if (navigator.audioSession) try { navigator.audioSession.type = toca ? 'playback' : 'auto'; } catch (e) {}
  if (toca && TRI.ctx && TRI.ctx.state !== 'running') TRI.ctx.resume();
});

/* ---------- backup pela folha de compartilhar ---------- */
function ipCompartilha(blob, nome) {
  if (ipNativo) { blob.text().then(texto => ipPede({ acao: 'compartilha', nome, texto })).then(ok => { if (!ok) throw 0; }).catch(() => alert('Não consegui preparar o backup. Tente de novo.')); return true; }
  const arq = new File([blob], nome, { type: blob.type });
  if (!navigator.canShare || !navigator.canShare({ files: [arq] })) return false;
  navigator.share({ files: [arq] }).catch(e => { if (e.name !== 'AbortError') alert('Não consegui abrir o compartilhamento. Tente de novo.'); }); return true;
}

/* ---------- provas: o caderno abre no site da Vunesp ---------- */
const IP_PROVAS = { 'tjsp2025': 'NzUwMDU0NQ', 'tjsp2024-capital': 'NjU5NjQ4Ng', 'tjsp2024-set': 'NjUxMzYzMw' }; // os mesmos do main.js
window.provas = {
  estado: async () => Object.fromEntries(Object.keys(IP_PROVAS).map(k => [k, 1])), baixa: async () => ({ ok: true }),
  abre: async id => { window.open(`https://documento.vunesp.com.br/documento/stream/${IP_PROVAS[id]}%3d%3d`, '_blank', 'noopener'); return true; }
};

/* ---------- menu e botões da planilha ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ip]'); if (!b) return; const a = b.dataset.ip;
  if (a === 'menu') { const on = document.body.classList.toggle('ip-menu'); if (on) $('#menu').scrollTop = 0; return; }
  const pl = b.closest('[data-pl]'); if (!pl) return;
  const barra = $('.pl-form', pl), grade = $('.pl-grade', pl), tecla = (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  if (a === 'enter') tecla(barra, 'Enter'); else if (a === 'trava') tecla(barra, 'F4'); else if (a === 'apaga') { tecla(barra, 'Escape'); tecla(grade, 'Delete'); }
});
/* arrastar a alça de preenchimento com o dedo: vira os mesmos sinais do mouse */
let ipAlca = false;
const ipMouse = (el, tipo) => el.dispatchEvent(new MouseEvent(tipo, { bubbles: true, cancelable: true, button: 0 }));
document.addEventListener('touchstart', e => { if (e.target.closest('.pl-alca')) { e.preventDefault(); ipAlca = true; ipMouse(e.target, 'mousedown'); } }, { passive: false });
document.addEventListener('touchmove', e => { if (!ipAlca) return; e.preventDefault(); const t = e.touches[0], el = document.elementFromPoint(t.clientX, t.clientY); if (el && el.closest('.pl-grade td')) ipMouse(el, 'mouseover'); }, { passive: false });
for (const ev of ['touchend', 'touchcancel']) document.addEventListener(ev, () => { if (ipAlca) { ipAlca = false; ipMouse(document, 'mouseup'); } });

/* ---------- usar sem internet ---------- */
let ipTexto = ipNativo || localStorage.getItem('sabiar_guardado') ? '✔ Funciona sem internet.' : '';
const ipOffline = () => esc(ipTexto);
const ipDiz = t => { ipTexto = t; const el = $('#ipOffline'); if (el) el.textContent = t; };
async function ipGuarda() {
  if (ipNativo || !('serviceWorker' in navigator)) return;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  try {
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
    const g = await (await fetch('guardar.json', { cache: 'no-store' })).json(); if (localStorage.getItem('sabiar_guardado') === g.marca) return;
    for (let i = 0; i < g.arquivos.length; i++) { ipDiz(`Guardando para usar sem internet: ${Math.round(100 * i / g.arquivos.length)}%`); const r = await fetch(g.arquivos[i]); if (!r.ok) throw new Error(g.arquivos[i]); await r.arrayBuffer(); }
    localStorage.setItem('sabiar_guardado', g.marca); ipDiz('✔ Funciona sem internet.');
  } catch (e) { if (!localStorage.getItem('sabiar_guardado')) ipDiz('Ainda não guardei tudo para usar sem internet. Abra de novo com internet.'); }
}
window.addEventListener('load', ipGuarda);
