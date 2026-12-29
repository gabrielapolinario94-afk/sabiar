const o = { nativo: ipNativo, largura: innerWidth, erros: [], estouro: [] }, espera = ms => new Promise(r => setTimeout(r, ms)), limite = (p, ms) => Promise.race([p, espera(ms).then(() => 'tempo')]);
addEventListener('error', e => o.erros.push(e.message)); addEventListener('unhandledrejection', e => o.erros.push(String(e.reason)));
const quem = n => { const W = document.documentElement.clientWidth, f = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > W + 1).slice(0, 4).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + e.textContent.slice(0, 30)); if (f.length || document.documentElement.scrollWidth > innerWidth + 1) o.estouro.push([n, document.documentElement.scrollWidth, innerWidth, W, ...f]); };
try {
  await espera(500); quem('estante'); LV.aba = 'busca'; render(); quem('busca'); o.catalogo = document.querySelectorAll('.lv-res').length;
  o.leitor = await leitor.tem(); o.wavs = {}; const r = await limite(leitor.fala('Era uma vez um homem que lia em voz alta para os outros.', 'M1', 0, 10), 60000); o.voz = [r.ms, r.dura, r.erro, r.motivo]; if (r.wav) o.wavs.M1 = btoa(Array.from(r.wav, c => String.fromCharCode(c)).join(''));
  for (const id of [55752, LIVROS_GUT.find(l => l[9])[0]]) { await limite(lvBaixa(id), 60000); const x = (await livros.lista()).find(y => y.gut === id); (o.baixou = o.baixou || []).push(x ? `${x.titulo}: ${x.caps} caps, ${x.letras} letras` : 'falhou: ' + LV.avisoBusca); }
  LV.aba = 'estante'; render(); quem('estante com livros'); const l = LV.lista.find(x => x.gut === 55752); go('livros', l.id); await espera(1500); quem('livro'); o.paragrafos = document.querySelectorAll('[data-p]').length;
  for (let i = 0; i < LV.livro.caps.length; i += 7) { lvVaiCap(i); quem('capítulo ' + i); }
  lvVaiCap(3); falaLiga(); for (let i = 0; i < 40 && FALA.pos < 2; i++) await espera(1000); o.leitura = [FALA.estado, FALA.natural, falaVoz(), 'trecho ' + FALA.pos + ' de ' + FALA.fila.length]; quem('lendo'); { const t0 = Date.now(); for (let i = 0; i < 60 && !TRI.pronta; i++) await espera(1000); o.trilha = [TRI.pronta || 0, Date.now() - t0, TRI.erro]; }
  falaPausaOuSegue(); await espera(300); o.pausa = FALA.estado; const p0 = [FALA.pos, FALA.estado]; await espera(4000); o.parouMesmo = FALA.pos === p0[0] && FALA.estado === 'pausado'; falaPausaOuSegue(); await espera(1500); o.segue = FALA.estado;
  const b0 = LV.par; falaPula(1); await espera(1500); const b1 = LV.par; falaPula(-1); await espera(1500); o.pula = [b0, b1, LV.par];
  const n = LV.livro.caps[3].p.length, c0 = LV.cap; falaDesde(FALA.blocos.length - 1); for (let i = 0; i < 60 && LV.cap === c0; i++) await espera(1000); o.passouCapitulo = [c0, LV.cap, FALA.estado]; falaLiga(); await espera(500);
  LV.par = 2; lvGuarda(true); await espera(300); const g = (await livros.lista()).find(x => x.id === l.id); o.ponto = [g.cap, g.par, g.lido > 0];
  o.fila = await ipPede({ acao: 'tocaEstado' }); lvVaiCap(4); falaLiga(); falaDesde(FALA.blocos.length - 2); for (let i = 0; i < 30 && FALA.estado !== 'lendo'; i++) await espera(500); o.antesDeApagar = [FALA.estado, LV.cap, LV.par]; o.filaDepois = await ipPede({ acao: 'tocaEstado' });
} catch (e) { o.excecao = String(e) + ' ' + (e.stack || '').slice(0, 300); }
return JSON.stringify(o, null, 1);
