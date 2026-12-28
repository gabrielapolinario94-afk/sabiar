/* ===== Explique com sua voz — gravação, autoavaliação e histórico =====
   Os áudios ficam no IndexedDB deste iPhone (nunca são enviados a lugar nenhum).
   O resumo do desempenho (S.voz) fica junto do progresso e entra no backup; os áudios, não. */
const BD_VOZ = 'estudo_tjsp_gravacoes';
const MAX_SEG_VOZ = 600; // 10 minutos por gravação
let GRAVS = [];          // dados das gravações salvas (sem o áudio)
let VOZ = null;          // gravação em andamento: pronto | pedindo | gravando | pausado | avaliar | salvando
let OUVINDO = null;      // gravação salva que está aberta: { id, url }
let MICS = [];

/* ---------- banco de áudios ---------- */
let bdVoz = null;
function abreBD() {
  if (!bdVoz) {
    bdVoz = new Promise((ok, falha) => {
      const r = indexedDB.open(BD_VOZ, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('meta', { keyPath: 'id' }); r.result.createObjectStore('audio'); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => falha(r.error);
    });
    bdVoz.catch(() => { bdVoz = null; });
  }
  return bdVoz;
}
async function transacao(modo, fn) {
  const bd = await abreBD();
  return new Promise((ok, falha) => {
    const t = bd.transaction(['meta', 'audio'], modo), r = fn(t.objectStore('meta'), t.objectStore('audio'));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = t.onabort = () => falha(t.error);
  });
}
async function carregaGravacoes() {
  try { GRAVS = (await transacao('readonly', meta => meta.getAll())).sort((a, b) => b.ts - a.ts); } catch (e) { GRAVS = []; }
  if (view.name === 'gravacoes' || view.name === 'home') render();
}

/* ---------- apoio ---------- */
const chaveVoz = (topic, p) => `${topic}:${TOPICS[topic].passos[p].id}`;
const indicePasso = (topic, pid) => TOPICS[topic] ? TOPICS[topic].passos.findIndex(x => x.id === pid) : -1;
const novaVoz = (topic, passo) => ({ topic, passo, estado: 'pronto', chk: {}, erro: '' });
function partesVoz() {
  const out = [];
  for (const id of topicosTodos()) TOPICS[id].passos.forEach((ps, i) => out.push({ topic: id, i, ps, st: S.voz[chaveVoz(id, i)] }));
  return out;
}
const segVoz = v => ((v.acum || 0) + (v.estado === 'gravando' ? Date.now() - v.ini : 0)) / 1000;
const vozPendente = () => !!VOZ && ['pedindo', 'gravando', 'pausado', 'avaliar', 'salvando'].includes(VOZ.estado);

function soltaMicrofone(v) {
  if (v.tick) { clearInterval(v.tick); v.tick = null; }
  if (v.stream) { v.stream.getTracks().forEach(t => { t.onended = null; t.stop(); }); v.stream = null; }
  if (v.ctx) { v.ctx.close().catch(() => {}); v.ctx = null; }
}
function descartaVoz() {
  const v = VOZ; VOZ = null; if (!v) return;
  if (v.rec && v.rec.state !== 'inactive') { v.rec.onstop = null; v.rec.stop(); }
  soltaMicrofone(v);
  if (v.url) URL.revokeObjectURL(v.url);
}
/* Chamada antes de trocar de tela. Devolve false se a pessoa preferir ficar. */
function podeSairDaVoz() {
  if (vozPendente() && VOZ.estado !== 'pedindo' && !confirm('Sua gravação ainda não foi salva. Sair e perder o áudio?')) return false;
  descartaVoz(); fechaAudio(); return true;
}
function fechaAudio() { if (OUVINDO) { URL.revokeObjectURL(OUVINDO.url); OUVINDO = null; } }

/* Áudios gravados pelo navegador não trazem a duração; avançar até o fim faz o player calculá-la. */
function consertaDuracao(a) {
  a.addEventListener('loadedmetadata', () => {
    if (isFinite(a.duration)) return;
    const volta = () => { if (!isFinite(a.duration)) return; a.removeEventListener('durationchange', volta); a.currentTime = 0; };
    a.addEventListener('durationchange', volta);
    a.currentTime = 1e7;
  }, { once: true });
}

/* ---------- gravar ---------- */
function mensagemErroMic(e) {
  const n = e && e.name;
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'Nenhum microfone foi encontrado. Conecte um microfone ou fone com microfone e tente de novo.';
  if (n === 'NotReadableError' || n === 'AbortError') return 'O microfone não respondeu. Veja se outro programa está usando-o (chamada, gravador) e tente de novo.';
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'O iPhone bloqueou o microfone. Permita o acesso em Ajustes e tente de novo.';
  return 'Não foi possível iniciar a gravação. Confira o microfone e tente de novo.';
}
async function listaMics() {
  try { MICS = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId && !['default', 'communications'].includes(d.deviceId)); } catch (e) { MICS = []; }
}
async function iniciarGravacao() {
  const v = VOZ; if (!v || v.estado !== 'pronto') return;
  fechaAudio(); v.estado = 'pedindo'; v.erro = ''; render();
  let stream;
  try {
    const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    if (S.cfg.mic) audio.deviceId = { ideal: S.cfg.mic };
    stream = await navigator.mediaDevices.getUserMedia({ audio });
    if (VOZ !== v) { stream.getTracks().forEach(t => t.stop()); return; }
    v.stream = stream;
    const tipo = ['audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
    v.rec = new MediaRecorder(stream, tipo ? { mimeType: tipo, audioBitsPerSecond: 48000 } : undefined);
    v.partes = [];
    v.rec.ondataavailable = e => { if (e.data.size) v.partes.push(e.data); };
    v.rec.onstop = () => terminouGravacao(v);
    stream.getAudioTracks()[0].onended = pararGravacao; // microfone desconectado: guarda o que já foi dito
    v.rec.start(1000);
  } catch (e) {
    if (VOZ !== v) return;
    soltaMicrofone(v); v.estado = 'pronto'; v.erro = mensagemErroMic(e); render(); return;
  }
  v.acum = 0; v.ini = Date.now(); v.estado = 'gravando'; v.ouviu = false;
  try {
    v.ctx = new AudioContext(); v.ana = v.ctx.createAnalyser(); v.ana.fftSize = 512;
    v.ctx.createMediaStreamSource(stream).connect(v.ana);
  } catch (e) { v.ana = null; }
  v.tick = setInterval(() => atualizaGravacao(v), 100);
  render();
}
function atualizaGravacao(v) {
  const s = segVoz(v), rel = $('#vozTempo');
  if (rel) rel.textContent = tempo(s);
  if (v.estado !== 'gravando') return;
  if (v.ana) {
    const d = new Uint8Array(v.ana.fftSize); v.ana.getByteTimeDomainData(d);
    const vol = Math.sqrt(d.reduce((a, x) => a + (x - 128) ** 2, 0) / d.length) / 128;
    if (vol > 0.008) v.ouviu = true;
    const barras = document.querySelectorAll('#vozNivel i');
    barras.forEach((b, i) => b.classList.toggle('on', vol * 6 > i / barras.length && vol > 0.008));
    const av = $('#vozSilencio'); if (av) av.hidden = v.ouviu || s < 4;
  }
  if (s >= MAX_SEG_VOZ) pararGravacao();
}
function pausarGravacao() {
  const v = VOZ; if (!v || !v.rec) return;
  if (v.estado === 'gravando') { v.acum += Date.now() - v.ini; v.rec.pause(); v.estado = 'pausado'; }
  else if (v.estado === 'pausado') { v.ini = Date.now(); v.rec.resume(); v.estado = 'gravando'; }
  render();
}
function pararGravacao() {
  const v = VOZ; if (!v || !v.rec || v.rec.state === 'inactive') return;
  v.dur = segVoz(v); v.rec.stop();
}
function terminouGravacao(v) {
  if (v.dur === undefined) v.dur = segVoz(v);
  soltaMicrofone(v); if (VOZ !== v) return;
  v.blob = new Blob(v.partes, { type: v.rec.mimeType || 'audio/webm' }); v.partes = null;
  if (!v.blob.size) { VOZ = novaVoz(v.topic, v.passo); VOZ.erro = 'A gravação saiu vazia. Tente de novo.'; render(); return; }
  v.url = URL.createObjectURL(v.blob); v.estado = 'avaliar'; render();
}
const pctVoz = v => Math.round(100 * Object.values(v.chk).filter(Boolean).length / TOPICS[v.topic].passos[v.passo].voz.pontos.length);

async function salvarGravacao() {
  const v = VOZ; if (!v || v.estado !== 'avaliar') return;
  v.estado = 'salvando';
  const ps = TOPICS[v.topic].passos[v.passo], k = chaveVoz(v.topic, v.passo), pct = pctVoz(v), ts = Date.now();
  const meta = { id: `${k}:${ts}`, topic: v.topic, pid: ps.id, ts, d: hoje(), dur: Math.round(v.dur), pct, tam: v.blob.size };
  try { await transacao('readwrite', (m, a) => { m.put(meta); a.put(v.blob, meta.id); }); }
  catch (e) {
    v.estado = 'avaliar';
    alert('Não consegui salvar o áudio neste iPhone (pode faltar espaço em disco). Use “Baixar áudio” para não perder a gravação.'); return;
  }
  GRAVS.unshift(meta);
  const ant = S.voz[k] || { n: 0, best: 0 };
  S.voz[k] = { n: ant.n + 1, best: Math.max(ant.best, pct), last: pct, d: hoje() };
  // o que faltou vira um flashcard; se a explicação ficou completa, o cartão sai do baralho
  const ck = `voz:${k}`, faltou = ps.voz.pontos.filter((_, i) => !v.chk[i]);
  if (faltou.length) {
    S.extra[ck] = { topic: v.topic, f: `**Explique em voz alta:** ${ps.voz.pergunta}`, b: `**Da última vez faltou dizer:**\n${faltou.map(x => '• ' + x).join('\n')}` };
    S.cards[ck] = { box: 0, due: somaDias(hoje(), 1) };
  } else { delete S.extra[ck]; delete S.cards[ck]; }
  const lg = logHoje(); lg.voz = (lg.voz || 0) + 1; marcaDia(); salvar();
  if (VOZ === v) { URL.revokeObjectURL(v.url); VOZ = novaVoz(v.topic, v.passo); VOZ.salvou = { pct, faltou: faltou.length }; }
  render();
}

/* ---------- gravações salvas ---------- */
const nomeArquivoVoz = (topic, pid, d) => `explicacao-${topic}-${pid}-${d}.webm`;
function baixaBlob(blob, nome) {
  const a = document.createElement('a'), url = URL.createObjectURL(blob);
  a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function pegaAudio(id) {
  let b = null; try { b = await transacao('readonly', (m, a) => a.get(id)); } catch (e) {}
  if (!b) alert('Não encontrei o áudio desta gravação.');
  return b;
}
async function ouvirGravacao(id) {
  if (OUVINDO && OUVINDO.id === id) { fechaAudio(); render(); return; }
  const b = await pegaAudio(id); if (!b) return;
  fechaAudio(); OUVINDO = { id, url: URL.createObjectURL(b), tocar: true }; render();
}
async function baixarGravacao(id) {
  const g = GRAVS.find(x => x.id === id), b = await pegaAudio(id);
  if (g && b) baixaBlob(b, nomeArquivoVoz(g.topic, g.pid, g.d));
}
async function apagarGravacao(id) {
  if (!confirm('Apagar esta gravação? Não dá para desfazer.')) return;
  try { await transacao('readwrite', (m, a) => { m.delete(id); a.delete(id); }); } catch (e) { alert('Não consegui apagar a gravação.'); return; }
  if (OUVINDO && OUVINDO.id === id) fechaAudio();
  GRAVS = GRAVS.filter(x => x.id !== id); render();
}
const corPct = p => p >= 80 ? 'ok' : p >= 50 ? 'wa' : 'no';
function linhaGravacao(g, comTitulo) {
  const i = indicePasso(g.topic, g.pid), tit = i >= 0 ? TOPICS[g.topic].passos[i].titulo : 'Parte removida', h = new Date(g.ts);
  const aberta = OUVINDO && OUVINDO.id === g.id;
  return `<div class="grav"><div class="grow">${comTitulo ? `<b>${esc(tit)}</b>` : ''}<div class="mut">${br(g.d)} às ${pad(h.getHours())}:${pad(h.getMinutes())} · ${tempo(g.dur)}</div></div>
    <span class="tag ${corPct(g.pct)}">${g.pct}% dos pontos</span>
    <button class="btn sec sm" data-act="ouvirVoz" data-i="${esc(g.id)}">${aberta ? 'Fechar' : '▶ Ouvir'}</button>
    <button class="btn gh sm" data-act="baixarVoz" data-i="${esc(g.id)}">Baixar</button>
    <button class="btn gh sm" data-act="apagarVoz" data-i="${esc(g.id)}">Apagar</button>
    ${aberta ? `<audio controls ${OUVINDO.tocar ? 'autoplay' : ''} src="${OUVINDO.url}"></audio>` : ''}</div>`;
}

/* ---------- telas ---------- */
function telaVoz(tp) {
  if (!VOZ || VOZ.topic !== view.id) VOZ = novaVoz(view.id, view.passo);
  const v = VOZ, ps = tp.passos[v.passo], n = ps.voz.pontos.length;
  const partes = tp.passos.map((x, i) => {
    const st = S.voz[chaveVoz(view.id, i)];
    return `<button class="parte ${i === v.passo ? 'on' : ''}" data-act="parteVoz" data-i="${i}"><span class="num">${st ? '✔' : i + 1}</span><span class="grow">${esc(x.titulo)}</span>${st ? `<span class="tag ${corPct(st.best)}">${st.best}%</span>` : ''}</button>`;
  }).join('');
  let corpo;
  if (v.estado === 'pronto' || v.estado === 'pedindo') {
    const mics = MICS.length > 1 ? `<label class="campo">Microfone<select id="cfgMic"><option value="">Padrão do iPhone</option>${MICS.map((m, i) => `<option value="${esc(m.deviceId)}" ${S.cfg.mic === m.deviceId ? 'selected' : ''}>${esc(m.label || 'Microfone ' + (i + 1))}</option>`).join('')}</select></label>` : '';
    corpo = `
      ${v.salvou ? `<div class="aviso ${v.salvou.faltou ? 'wa' : 'ok'}">Gravação salva: você cobriu ${v.salvou.pct}% dos pontos. ${v.salvou.faltou ? `O que faltou (${v.salvou.faltou}) virou um flashcard para amanhã.` : 'Explicação completa!'}</div>` : ''}
      ${v.erro ? `<div class="aviso no" role="alert">${esc(v.erro)}</div>` : ''}
      <div class="gravador"><button class="mic" data-act="gravar" ${v.estado === 'pedindo' ? 'disabled' : ''} aria-label="Começar a gravar">🎙️</button>
        <div><b>${v.estado === 'pedindo' ? 'Abrindo o microfone…' : 'Toque para gravar'}</b><div class="mut">De 1 a 2 minutos bastam. Fale como se ensinasse um colega, sem ler.</div></div></div>
      ${mics}
      <details class="cola"><summary>Travou? Veja os pontos-chave</summary><ul>${ps.voz.pontos.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
  } else if (v.estado === 'gravando' || v.estado === 'pausado') {
    const g = v.estado === 'gravando';
    corpo = `<div class="gravador ativo"><span class="luz ${g ? '' : 'off'}"></span><div class="cron" id="vozTempo">${tempo(segVoz(v))}</div>
        <div class="nivel" id="vozNivel" aria-hidden="true">${'<i></i>'.repeat(14)}</div><b>${g ? 'Gravando' : 'Pausado'}</b></div>
      <div class="aviso wa" id="vozSilencio" hidden>Não estou ouvindo nada. Confira se o microfone está ligado e se é o certo.</div>
      <div class="row" style="margin-top:14px"><button class="btn ok" data-act="pararVoz">Terminar e avaliar</button>
        <button class="btn sec" data-act="pausarVoz">${g ? 'Pausar' : 'Continuar'}</button>
        <button class="btn gh" data-act="descartarVoz">Descartar</button></div>`;
  } else {
    corpo = `<h4 class="et">1. Ouça a sua explicação</h4><audio controls src="${v.url}"></audio>
      <h4 class="et">2. Marque o que você realmente explicou</h4>
      ${ps.voz.pontos.map((x, i) => `<label class="ck2"><input type="checkbox" data-vchk="${i}" ${v.chk[i] ? 'checked' : ''}> ${esc(x)}</label>`).join('')}
      <div class="row" style="margin:10px 0"><div class="bar grow"><i id="vozBarra" style="width:${pctVoz(v)}%;background:var(--ok)"></i></div><b id="vozPct">${Object.values(v.chk).filter(Boolean).length} de ${n}</b></div>
      <p class="mut">O que ficar sem marcar vira um flashcard para amanhã.</p>
      <div class="row"><button class="btn ok" data-act="salvarVoz">Salvar gravação</button>
        <button class="btn sec" data-act="regravarVoz">Gravar de novo</button>
        <button class="btn gh" data-act="baixarVozAtual">Baixar áudio</button></div>`;
  }
  const minhas = GRAVS.filter(g => g.topic === view.id && g.pid === ps.id);
  return `<div class="voz2"><div class="card partes"><h3>Escolha uma parte</h3>${partes}</div>
    <div><div class="card"><div class="prog">Sua missão</div><h3 class="missao">${esc(ps.voz.pergunta)}</h3>${corpo}</div>
      ${minhas.length ? `<div class="card" style="margin-top:14px"><h3>Suas gravações desta parte</h3>${minhas.map(g => linhaGravacao(g)).join('')}</div>` : ''}</div></div>`;
}

function telaGravacoes() {
  const partes = partesVoz(), feitas = partes.filter(p => p.st).length;
  // sugestão: primeiro partes de lições concluídas ainda não explicadas; depois a explicação mais fraca
  const prox = partes.find(p => !p.st && S.topics[p.topic] && S.topics[p.topic].lesson) || partes.find(p => !p.st)
    || partes.slice().sort((a, b) => a.st.best - b.st.best)[0];
  const grupos = topicosTodos().map(id => [id, GRAVS.filter(g => g.topic === id)]).filter(([, l]) => l.length);
  return `<h1>Minhas gravações</h1>
    <p class="sub">Explicar em voz alta mostra o que você já domina e onde ainda trava. Compare as gravações antigas com as novas para ouvir a sua evolução. É opcional: não conta para concluir os tópicos.</p>
    <div class="hero"><div class="card next"><h3>${prox.st ? 'Melhore esta explicação' : 'Próxima explicação'}</h3><p><b>${esc(prox.ps.titulo)}</b><br>${esc(TOPICS[prox.topic].titulo)}</p>
        <button class="btn" data-go="topic" data-id="${prox.topic}" data-tab="voz" data-passo="${prox.i}">🎙️ Gravar</button></div>
      <div class="card"><div class="big">${feitas}<span class="de">/${partes.length}</span></div><div class="sub" style="margin:2px 0 8px">partes já explicadas</div>
        <div class="bar"><i style="width:${100 * feitas / partes.length}%"></i></div></div></div>
    ${grupos.length ? grupos.map(([id, l]) => `<h2>${esc(TOPICS[id].titulo)}</h2><div class="card">${l.map(g => linhaGravacao(g, true)).join('')}</div>`).join('')
      : '<div class="card empty" style="margin-top:14px"><h3>Nenhuma gravação ainda</h3><p>Escolha uma parte da matéria, aperte o microfone e explique com suas palavras.</p></div>'}
    <p class="mut" style="margin-top:16px">Os áudios ficam só neste iPhone e não entram no “Salvar backup”. Para guardar um deles em outro lugar, use “Baixar”.</p>`;
}

/* ---------- ações (chamadas pelo toque geral em app.js); devolve true se tratou ---------- */
function acaoVoz(a, el) {
  if (a === 'gravar') iniciarGravacao();
  else if (a === 'pausarVoz') pausarGravacao();
  else if (a === 'pararVoz') pararGravacao();
  else if (a === 'descartarVoz' || a === 'regravarVoz') {
    if (!confirm('Descartar este áudio?')) return true;
    const { topic, passo } = VOZ; descartaVoz(); VOZ = novaVoz(topic, passo); render();
  }
  else if (a === 'parteVoz') {
    if (!podeSairDaVoz()) return true;
    view.passo = +el.dataset.i; VOZ = novaVoz(view.id, view.passo); render();
  }
  else if (a === 'salvarVoz') salvarGravacao();
  else if (a === 'baixarVozAtual') baixaBlob(VOZ.blob, nomeArquivoVoz(VOZ.topic, TOPICS[VOZ.topic].passos[VOZ.passo].id, hoje()));
  else if (a === 'ouvirVoz') ouvirGravacao(el.dataset.i);
  else if (a === 'baixarVoz') baixarGravacao(el.dataset.i);
  else if (a === 'apagarVoz') apagarGravacao(el.dataset.i);
  else return false;
  return true;
}
document.addEventListener('change', e => {
  if (e.target.id === 'cfgMic') { S.cfg.mic = e.target.value; salvar(); }
  // atualiza só o contador: redesenhar a tela interromperia o áudio que está tocando
  if (e.target.dataset && e.target.dataset.vchk !== undefined && VOZ) {
    VOZ.chk[e.target.dataset.vchk] = e.target.checked;
    const feitos = Object.values(VOZ.chk).filter(Boolean).length;
    $('#vozBarra').style.width = pctVoz(VOZ) + '%';
    $('#vozPct').textContent = `${feitos} de ${TOPICS[VOZ.topic].passos[VOZ.passo].voz.pontos.length}`;
  }
});
