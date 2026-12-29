const o = { seguro: isSecureContext, subtle: !!(crypto && crypto.subtle), mic: !!navigator.mediaDevices, nativo: ipNativo, largura: innerWidth, erros: [], estouro: [] };
addEventListener('error', e => o.erros.push(e.message));
const quem = n => { if (document.documentElement.scrollWidth > innerWidth + 1) o.estouro.push(n + ' ' + document.documentElement.scrollWidth + ' ' + [...document.querySelectorAll('#main *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map(e => e.tagName + '.' + (e.className.baseVal ?? e.className) + ':' + e.textContent.trim().slice(0, 20)).join(' | ')); };
const espera = ms => new Promise(r => setTimeout(r, ms)), limite = (p, ms) => Promise.race([p, espera(ms).then(() => 'tempo')]);
try {
  for (const v of ['plano', 'estudar', 'treino', 'simulado', 'provas', 'redacao', 'advocacia', 'leis', 'ingles', 'livros', 'cartoes', 'anotacoes', 'home']) { go(v); await espera(80); quem(v); }
  let n = 0; for (const id of Object.keys(TOPICS)) { go('topic', id, 'licao', 0); for (let p = 0; p < TOPICS[id].passos.length; p++) { view.passo = p; render(); n++; quem(id + '/' + p); } } o.licoes = n;
  S.notas.crase = { t: 'gravado', d: hoje() }; salvar(); o.salvou = JSON.parse(localStorage.getItem(KEY)).notas.crase.t; delete S.notas.crase; salvar();
  const a = new Audio(`audio/en/${Object.values(INGLES.som)[700]}.mp3`); o.som = await limite(new Promise(r => { a.onended = () => r('tocou ' + a.duration); a.onerror = () => r('erro'); a.play().catch(e => r('play ' + e.name)); }), 9000);
  o.lei = await limite(new Promise(r => { const s = document.createElement('script'); s.src = 'leis/cf.js'; s.onload = () => r(LEIS.cf.itens.length); s.onerror = () => r('erro'); document.head.append(s); }), 9000);
  o.vozes = ipVozes().map(v => v.name); o.fala = await limite(new Promise(r => { const u = new SpeechSynthesisUtterance('Olá, este é o Sabiar.'); if (ipVoz()) u.voice = ipVoz(); u.lang = 'pt-BR'; const t = Date.now(); u.onend = () => r('leu em ' + (Date.now() - t) + ' ms'); u.onerror = e => r('erro ' + e.error); speechSynthesis.speak(u); }), 15000);
  o.leitor10 = await leitor.tem(); const t0 = Date.now(); o.abriu = [await limite(leitor.prepara('M1'), 60000), Date.now() - t0];
  o.wavs = {}; o.tempos = []; for (const [v, p] of [['M1', 10], ['M1', 6], ['M3', 10], ['F2', 10]]) { const r = await limite(leitor.fala('A Constituição garante a todos o direito à educação, e o servidor deve atender o cidadão com respeito.', v, 0, p), 60000); o.tempos.push([v, p, r.ms, r.dura, r.erro, r.motivo]); if (r.wav) o.wavs[v + '-' + p] = btoa(Array.from(r.wav, c => String.fromCharCode(c)).join('')); }
  o.limpou = await Promise.all([leitor.fala('Primeira frase.', 'M1', 0), leitor.fala('Segunda frase.', 'M1', 0), leitor.limpa()]).then(l => l.slice(0, 2).map(x => x.erro || 'som'));
  go('topic', topicosDisp()[1]); falaLiga(); await espera(15000); o.natural = [FALA.natural, falaVoz(), FALA.som.currentTime, FALA.som.duration, document.querySelectorAll('[data-falavoz] option').length]; o.leitura = [FALA.estado, 'trecho ' + FALA.pos + ' de ' + FALA.fila.length]; falaPausaOuSegue(); await espera(300); o.pausa = FALA.estado; falaLiga();
  LV.lista = await livros.lista(); for (const [k, id] of [['gutenberg', 55752], ['wikisource', LIVROS_GUT.find(l => l[9])[0]]]) { await limite(ipBaixaLivro(id), 100000); const x = (await livros.lista()).find(y => y.gut === id); o[k] = x ? `${x.titulo}: ${x.caps} caps, ${x.letras} letras` : 'falhou: ' + LV.avisoBusca; }
  const l = (await livros.lista())[0]; if (l) { go('livros', l.id); await espera(1500); o.leitor = document.querySelectorAll('[data-p]').length; }
  go('home');
} catch (e) { o.excecao = String(e) + ' ' + (e.stack || '').slice(0, 300); }
return JSON.stringify(o, null, 1);
