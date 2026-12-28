/* ===== Curso de Inglês: trilha diária, conversa, prática, revisão e teste de nível =====
   O objetivo é conversar. Cada aula tem três passos curtos: Aula (entender), Conversa (responder e falar)
   e Pratique (fixar). A trilha diz o que fazer hoje, no tempo que a pessoa escolheu.
   O conteúdo vem de conteudo/ingles.js (montado de cursos/ingles/ por ferramentas/montar-ingles.js) e os sons de audio/en/.
   Fica fora do simulado e das metas do concurso; estudar inglês conta na sequência de dias.
   S.ing guarda: feitas (melhor % da prática), vistas (aula lida), conv (conversa feita), disp (dispensada pelo teste de nível),
   cards (revisão espaçada das palavras), log (passos e revisões por dia), plano (dias da semana e minutos), nivelado. */
let ING = { aba: 'aula', ex: null, rev: null, grav: null, cv: null, teste: null };
const ingS = () => { const s = S.ing = S.ing || {}; for (const k of ['feitas', 'vistas', 'cards', 'conv', 'disp', 'log']) s[k] = s[k] || {}; s.plano = s.plano || { dias: [1, 2, 3, 4, 5], min: 15 }; s.desde = s.desde || hoje(); return s; };
const ingTokens = s => (s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) || []).map(t => t.replace(/’/g, "'").toLowerCase());
const ingChave = t => ingTokens(t).length === 1 && /^[\w' -]+$/.test(t.trim()) ? ingTokens(t)[0] : t.trim();
const ingIdSom = t => INGLES.som[ingChave(t)];
const ingLicoes = () => INGLES.niveis.flatMap(n => n.licoes);
const L_ALT = ['A', 'B', 'C', 'D', 'E'];

/* ---------- trilha: cada aula tem 3 passos ---------- */
const MIN_PASSO = { aula: 6, conversa: 5, pratica: 5 };
const ingFeita = id => ingS().feitas[id] >= 70;
const ingPassos = id => { const s = ingS(); return [['aula', !!s.vistas[id]], ['conversa', !!s.conv[id]], ['pratica', ingFeita(id)]]; };
const ingAtiva = id => !ingFeita(id) && !ingS().disp[id];
function ingProximos(n) {
  const out = [];
  for (const id of ingLicoes()) if (ingAtiva(id)) for (const [p, ok] of ingPassos(id)) if (!ok && out.length < n) out.push({ id, passo: p });
  return out;
}
const ingProximo = () => ingProximos(1)[0] || null;
function ingAnota(tipo) { const s = ingS(), d = hoje(), l = s.log[d] = s.log[d] || { p: 0, r: 0 }; l[tipo]++; marcaDia(); salvar(); }
const ingPassosDia = () => Math.max(1, Math.round(ingS().plano.min / 6));
function ingRestantes() { let n = 0; for (const id of ingLicoes()) if (ingAtiva(id)) n += ingPassos(id).filter(x => !x[1]).length; return n; }
/* data em que cada nível termina, no ritmo do plano (dias marcados × passos por dia) */
function ingProjecao() {
  const s = ingS(), por = ingPassosDia(), fim = {}, feitosHoje = (s.log[hoje()] || {}).p || 0;
  if (!s.plano.dias.length) return null;
  let d = hoje(), cap = s.plano.dias.includes(parse(d).getDay()) ? Math.max(0, por - feitosHoje) : 0, guard = 0;
  for (const n of INGLES.niveis) {
    let falta = n.licoes.filter(ingAtiva).reduce((a, id) => a + ingPassos(id).filter(x => !x[1]).length, 0);
    while (falta > 0 && guard++ < 4000) { const u = Math.min(cap, falta); falta -= u; cap -= u; if (falta > 0) { do d = somaDias(d, 1); while (!s.plano.dias.includes(parse(d).getDay())); cap = por; } }
    fim[n.id] = n.licoes.some(ingAtiva) ? d : null;
  }
  return fim;
}

/* ---------- som ---------- */
let ingTocando = null, ingFila = [];
function ingToca(id, lento, depois) {
  if (!id) return;
  if (ingTocando) { ingTocando.onended = null; ingTocando.pause(); }
  const a = ingTocando = new Audio(`audio/en/${id}.mp3`);
  a.preservesPitch = true; a.playbackRate = lento ? 0.7 : 1; a.onended = depois || null; a.play().catch(() => {});
}
function ingTocaLista(ids) { ingFila = ids.slice(); const vai = () => { const id = ingFila.shift(); if (id) ingToca(id, false, () => setTimeout(vai, 350)); }; vai(); }
const ingBotoes = (t, rot = 'Ouvir') => { const id = ingIdSom(t); return id ? `<button type="button" class="som" data-som="${id}" aria-label="${rot}: ${esc(t)}" title="Ouvir">🔊</button><button type="button" class="som lento" data-som="${id}" data-lento="1" aria-label="Ouvir devagar: ${esc(t)}" title="Ouvir devagar">🐢</button>` : ''; };

/* ---------- ouvido: o programa entende o que você falou (whisper.cpp, sem internet) ---------- */
let ingOuve = false;
if (window.ouvido) window.ouvido.pronto().then(v => { ingOuve = !!v; if (view.name === 'ingles') ingRedesenha(); }).catch(() => {});
async function ingWav16(blob) {
  const ctx = new AudioContext(), dec = await ctx.decodeAudioData(await blob.arrayBuffer()); ctx.close();
  const off = new OfflineAudioContext(1, Math.ceil(dec.duration * 16000), 16000), src = off.createBufferSource();
  src.buffer = dec; src.connect(off.destination); src.start(); const pcm = (await off.startRendering()).getChannelData(0);
  const b = new DataView(new ArrayBuffer(44 + pcm.length * 2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, pcm.length * 2, true);
  pcm.forEach((v, i) => b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return b.buffer;
}
/* trocável nos testes */
let ingTranscreve = async blob => { const r = await window.ouvido.transcreve(await ingWav16(blob)); if (r.erro) throw new Error(r.erro); return r.texto; };
const NUM_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DEZ_EN = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function ingNumero(n) {
  if (n < 20) return NUM_EN[n]; if (n < 100) return DEZ_EN[Math.floor(n / 10)] + (n % 10 ? ' ' + NUM_EN[n % 10] : '');
  if (n < 1000) return NUM_EN[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + ingNumero(n % 100) : '');
  if (n >= 1900 && n < 2000) return ingNumero(Math.floor(n / 100)) + ' ' + ingNumero(n % 100);
  if (n < 10000) return ingNumero(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + ingNumero(n % 1000) : ''); return String(n);
}
const CONTRAI = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "he's": 'he is', "she's": 'she is', "it's": 'it is', "that's": 'that is', "there's": 'there is', "what's": 'what is',
  "i've": 'i have', "we've": 'we have', "you've": 'you have', "i'll": 'i will', "we'll": 'we will', "you'll": 'you will', "he'll": 'he will', "i'd": 'i would', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
  "can't": 'can not', "cannot": 'can not', "won't": 'will not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
  "wouldn't": 'would not', "shouldn't": 'should not', "mustn't": 'must not', "let's": 'let us', "o'clock": 'oclock', ok: 'okay', mr: 'mister', ms: 'miss', gonna: 'going to', wanna: 'want to' };
const ingPalavras = s => s.toLowerCase().replace(/[’]/g, "'").replace(/(\d)[,.](?=\d{3}\b)/g, '$1').replace(/\d+/g, d => ' ' + ingNumero(+d) + ' ').replace(/-/g, ' ')
  .replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean).flatMap(w => (CONTRAI[w] || CONTRAI[w.replace(/'s$/, '')] && w || w).split(' ')).map(w => w.replace(/'s$/, '').replace(/'/g, ''));
/* quantas palavras esperadas apareceram, na ordem (maior subsequência comum) */
function ingCompara(esperado, ouvido) {
  const e = esperado.split(/\s+/).filter(x => ingPalavras(x).length), ex = e.map(ingPalavras), o = ingPalavras(ouvido);
  const ep = ex.flat(), dono = ex.flatMap((x, i) => x.map(() => i)), m = ep.length, n = o.length, T = [...Array(m + 1)].map(() => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) T[i][j] = ep[i] === o[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const ok = new Array(m).fill(false); for (let i = 0, j = 0; i < m && j < n;) { if (ep[i] === o[j]) { ok[i] = true; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  const palOk = e.map((w, i) => ok.filter((x, k) => dono[k] === i).every(Boolean));
  return { pct: m ? Math.round(100 * ok.filter(Boolean).length / m) : 0, palavras: e.map((w, i) => [w, palOk[i]]), ouvido };
}
function ingResultadoFala(c) {
  if (!c) return '';
  const msg = c.pct >= 80 ? ['ok', '🎉 Muito bem! Deu para entender tudo.'] : c.pct >= 50 ? ['wa', 'Quase! Repita as palavras em vermelho, ouvindo o modelo.'] : ['no', 'Não deu para entender bem. Ouça o modelo devagar (🐢) e tente de novo.'];
  return `<div class="fala ${msg[0]}" role="status"><div><b>${c.pct}%</b> ${msg[1]}</div>
    <div class="fala-p">${c.palavras.map(([w, ok]) => `<span class="${ok ? 'ok' : 'no'}">${esc(w)}</span>`).join(' ')}</div>
    <div class="mut">O programa ouviu: “${esc(c.ouvido || '…')}”</div></div>`;
}

/* ---------- grave e compare ---------- */
const ingAlvos = {};
function ingSoltaGravacao() {
  const g = ING.grav; if (!g) return;
  if (g.rec && g.rec.state !== 'inactive') { g.rec.onstop = null; g.rec.stop(); }
  if (g.stream) g.stream.getTracks().forEach(t => t.stop());
  clearTimeout(g.limite); if (g.url) URL.revokeObjectURL(g.url); ING.grav = null;
}
async function ingGrava(k) {
  const g = ING.grav;
  if (g && g.k === k && g.estado === 'gravando') { g.rec.stop(); return; }
  ingSoltaGravacao();
  const n = ING.grav = { k, estado: 'pedindo' }; ingRedesenha();
  try {
    const audio = { echoCancellation: true, noiseSuppression: true }; if (S.cfg.mic) audio.deviceId = { ideal: S.cfg.mic };
    n.stream = await navigator.mediaDevices.getUserMedia({ audio });
    if (ING.grav !== n) { n.stream.getTracks().forEach(t => t.stop()); return; }
    const partes = []; n.rec = new MediaRecorder(n.stream);
    n.rec.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
    n.rec.onstop = async () => {
      n.stream.getTracks().forEach(t => t.stop()); clearTimeout(n.limite);
      const blob = new Blob(partes, { type: n.rec.mimeType }); n.url = URL.createObjectURL(blob);
      if (ingOuve && ingAlvos[k]) {
        n.estado = 'ouvindo'; if (ING.grav === n) ingRedesenha();
        try { n.ouvido = await ingTranscreve(blob); } catch (e) { n.ouvido = null; n.falhou = true; }
        if (ING.grav !== n) return;
        if (n.ouvido !== null) { const alvo = ingAlvos[k]; n.cmp = Array.isArray(alvo) ? null : ingCompara(alvo, n.ouvido); if (ingDepois[k]) ingDepois[k](n.ouvido); }
      }
      n.estado = 'pronta'; if (ING.grav === n) ingRedesenha();
    };
    n.rec.start(); n.estado = 'gravando'; n.limite = setTimeout(() => n.rec.state === 'recording' && n.rec.stop(), 15000); ingRedesenha();
  } catch (e) { if (ING.grav === n) { n.estado = 'erro'; ingRedesenha(); } }
}
function ingRedesenha() { const y = window.scrollY; render(); window.scrollTo(0, y); }
const ingDepois = {};
function ingGravador(k, frase, rotulo) {
  ingAlvos[k] = frase;
  const g = ING.grav && ING.grav.k === k ? ING.grav : null;
  const rot = !g ? (rotulo || (ingOuve ? '🎙️ Fale e confira' : '🎙️ Grave você')) : g.estado === 'gravando' ? '⏹ Parei de falar' : g.estado === 'pedindo' ? 'Abrindo o microfone…' : g.estado === 'ouvindo' ? 'Entendendo o que você disse…' : '🎙️ Falar de novo';
  return `<span class="grav"><button type="button" class="btn gh sm ${g && g.estado === 'gravando' ? 'rec' : ''}" data-ia="grava" data-k="${k}" ${g && (g.estado === 'pedindo' || g.estado === 'ouvindo') ? 'disabled' : ''}>${rot}</button>
    ${g && g.estado === 'pronta' ? `<button type="button" class="btn gh sm" data-ia="minha">▶ Minha voz</button>${Array.isArray(frase) ? '' : `<button type="button" class="btn gh sm" data-som="${ingIdSom(frase)}">▶ Voz modelo</button>`}` : ''}
    ${g && g.estado === 'gravando' ? '<span class="mut">Falando… toque em "Parei de falar" ao terminar.</span>' : ''}
    ${g && g.estado === 'pronta' && g.falhou ? '<span class="mut">Não consegui entender a gravação. Tente de novo.</span>' : ''}
    ${g && g.estado === 'pronta' && g.cmp ? ingResultadoFala(g.cmp) : ''}
    ${g && g.estado === 'erro' ? '<span class="mut">Não consegui usar o microfone. Permita o microfone em Ajustes e tente de novo.</span>' : ''}</span>`;
}

/* ---------- página do curso: hoje, plano e trilha ---------- */
const DIAS_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const ROT_PASSO = { aula: '📖 Aula', conversa: '💬 Conversa', pratica: '✏️ Pratique' };
function ingCardHoje() {
  const s = ingS(), pend = ingPendentes().length, feitos = (s.log[hoje()] || {}).p || 0, meta = ingPassosDia(), prox = ingProximos(meta), px = prox[0];
  const hojePlano = s.plano.dias.includes(parse(hoje()).getDay()), cumpriu = feitos >= meta && !pend;
  const itens = [];
  if (pend || (s.log[hoje()] || {}).r) itens.push(`<li class="${pend ? '' : 'ok'}">${pend ? '○' : '✔'} Revisar palavras ${pend ? `· ${pend} hoje · ${Math.max(1, Math.round(pend * 8 / 60))} min` : ''}</li>`);
  for (let k = 0; k < meta; k++) itens.push(`<li class="${k < feitos ? 'ok' : ''}">${k < feitos ? '✔' : '○'} ${k < feitos ? 'Passo da trilha feito' : prox[k - feitos] ? `${ROT_PASSO[prox[k - feitos].passo]}: ${esc(INGLES.licoes[prox[k - feitos].id].titulo)} · ${MIN_PASSO[prox[k - feitos].passo]} min` : 'Curso concluído'}</li>`);
  const botao = pend ? '<button class="btn gr" data-ia="revisar">Começar pela revisão →</button>'
    : px ? `<button class="btn gr" data-ia="irPasso" data-k="${px.id}" data-p="${px.passo}">${cumpriu ? 'Adiantar mais um passo' : 'Começar →'}</button>` : '';
  return `<div class="card next ing-hoje"><h3>${cumpriu ? '✔ Inglês de hoje feito' : `Inglês de hoje · cerca de ${s.plano.min} min`}</h3>
    <p>${cumpriu ? 'Meta cumprida. Volte amanhã: pouco todo dia rende mais que muito de vez em quando.' : hojePlano ? 'Faça na ordem. Cada passo é curto e termina falando.' : 'Hoje não está no seu plano. Se quiser, adiante um passo.'}</p>
    <ul class="ing-lista">${itens.join('')}</ul>${botao}</div>`;
}
function ingSemana() {
  const s = ingS(), d0 = somaDias(hoje(), -((parse(hoje()).getDay() + 6) % 7)); let out = '';
  for (let i = 0; i < 7; i++) {
    const d = somaDias(d0, i), dw = parse(d).getDay(), fez = s.log[d] && (s.log[d].p || s.log[d].r), plano = s.plano.dias.includes(dw) && d >= s.desde, passou = d < hoje();
    const st = fez ? 'fez' : d === hoje() ? 'hoje' : plano ? (passou ? 'faltou' : 'plano') : 'livre';
    out += `<div class="ing-dia ${st}" title="${br(d)}"><b>${DIAS_CURTO[dw]}</b><span>${fez ? '✔' : st === 'faltou' ? '·' : st === 'livre' ? '–' : '○'}</span></div>`;
  }
  const fezSem = [...Array(7)].filter((x, i) => { const l = s.log[somaDias(d0, i)]; return l && (l.p || l.r); }).length, alvo = s.plano.dias.length;
  return `<div class="ing-semana">${out}</div><p class="mut" style="margin:6px 0 0">Esta semana: <b>${fezSem} de ${alvo}</b> dia${alvo === 1 ? '' : 's'} do plano.</p>`;
}
function ingCardPlano() {
  const s = ingS(), pj = ingProjecao();
  return `<div class="card"><h3>Seu plano</h3>
    <div class="jts ing-dias" role="group" aria-label="Dias da semana">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" class="jt ${s.plano.dias.includes(d) ? 'on' : ''}" data-ia="dia" data-k="${d}" aria-pressed="${s.plano.dias.includes(d)}">${DIAS_CURTO[d]}</button>`).join('')}</div>
    <div class="jts" role="group" aria-label="Minutos por dia">${[10, 15, 20, 30].map(m => `<button type="button" class="jt ${s.plano.min === m ? 'on' : ''}" data-ia="min" data-k="${m}" aria-pressed="${s.plano.min === m}">${m} min</button>`).join('')}</div>
    ${ingSemana()}
    ${pj ? `<div class="ing-proj">${INGLES.niveis.map(n => `<div><span class="tag ${pj[n.id] ? '' : 'ok'}">${n.id}</span> ${pj[n.id] ? `até <b>${br(pj[n.id])}</b>` : 'feito'}</div>`).join('')}</div>
      <p class="mut" style="margin:6px 0 0">Datas no ritmo do plano. Até a prova do TJSP (14/03/2027), 10 a 15 minutos bastam: o concurso vem primeiro.</p>` : '<p class="mut">Marque pelo menos um dia.</p>'}</div>`;
}
function telaIngles() {
  if (ING.teste) return ingTelaTeste();
  if (ING.rev) return ingTelaRevisao();
  if (view.id && INGLES.licoes[view.id]) return ingTelaAula(view.id);
  const s = ingS(), todas = ingLicoes(), feitas = todas.filter(ingFeita).length, px = ingProximo();
  const chip = id => ingFeita(id) ? `<span class="tag ok">concluída · ${s.feitas[id]}%</span>` : s.disp[id] ? '<span class="tag cl">já sabe (teste)</span>' : s.vistas[id] ? '<span class="tag wa">em andamento</span>' : '<span class="tag">nova</span>';
  const bolinhas = id => `<span class="ing-bol" aria-hidden="true">${ingPassos(id).map(([p, ok]) => `<i class="${ok || ingFeita(id) ? 'ok' : ''}" title="${ROT_PASSO[p]}"></i>`).join('')}</span>`;
  return `<h1>Inglês para conversar</h1>
    <p class="sub">Uma trilha curta por dia: entender, responder numa conversa e fixar. Cada palavra tem o som e a pronúncia escrita do jeito que se fala. Fica fora do simulado e das metas do concurso.</p>
    <div class="ing-topo">${ingCardHoje()}${ingCardPlano()}</div>
    ${!s.nivelado && !feitas ? `<div class="card ing-teste" style="margin-top:14px"><div><h3>Já sabe um pouco de inglês?</h3><p class="sub" style="margin:0">Faça o teste de nível (cerca de 5 minutos) e pule o que você já domina.</p></div><button class="btn" data-ia="teste">Fazer o teste</button><button class="btn gh" data-ia="semTeste">Começar do zero</button></div>` : ''}
    <div class="row" style="margin-top:14px"><span class="mut">${feitas} de ${todas.length} aulas concluídas</span><span style="flex:1"></span>${s.nivelado ? '<button class="btn gh sm" data-ia="teste">Refazer o teste de nível</button>' : ''}</div>
    ${INGLES.niveis.map(n => `<div class="bloco card" style="margin-top:10px"><div class="hd"><h2 style="margin:0">${esc(n.id)} · ${esc(n.nome)}</h2><span class="tag cl">${n.licoes.filter(ingFeita).length}/${n.licoes.length}</span></div>
      <p class="sub" style="margin:0 0 6px">${esc(n.desc)}</p>
      ${n.licoes.map(id => `<button class="topic av ${px && px.id === id ? 'agora' : ''}" data-go="ingles" data-id="${id}"><span class="nm">${px && px.id === id ? '👉 ' : ''}${esc(INGLES.licoes[id].titulo)}</span>${bolinhas(id)}${chip(id)}</button>`).join('')}</div>`).join('')}`;
}

/* ---------- aula ---------- */
function ingTelaAula(id) {
  const L = INGLES.licoes[id], todas = ingLicoes(), prox = todas[todas.indexOf(id) + 1], s = ingS();
  if (ING.aba === 'aula' && !s.vistas[id]) { s.vistas[id] = true; ingAnota('p'); }
  const tab = (k, n, rot) => { const ok = ingPassos(id).find(x => x[0] === k)[1]; return `<button class="tab ${ING.aba === k ? 'on' : ''}" data-ia="aba" data-k="${k}">${n} · ${rot}${ok ? ' ✔' : ''}</button>`; };
  const topo = `<button class="back" data-go="ingles">← Curso de inglês</button><h1>${esc(L.titulo)}</h1><p class="sub"><span class="tag">${esc(L.nivel)}</span> ${esc(L.obj)}</p>
    <div class="tabs">${tab('aula', 1, 'Aula')}${tab('conversa', 2, 'Conversa')}${tab('pratica', 3, 'Pratique')}</div>`;
  if (ING.aba === 'pratica') return topo + ingTelaPratica(id, prox);
  if (ING.aba === 'conversa') return topo + ingTelaConversa(id);
  return topo + `<div class="row" style="margin:-4px 0 12px"><span class="mut">Já sabe isto?</span><button class="btn gh sm" data-ia="aba" data-k="pratica">Ir direto para o teste da aula</button></div>
    <div class="card lesson ing">${L.html}</div>
    <div class="card ing" style="margin-top:14px"><h3>Palavras da aula</h3><p class="mut">🔊 ouve · 🐢 ouve devagar · a parte em MAIÚSCULAS é a mais forte.</p>
      <div class="rolar"><table class="tab ing-pal"><tr><th></th><th>Inglês</th><th>Como se fala</th><th>Português</th></tr>
      ${L.palavras.map(([en, pt, pr]) => `<tr><td class="sons">${ingBotoes(en)}</td><td><b>${esc(en)}</b></td><td class="pron">${esc(pr)}</td><td>${esc(pt)}</td></tr>`).join('')}</table></div></div>
    <div class="card ing" style="margin-top:14px"><h3>Frases para falar</h3><p class="mut">Ouça, repita em voz alta e grave para comparar com a voz modelo.</p>
      ${L.frases.map(([en, pt, pr], i) => `<div class="frase"><div class="sons">${ingBotoes(en)}</div><div class="fr-t"><b>${esc(en)}</b><span class="pron">${esc(pr)}</span><span class="mut">${esc(pt)}</span>${ingGravador('f' + i, en)}</div></div>`).join('')}</div>
    <div class="row" style="margin-top:14px"><button class="btn" data-ia="aba" data-k="conversa">Agora a conversa →</button></div>`;
}

/* ---------- conversa: ouvir, escolher a resposta e falar ---------- */
function ingMontaConversa(id) {
  const L = INGLES.licoes[id], nivel = INGLES.niveis.find(n => n.id === L.nivel);
  const banco = nivel.licoes.filter(x => x !== id).flatMap(x => INGLES.licoes[x].conversa.filter(c => c[0] === 'B').map(c => c[1]));
  const vezes = L.conversa.map((c, i) => c[0] === 'B' ? i : -1).filter(i => i >= 0);
  return { id, vezes, k: 0, alts: vezes.map(i => embaralha([L.conversa[i][1], ...ingSorteia(banco.filter(b => b !== L.conversa[i][1]), 2)])), resp: {}, falou: {}, naoEntendeu: null };
}
function ingBolha(c, i, traduz) {
  const [q, en, pt, pr] = c;
  return `<div class="bolha ${q === 'B' ? 'eu' : ''}"><span class="quem">${q === 'B' ? 'Você' : 'Outra pessoa'}</span><div class="bt"><div>${ingBotoes(en)}<b>${esc(en)}</b></div><span class="pron">${esc(pr)}</span>
    <details ${traduz ? 'open' : ''}><summary>tradução</summary>${esc(pt)}</details></div></div>`;
}
function ingTelaConversa(id) {
  const L = INGLES.licoes[id], C = ING.cv && ING.cv.id === id ? ING.cv : (ING.cv = ingMontaConversa(id));
  const fim = C.k >= C.vezes.length, ate = fim ? L.conversa.length : C.vezes[C.k];
  const hist = L.conversa.slice(0, ate).map((c, i) => ingBolha(c, i)).join('');
  let vez = '';
  if (!fim) {
    const i = C.vezes[C.k], certa = L.conversa[i][1], r = C.resp[C.k];
    const kv = 'cvv' + C.k;
    if (ingOuve && r === undefined) {
      ingDepois[kv] = texto => {
        const notas = C.alts[C.k].map(a => ingCompara(a, texto)), melhor = notas.reduce((b, x, j) => x.pct > notas[b].pct ? j : b, 0);
        if (notas[melhor].pct < 50) { C.naoEntendeu = texto; return; }
        C.naoEntendeu = null; C.resp[C.k] = melhor; C.falou[C.k] = notas[melhor];
        ingToca(ingIdSom(certa));
      };
    }
    const falouCerto = C.falou[C.k] && C.alts[C.k][r] === certa && C.falou[C.k].pct >= 70;
    vez = `<div class="card ing vez"><h3>Sua vez: o que você responde?</h3>
      ${ingOuve && r === undefined ? `<p class="mut" style="margin:0 0 8px">Escolha uma resposta e <b>diga em voz alta</b>. O programa entende e confere. Se preferir, toque nela.</p>
        <div class="row" style="margin-bottom:10px">${ingGravador(kv, C.alts[C.k], '🎙️ Responder falando')}</div>
        ${C.naoEntendeu !== undefined && C.naoEntendeu !== null ? `<div class="aviso wa" role="status">Não reconheci nenhuma das respostas. O programa ouviu: “${esc(C.naoEntendeu)}”. Fale de novo, mais devagar.</div>` : ''}` : ''}
      ${C.alts[C.k].map((a, j) => `<button class="alt ${r === undefined ? '' : a === certa ? 'right' : j === r ? 'wrong' : ''}" data-ia="cvAlt" data-k="${j}" ${r === undefined ? '' : 'disabled'}><span class="l">${L_ALT[j]}</span><span class="t">${esc(a)}</span></button>`).join('')}
      ${r === undefined ? '' : `<div class="aviso ${C.alts[C.k][r] === certa ? 'ok' : 'wa'}" role="status">${C.alts[C.k][r] === certa ? '<b>Isso!</b>' : '<b>Melhor assim:</b>'} ${esc(certa)} <span class="mut">(${esc(L.conversa[i][2])})</span></div>
        ${falouCerto ? ingResultadoFala(C.falou[C.k]) : `<p style="margin:12px 0 4px"><b>Agora diga em voz alta</b>, como se estivesse conversando:</p>
        <div class="ex-en">${ingBotoes(certa)}<b>${esc(certa)}</b><span class="pron">${esc(L.conversa[i][3])}</span></div>
        ${ingGravador('cv' + C.k, certa)}`}
        <div class="row" style="margin-top:12px"><button class="btn" data-ia="cvProx">Continuar a conversa →</button></div>`}</div>`;
  }
  return `<p class="sub" style="margin-top:0">🎬 ${esc(L.cena)}</p><div class="conversa">${hist}</div>${vez}
    ${fim ? `<div class="card ses-fim"><div class="ses-emoji" aria-hidden="true">💬</div><h2>Conversa completa!</h2><p>Ouça a conversa inteira mais uma vez, repetindo a sua parte.</p>
      <div class="row" style="justify-content:center"><button class="btn gh" data-ia="cvTudo">🔊 Ouvir a conversa inteira</button><button class="btn gh" data-ia="cvDeNovo">Fazer de novo</button><button class="btn" data-ia="aba" data-k="pratica">Agora pratique →</button></div></div>` : ''}`;
}

/* ---------- prática ---------- */
const ingSorteia = (a, n) => embaralha(a).slice(0, n);
function ingOpcoes(certa, banco) { return embaralha([certa, ...ingSorteia([...new Set(banco)].filter(x => x !== certa), 3)]); }
function ingMontaPratica(id) {
  const L = INGLES.licoes[id], outras = ingLicoes().filter(x => INGLES.licoes[x].nivel === L.nivel && x !== id).flatMap(x => INGLES.licoes[x].palavras);
  const pts = [...L.palavras, ...outras].map(p => p[1]), ens = [...L.palavras, ...outras].map(p => p[0]);
  const pal = embaralha(L.palavras.map((p, i) => i)), itens = [];
  const tira = () => L.palavras[pal.length ? pal.pop() : Math.floor(Math.random() * L.palavras.length)];
  for (let k = 0; k < 2; k++) { const p = tira(); itens.push({ t: 'ouv', en: p[0], pr: p[2], certa: p[1], alts: ingOpcoes(p[1], pts) }); }
  { const p = tira(); itens.push({ t: 'sig', en: p[0], pr: p[2], certa: p[1], alts: ingOpcoes(p[1], pts) }); }
  { const p = tira(); itens.push({ t: 'inv', pt: p[1], certa: p[0], pr: p[2], alts: ingOpcoes(p[0], ens) }); }
  if (L.nivel !== 'A1') { const p = tira(); itens.push({ t: 'esc', en: p[0], pr: p[2], pt: p[1] }); }
  const fr = ingSorteia(L.frases, 3);
  fr.slice(0, 2).forEach(([en, pt, pr]) => itens.push({ t: 'mon', en, pt, pr, pecas: embaralha(en.split(' ')), usadas: [] }));
  if (ingOuve && fr[2]) { const [en, pt, pr] = fr[2]; itens.push({ t: 'fal', en, pt, pr }); }
  const mistura = embaralha(itens);
  L.questoes.forEach((q, i) => mistura.splice(Math.min(mistura.length, 2 + i * 3), 0, { t: 'q', i }));
  return { id, itens: mistura, pos: 0, acertos: 0 };
}
const ingLimpa = s => s.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
function ingTelaPratica(id, prox) {
  const E = ING.ex && ING.ex.id === id ? ING.ex : (ING.ex = ingMontaPratica(id)), n = E.itens.length;
  if (E.pos >= n) {
    const pct = Math.round(100 * E.acertos / n), s = ingS(), antes = ingFeita(id);
    if (!E.salvo) { E.salvo = true; s.feitas[id] = Math.max(s.feitas[id] || 0, pct); if (!antes && ingFeita(id)) ingAnota('p'); else { marcaDia(); salvar(); } }
    const ok = pct >= 70, px = ingProximo();
    return `<div class="card ses-fim"><div class="ses-emoji" aria-hidden="true">${ok ? '🎉' : '💪'}</div><h2>${E.acertos} de ${n} (${pct}%)</h2>
      <p>${ok ? 'Aula concluída! As palavras dela entram na sua revisão.' : 'Com 70% a aula fica concluída. Ouça de novo as palavras da aula e tente outra vez.'}</p>
      <div class="row" style="justify-content:center"><button class="btn ${ok ? 'gh' : ''}" data-ia="refazer">Praticar de novo</button><button class="btn gh" data-ia="aba" data-k="aula">Rever a aula</button>${ok && px ? `<button class="btn" data-ia="irPasso" data-k="${px.id}" data-p="${px.passo}">Próximo passo da trilha →</button>` : ''}<button class="btn gh" data-go="ingles">Voltar ao curso</button></div></div>`;
  }
  const it = E.itens[E.pos], L = INGLES.licoes[id], fim = it.resp !== undefined;
  let corpo = '';
  const alts = (lista, certa) => lista.map((a, i) => `<button class="alt ${fim ? (a === certa ? 'right' : i === it.resp ? 'wrong' : '') : ''}" data-ia="alt" data-k="${i}" ${fim ? 'disabled' : ''}><span class="l">${L_ALT[i]}</span><span class="t">${esc(a)}</span></button>`).join('');
  if (it.t === 'sig') corpo = `<p>O que quer dizer?</p><div class="ex-en">${ingBotoes(it.en)}<b>${esc(it.en)}</b><span class="pron">${esc(it.pr)}</span></div>${alts(it.alts, it.certa)}`;
  else if (it.t === 'inv') corpo = `<p>Como se diz em inglês: <b>${esc(it.pt)}</b>?</p>${alts(it.alts, it.certa)}${fim ? `<div class="ex-en">${ingBotoes(it.certa)}<span class="pron">${esc(it.pr)}</span></div>` : ''}`;
  else if (it.t === 'ouv') corpo = `<p>Ouça e escolha o que quer dizer.</p><div class="ex-en grande">${ingBotoes(it.en)}${fim ? `<b>${esc(it.en)}</b><span class="pron">${esc(it.pr)}</span>` : '<span class="mut">toque no 🔊 quantas vezes quiser</span>'}</div>${alts(it.alts, it.certa)}`;
  else if (it.t === 'esc') corpo = `<p>Ouça e escreva a palavra em inglês.</p><div class="ex-en grande">${ingBotoes(it.en)}${fim ? `<b>${esc(it.en)}</b><span class="pron">${esc(it.pr)}</span><span class="mut">${esc(it.pt)}</span>` : ''}</div>
      <form class="tr-form" data-ia-form="esc"><input class="tr-in" id="ingEsc" autocomplete="off" spellcheck="false" aria-label="A palavra que você ouviu" ${fim ? `disabled value="${esc(it.texto || '')}"` : ''}><button class="btn" ${fim ? 'disabled' : ''}>Conferir</button></form>`;
  else if (it.t === 'mon') corpo = `<p>Monte a frase em inglês: <b>${esc(it.pt)}</b></p>
      <div class="mon-linha" aria-label="Sua frase">${it.usadas.map((k, j) => `<button type="button" class="peca on" data-ia="tira" data-k="${j}" ${fim ? 'disabled' : ''}>${esc(it.pecas[k])}</button>`).join('') || '<span class="mut">Toque nas palavras abaixo, na ordem.</span>'}</div>
      <div class="mon-pecas">${it.pecas.map((p, k) => it.usadas.includes(k) ? '' : `<button type="button" class="peca" data-ia="poe" data-k="${k}" ${fim ? 'disabled' : ''}>${esc(p)}</button>`).join('')}</div>
      ${fim ? `<div class="ex-en">${ingBotoes(it.en)}<b>${esc(it.en)}</b><span class="pron">${esc(it.pr)}</span></div>` : `<div class="row"><button class="btn" data-ia="confMon" ${it.usadas.length ? '' : 'disabled'}>Conferir</button><button class="btn gh" data-ia="limpaMon">Apagar</button></div>`}`;
  else if (it.t === 'fal') {
    const kf = 'pf' + E.pos; ingDepois[kf] = texto => { const c = ingCompara(it.en, texto); it.cmp = c; it.resp = 0; it.ok = c.pct >= 70; if (it.ok) E.acertos++; };
    corpo = `<p>Diga em inglês, em voz alta: <b>${esc(it.pt)}</b></p>
      ${fim ? `${ingResultadoFala(it.cmp)}<div class="ex-en">${ingBotoes(it.en)}<b>${esc(it.en)}</b><span class="pron">${esc(it.pr)}</span></div>`
        : `<div class="row">${ingGravador(kf, [it.en], '🎙️ Falar')}<button class="btn gh sm" data-ia="dica">Ver a frase</button><button class="btn gh sm" data-ia="pulaFal">Não posso falar agora</button></div>${it.dica ? `<div class="ex-en">${ingBotoes(it.en)}<b>${esc(it.en)}</b><span class="pron">${esc(it.pr)}</span></div>` : ''}`}`;
  }
  else { const q = L.questoes[it.i]; corpo = `<div class="enun">${q.q}</div>${q.alts.map((a, i) => `<button class="alt ${fim ? (i === q.c ? 'right' : i === it.resp ? 'wrong' : '') : ''}" data-ia="alt" data-k="${i}" ${fim ? 'disabled' : ''}><span class="l">${L_ALT[i]}</span><span class="t">${a}</span></button>`).join('')}${fim ? `<p class="dica">${q.exp}</p>` : ''}`; }
  return `<div class="ses-topo"><div class="bar" role="progressbar" aria-label="Andamento da prática" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${E.pos}"><i style="width:${100 * E.pos / n}%"></i></div><span class="mut">${E.pos + 1} de ${n}</span></div>
    <div class="card q ing" style="margin-top:12px">${corpo}
    ${fim ? `<div class="aviso ${it.ok ? 'ok' : 'wa'}" role="status">${it.ok ? '<b>Isso mesmo!</b>' : `<b>Ainda não.</b>${it.t === 'q' || it.t === 'fal' ? '' : ` A resposta é <b>${esc(it.t === 'inv' || it.t === 'esc' || it.t === 'mon' ? it.en || it.certa : it.certa)}</b>.`}`}</div><div class="row" style="margin-top:12px"><button class="btn" data-ia="prox">Continuar →</button></div>` : ''}</div>`;
}
function ingResponde(it, ok) {
  it.ok = ok; if (ok) ING.ex.acertos++; if (it.resp === undefined) it.resp = -1;
  render(); const b = document.querySelector('[data-ia=prox]'); if (b) b.focus({ preventScroll: true });
  if (it.t === 'mon' || it.t === 'esc' || it.t === 'inv') ingToca(ingIdSom(it.en || it.certa));
}

/* ---------- teste de nível: 3 questões por nível; para no primeiro nível com menos de 2 acertos ---------- */
function ingMontaTeste() {
  const por = INGLES.niveis.map(n => ingSorteia(n.licoes.flatMap(id => INGLES.licoes[id].questoes.map((q, i) => ({ id, i }))), 3));
  return { por, nivel: 0, k: 0, acertos: 0, resp: undefined, fim: null };
}
function ingTelaTeste() {
  const T = ING.teste, NV = INGLES.niveis;
  if (T.fim !== null) {
    const nv = NV[T.fim], antes = NV.slice(0, T.fim).map(n => n.id).join(', ');
    return `<button class="back" data-ia="sairTeste">← Curso de inglês</button><h1>Teste de nível</h1>
      <div class="card ses-fim"><div class="ses-emoji" aria-hidden="true">🧭</div><h2>${nv ? `Comece no ${nv.id} · ${esc(nv.nome)}` : 'Você foi bem em todos os níveis!'}</h2>
      <p>${T.fim === 0 ? 'Vamos do começo, com calma: o A1 é rápido para quem já viu um pouco.' : nv ? `Marquei ${antes} como "já sabe". Essas aulas continuam abertas, se quiser revisar.` : 'Marquei todos os níveis como "já sabe". Use as aulas que quiser para revisar, a começar pelo inglês jurídico do C1.'}</p>
      <button class="btn" data-ia="sairTeste">Ver minha trilha →</button></div>`;
  }
  const { id, i } = T.por[T.nivel][T.k], q = INGLES.licoes[id].questoes[i], r = T.resp;
  return `<button class="back" data-ia="sairTeste">← Curso de inglês</button><h1>Teste de nível</h1>
    <p class="sub">Nível ${NV[T.nivel].id} · questão ${T.k + 1} de 3. Se não souber, escolha "Não sei": vale mais que chutar.</p>
    <div class="card q ing"><div class="enun">${q.q}</div>
      ${q.alts.map((a, j) => `<button class="alt ${r === undefined ? '' : j === q.c ? 'right' : j === r ? 'wrong' : ''}" data-ia="tsAlt" data-k="${j}" ${r === undefined ? '' : 'disabled'}><span class="l">${L_ALT[j]}</span><span class="t">${a}</span></button>`).join('')}
      ${r === undefined ? '<button class="btn gh sm" data-ia="tsAlt" data-k="-1">Não sei</button>' : `<div class="row" style="margin-top:10px"><button class="btn" data-ia="tsProx">Continuar →</button></div>`}</div>`;
}
function ingFimTeste(n) {
  const T = ING.teste, s = ingS(); T.fim = n; s.nivelado = true;
  INGLES.niveis.forEach((nv, k) => nv.licoes.forEach(id => { if (k < n) s.disp[id] = true; else delete s.disp[id]; }));
  salvar(); render(); window.scrollTo(0, 0);
}

/* ---------- revisão das palavras ---------- */
function ingBaralho() {
  const out = [];
  for (const id of ingLicoes()) if (ingFeita(id)) INGLES.licoes[id].palavras.forEach((p, i) => out.push({ k: `${id}:${i}`, en: p[0], pt: p[1], pr: p[2] }));
  return out;
}
const ingEstado = k => ingS().cards[k] || { box: 0, due: hoje() };
const ingPendentes = () => ingBaralho().filter(c => ingEstado(c.k).due <= hoje());
function ingTelaRevisao() {
  const R = ING.rev, c = R.fila.length && ingBaralho().find(x => x.k === R.fila[0]), px = ingProximo();
  if (!c) return `<button class="back" data-ia="sairRev">← Curso de inglês</button><h1>Revisão de palavras</h1><div class="card empty"><h3>🎉 Revisão de hoje concluída</h3><p>${R.feitas ? `Você revisou ${R.feitas} palavra${R.feitas > 1 ? 's' : ''}.` : 'Não há palavras para hoje.'}</p>
    <div class="row" style="justify-content:center">${px ? `<button class="btn" data-ia="irPasso" data-k="${px.id}" data-p="${px.passo}">Seguir a trilha →</button>` : ''}<button class="btn gh" data-ia="sairRev">Voltar ao curso</button></div></div>`;
  return `<button class="back" data-ia="sairRev">← Curso de inglês</button><h1>Revisão de palavras</h1><p class="sub">${R.fila.length} restante(s) hoje · caixa ${ingEstado(c.k).box + 1} de 6</p>
    <div class="card fc"><div class="ex-en grande">${ingBotoes(c.en)}<b>${esc(c.en)}</b></div>
      ${R.mostra ? `<div class="back"><span class="pron">${esc(c.pr)}</span><br><b>${esc(c.pt)}</b></div>` : '<p class="mut">Diga em voz alta o que significa. Depois toque.</p>'}</div>
    <div class="row" style="margin-top:14px;justify-content:center">${R.mostra ? '<button class="btn no" data-ia="revNao">✘ Não lembrei</button><button class="btn ok" data-ia="revSim">✔ Lembrei</button>' : '<button class="btn" data-ia="revVer">Mostrar resposta</button>'}</div>`;
}

/* ---------- cliques ---------- */
document.addEventListener('submit', e => {
  if (!e.target.dataset.iaForm) return; e.preventDefault();
  const it = ING.ex.itens[ING.ex.pos], v = $('#ingEsc').value; if (!ingLimpa(v)) return;
  it.texto = v; ingResponde(it, ingLimpa(v) === ingLimpa(it.en));
});
document.addEventListener('click', e => {
  const som = e.target.closest('[data-som]'); if (som) { ingFila = []; ingToca(som.dataset.som, !!som.dataset.lento); return; }
  const el = e.target.closest('[data-ia]'); if (!el || el.disabled) return;
  const a = el.dataset.ia, k = el.dataset.k, E = ING.ex, it = E && E.itens[E.pos], s = ingS();
  if (a === 'aba') { ING.aba = k; ING.ex = null; ING.cv = null; ingSoltaGravacao(); render(); window.scrollTo(0, 0); if (k === 'conversa') ingTocaPrimeiras(); }
  else if (a === 'irPasso') { go('ingles', k); ING.aba = el.dataset.p; render(); window.scrollTo(0, 0); if (ING.aba === 'conversa') ingTocaPrimeiras(); }
  else if (a === 'grava') ingGrava(k);
  else if (a === 'minha') { if (ING.grav && ING.grav.url) { if (ingTocando) ingTocando.pause(); (ingTocando = new Audio(ING.grav.url)).play(); } }
  else if (a === 'dia') { const d = +k, l = s.plano.dias; s.plano.dias = l.includes(d) ? l.filter(x => x !== d) : [...l, d].sort(); salvar(); ingRedesenha(); }
  else if (a === 'min') { s.plano.min = +k; salvar(); ingRedesenha(); }
  else if (a === 'teste') { ING.teste = ingMontaTeste(); render(); window.scrollTo(0, 0); }
  else if (a === 'semTeste') { s.nivelado = true; salvar(); render(); }
  else if (a === 'sairTeste') { ING.teste = null; render(); window.scrollTo(0, 0); }
  else if (a === 'tsAlt' && ING.teste.resp === undefined) { const T = ING.teste, { id, i } = T.por[T.nivel][T.k]; T.resp = +k; if (+k === INGLES.licoes[id].questoes[i].c) T.acertos++; ingRedesenha(); }
  else if (a === 'tsProx') {
    const T = ING.teste; T.resp = undefined; T.k++;
    if (T.k >= 3) { if (T.acertos < 2) return ingFimTeste(T.nivel); T.nivel++; T.k = 0; T.acertos = 0; if (T.nivel >= INGLES.niveis.length) return ingFimTeste(T.nivel); }
    render(); window.scrollTo(0, 0);
  }
  else if (a === 'cvAlt') { const C = ING.cv; if (C.resp[C.k] !== undefined) return; C.resp[C.k] = +k; ingRedesenha(); ingToca(ingIdSom(INGLES.licoes[C.id].conversa[C.vezes[C.k]][1])); }
  else if (a === 'cvProx') {
    const C = ING.cv, L = INGLES.licoes[C.id]; ingSoltaGravacao(); C.k++; C.naoEntendeu = null;
    if (C.k >= C.vezes.length && !s.conv[C.id]) { s.conv[C.id] = true; ingAnota('p'); }
    ingRedesenha();
    /* as falas da outra pessoa até a sua próxima vez tocam sozinhas, uma depois da outra */
    const de = C.vezes[C.k - 1] + 1, ate = C.k < C.vezes.length ? C.vezes[C.k] : L.conversa.length;
    ingTocaLista(L.conversa.slice(de, ate).map(c => ingIdSom(c[1])));
    const v = document.querySelector('.vez') || document.querySelector('.ses-fim'); if (v) v.scrollIntoView({ block: 'nearest' });
  }
  else if (a === 'cvTudo') ingTocaLista(INGLES.licoes[ING.cv.id].conversa.map(c => ingIdSom(c[1])));
  else if (a === 'cvDeNovo') { ING.cv = null; render(); ingTocaPrimeiras(); }
  else if (a === 'refazer') { ING.ex = null; render(); window.scrollTo(0, 0); }
  else if (a === 'alt' && it && it.resp === undefined) {
    it.resp = +k; const ok = it.t === 'q' ? +k === INGLES.licoes[E.id].questoes[it.i].c : it.alts[+k] === it.certa;
    ingResponde(it, ok); if (it.t === 'sig' || it.t === 'ouv') ingToca(ingIdSom(it.en));
  }
  else if (a === 'dica' && it) { it.dica = true; ingRedesenha(); }
  else if (a === 'pulaFal' && it) { ingSoltaGravacao(); E.itens.splice(E.pos, 1); render(); }
  else if (a === 'poe' && it) { it.usadas.push(+k); render(); }
  else if (a === 'tira' && it) { it.usadas.splice(+k, 1); render(); }
  else if (a === 'limpaMon' && it) { it.usadas = []; render(); }
  else if (a === 'confMon' && it) { it.resp = 0; ingResponde(it, ingLimpa(it.usadas.map(j => it.pecas[j]).join(' ')) === ingLimpa(it.en)); }
  else if (a === 'prox' && E) { ingSoltaGravacao(); E.pos++; render(); window.scrollTo(0, 0); const n = E.itens[E.pos]; if (n && (n.t === 'ouv' || n.t === 'esc')) ingToca(ingIdSom(n.en)); }
  else if (a === 'revisar') { ING.rev = { fila: embaralha(ingPendentes().map(c => c.k)), feitas: 0 }; render(); window.scrollTo(0, 0); const c = ingBaralho().find(x => x.k === ING.rev.fila[0]); if (c) ingToca(ingIdSom(c.en)); }
  else if (a === 'revVer') { ING.rev.mostra = true; render(); }
  else if (a === 'revSim' || a === 'revNao') {
    const R = ING.rev, ck = R.fila.shift(), ok = a === 'revSim', box = ok ? Math.min(ingEstado(ck).box + 1, 5) : 0;
    s.cards[ck] = { box, due: somaDias(hoje(), ok ? INTERVALOS[box] : 1) };
    if (ok) R.feitas++; else R.fila.push(ck);
    R.mostra = false; ingAnota('r'); render();
    const c = ingBaralho().find(x => x.k === R.fila[0]); if (c) ingToca(ingIdSom(c.en));
  }
  else if (a === 'sairRev') { ING.rev = null; render(); window.scrollTo(0, 0); }
});
/* ao abrir a conversa, as falas da outra pessoa antes da sua primeira vez tocam sozinhas */
function ingTocaPrimeiras() { const C = ING.cv || (view.id && (ING.cv = ingMontaConversa(view.id))); if (!C) return; ingTocaLista(INGLES.licoes[C.id].conversa.slice(0, C.vezes[0]).map(c => ingIdSom(c[1]))); }
