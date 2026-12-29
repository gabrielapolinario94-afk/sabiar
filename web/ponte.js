/* ===== Ligação com o iPhone: voz, livros grátis, tela acesa ===== */
const ipNativo = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.ledor);
const ipPede = d => ipNativo ? window.webkit.messageHandlers.ledor.postMessage(d) : Promise.reject(new Error('fora do aplicativo'));
/* no aplicativo, quem fala é a voz do iPhone (AVSpeechSynthesizer), com a mesma forma que a página já usa */
if (ipNativo) {
  /* as vozes naturais vão dentro do aplicativo */
  window.leitor = {
    tem: () => ipPede({ acao: 'leitorTem' }).catch(() => []), prepara: () => ipPede({ acao: 'leitorPrepara' }).catch(() => false), 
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

/* ---------- voz do iPhone ---------- */
const ipVozes = () => {
  const l = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^pt[-_]BR/i.test(v.lang)) : [];
  const nota = v => /premium/i.test(v.name + v.voiceURI) ? 0 : /enhanced|aprimorad|melhorad/i.test(v.name + v.voiceURI) ? 1 : /luciana|felipe|fernanda/i.test(v.name) ? 2 : 3; // Eddy, Flo, Rocko e outras são vozes de brincadeira
  return l.sort((a, b) => nota(a) - nota(b));
};
const ipVoz = () => { const l = ipVozes(); return l.find(v => v.voiceURI === falaCfg().vozIphone) || l[0]; };
const ipVozOpcoes = () => { const a = ipVoz(); return ipVozes().map(v => `<option value="${esc(v.voiceURI)}" ${v === a ? 'selected' : ''}>${esc(v.name)}</option>`).join(''); };
if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { const b = $('#falaBarra'); if (b) { b.dataset.jeito = ''; falaBarra(); } });
/* só a voz do iPhone precisa da tela acesa; a natural continua com ela apagada */
let ipTrava = null, ipPedindo = false;
async function ipTelaAcesa() {
  document.body.classList.toggle('ip-semvoz', FALA.estado === 'semvoz');
  const quer = () => !FALA.natural && (FALA.estado === 'lendo' || FALA.estado === 'preparando') && !document.hidden;
  if (!navigator.wakeLock || ipPedindo) return;
  if (quer() && (!ipTrava || ipTrava.released)) { ipPedindo = true; try { ipTrava = await navigator.wakeLock.request('screen'); } catch (e) {} ipPedindo = false; if (!quer()) ipTelaAcesa(); }
  else if (!quer() && ipTrava) { const t = ipTrava; ipTrava = null; t.release().catch(() => {}); }
}

/* ---------- sair e voltar ---------- */
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (LV.livro) lvGuarda(true); if (!FALA.natural && FALA.estado === 'lendo') falaPausaOuSegue(); } });
/* o iPhone só libera a música depois de um toque; e a chave de silêncio não deve calar a trilha */
document.addEventListener('click', () => {
  if (ipNativo) return; // no aplicativo, a trilha toca por Tocador.swift
  const toca = !!TRI.chave; if (navigator.audioSession) try { navigator.audioSession.type = toca ? 'playback' : 'auto'; } catch (e) {}
  if (toca && TRI.ctx && TRI.ctx.state !== 'running') TRI.ctx.resume();
});
