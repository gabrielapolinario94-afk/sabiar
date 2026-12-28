/* Planilha de treino, 2ª parte: a tela. Aparece nos passos de aula que têm "planilha" (feita com @planilha em aulas/*.txt).
   O que a pessoa digita vale só enquanto o programa está aberto; nada disso entra no progresso salvo. */
const PLS = {}; // estado de cada planilha, para não se perder quando a tela é redesenhada
let plCopia = null, plSolta = null;
/* clicar fora da planilha confirma o que estava sendo digitado */
document.addEventListener('mousedown', e => { if (plSolta) plSolta(e.target); }, true);

const PL_ERROS = {
  '#DIV/0!': 'Divisão por zero ou por uma célula vazia.', '#NOME?': 'O Excel não conhece um nome desta fórmula. Veja se a função está escrita certa, com acento, e se os textos estão entre aspas.',
  '#VALOR!': 'A conta está usando um texto no lugar de um número.', '#REF!': 'A fórmula aponta para uma célula que não existe.', '#N/D': 'O valor procurado não foi encontrado.', '#NÚM!': 'O número pedido não é possível aqui.',
  '#ERRO': 'Esta fórmula não fecha: ou ela usa a própria célula onde está, ou falta alguma parte entre os parênteses.'
};
const PL_FALHAS = {
  virgula: 'Use <b>;</b> (ponto e vírgula) para separar as partes. A vírgula serve só para as casas decimais, como em 2,5.', aspas: 'Uma aspa foi aberta e não foi fechada. Todo texto fica entre duas aspas: "Sim".',
  fim: 'A fórmula parou no meio: falta alguma coisa depois do último sinal.', intervalo: 'Depois dos dois-pontos falta o endereço da última célula, como em A1:A5.',
  parentese: 'Há um parêntese sobrando.', separador: 'Falta um sinal de conta ou um ponto e vírgula entre duas partes.', sinal: 'Há um sinal fora do lugar.'
};
const PL_NOTAS = {
  vazia: '', semformula: 'O valor está certo, mas foi digitado pronto. Escreva uma <b>fórmula</b>, começando com <b>=</b>, para o Excel calcular.', semigual: 'Faltou o sinal de <b>=</b> no começo. Sem ele, o Excel entende que é só um texto.',
  fixa: 'O resultado bate agora, mas não acompanharia uma mudança nos números. Use os <b>endereços das células</b>, sem digitar os valores.', errada: 'Ainda não é esse o resultado. Releia o pedido ou abra a dica.'
};

const plChave = () => `${view.id}/${TOPICS[view.id].passos[view.passo].id}`;
function telaPlanilha(ps) {
  return ps.planilha ? `<div class="card pl" style="margin-top:14px" data-pl="${plChave()}"></div>` : '';
}
function plEstado(chave, d) {
  return PLS[chave] || (PLS[chave] = { cel: { ...d.cel }, l: 0, c: 0, l2: 0, c2: 0, feito: {}, nota: {}, dica: {}, antes: [] });
}
function montaPlanilhas() {
  document.querySelectorAll('[data-pl]').forEach(raiz => {
    if (raiz.pronta) return; raiz.pronta = true;
    const d = TOPICS[view.id].passos[view.passo].planilha; plMonta(raiz, d, plEstado(raiz.dataset.pl, d));
  });
}

function plMonta(raiz, d, E) {
  const { nome, letra } = PLAN, LIN = d.lin, COL = d.col;
  let ed = null, arrasto = null, aviso = ''; // ed = célula sendo escrita
  raiz.innerHTML = `<h3>📗 Pratique aqui: ${rico(d.titulo)}</h3>
    <div class="pl-barra"><span class="pl-nome" title="Caixa de nome: mostra a célula escolhida"></span><span class="pl-fx" aria-hidden="true">fx</span>
      <input class="pl-form" spellcheck="false" autocomplete="off" aria-label="Barra de fórmulas"><button type="button" class="btn gh sm" data-b="soma" title="Escreve a SOMA dos números ao lado">Σ AutoSoma</button><button type="button" class="btn gh sm" data-b="volta" title="Desfazer (Ctrl+Z)">↶ Desfazer</button><button type="button" class="btn gh sm" data-b="zera">Recomeçar</button><button type="button" class="btn sm" data-ip="enter">✔ Enter</button><button type="button" class="btn gh sm" data-ip="trava" aria-label="Travar a célula com cifrão, como F4">$ (F4)</button><button type="button" class="btn gh sm" data-ip="apaga">Apagar célula</button></div>
    <div class="pl-rola"><div class="pl-grade" tabindex="0" role="grid" aria-label="Planilha de treino. Toque em uma célula e escreva na barra de fórmulas."></div></div>
    <div class="pl-fala" role="status"></div>${d.tarefas.length ? '<ol class="pl-tarefas"></ol>' : ''}`;
  const $r = s => raiz.querySelector(s), grade = $r('.pl-grade'), barra = $r('.pl-form'), fala = $r('.pl-fala'), tar = $r('.pl-tarefas');
  const faixa = () => ({ l1: Math.min(E.l, E.l2), l2: Math.max(E.l, E.l2), c1: Math.min(E.c, E.c2), c2: Math.max(E.c, E.c2) });
  const cada = (f, x) => { for (let l = x.l1; l <= x.l2; l++) for (let c = x.c1; c <= x.c2; c++) f(nome(l, c), l, c); };
  const td = (l, c) => grade.querySelector(`td[data-l="${l}"][data-c="${c}"]`);
  const guarda = () => { E.antes.push({ ...E.cel }); if (E.antes.length > 60) E.antes.shift(); };
  const poe = (n, t) => { if (t === '' || t === undefined) delete E.cel[n]; else E.cel[n] = t; };

  /* células que a fórmula usa, para acender na tela */
  function usadas(f) {
    const s = new Set(); if (!f || f[0] !== '=') return s;
    f.replace(/"(?:[^"]|"")*"?/g, '').toUpperCase().replace(/(?<![\wÀ-ÿ.])\$?([A-Z]{1,2})\$?(\d{1,4})(?::\$?([A-Z]{1,2})\$?(\d{1,4}))?(?![\wÀ-ÿ.(])/g, (m, a, b, c, e) => {
      const c1 = PLAN.coluna(a), l1 = +b - 1, c2 = c ? PLAN.coluna(c) : c1, l2 = c ? +e - 1 : l1; if (Math.abs((c2 - c1) * (l2 - l1)) < 2000) cada(n => s.add(n), { l1: Math.min(l1, l2), l2: Math.max(l1, l2), c1: Math.min(c1, c2), c2: Math.max(c1, c2) }); return '';
    });
    return s;
  }
  function pinta() {
    const x = faixa(), so = x.l1 === x.l2 && x.c1 === x.c2, usa = usadas(ed ? ed.campo.value : so ? E.cel[nome(E.l, E.c)] : '');
    grade.querySelectorAll('td').forEach(t => {
      const l = +t.dataset.l, c = +t.dataset.c, dentro = l >= x.l1 && l <= x.l2 && c >= x.c1 && c <= x.c2;
      t.classList.toggle('sel', dentro && !so); t.classList.toggle('atual', l === E.l && c === E.c); t.classList.toggle('usa', usa.has(nome(l, c)));
      t.classList.toggle('vai', !!(arrasto && arrasto.tipo === 'alca' && arrasto.ate && l >= arrasto.ate.l1 && l <= arrasto.ate.l2 && c >= arrasto.ate.c1 && c <= arrasto.ate.c2));
      t.setAttribute('aria-selected', dentro);
      const h = t.querySelector('.pl-alca'); if (h) h.remove();
      if (!ed && l === x.l2 && c === x.c2) t.insertAdjacentHTML('beforeend', '<i class="pl-alca" title="Alça de preenchimento: arraste para copiar ou continuar"></i>');
    });
    grade.querySelectorAll('th[data-tc]').forEach(t => t.classList.toggle('on', +t.dataset.tc >= x.c1 && +t.dataset.tc <= x.c2));
    grade.querySelectorAll('th[data-tl]').forEach(t => t.classList.toggle('on', +t.dataset.tl >= x.l1 && +t.dataset.tl <= x.l2));
    $r('.pl-nome').textContent = nome(E.l, E.c);
    if (!ed) barra.value = E.cel[nome(E.l, E.c)] || '';
  }
  function desenha() {
    const calc = PLAN.calcula(E.cel); let h = '<table><tr><th></th>'; for (let c = 0; c < COL; c++) h += `<th data-tc="${c}">${letra(c)}</th>`; h += '</tr>';
    for (let l = 0; l < LIN; l++) { h += `<tr><th data-tl="${l}">${l + 1}</th>`; for (let c = 0; c < COL; c++) { const m = PLAN.mostra(E.cel, nome(l, c), calc); h += `<td role="gridcell" data-l="${l}" data-c="${c}" class="${m.k}${d.tarefas.some((t, i) => t[0] === nome(l, c) && !E.feito[i]) ? ' alvo' : ''}">${esc(m.s)}</td>`; } h += '</tr>'; }
    grade.innerHTML = h + '</table>'; pinta(); diz();
  }
  /* explica em palavras o que há na célula escolhida */
  function diz() {
    if (aviso) { fala.innerHTML = aviso; fala.className = 'pl-fala ruim'; return; }
    fala.className = 'pl-fala'; const x = faixa(), n = nome(E.l, E.c);
    const calc = PLAN.calcula(E.cel);
    if (ed) { fala.innerHTML = ed.campo.value[0] === '=' ? `Escrevendo uma fórmula em <b>${n}</b>. Toque em uma célula para pôr o endereço dela. <b>Enter</b> termina; <b>Esc</b> desiste.` : `Escrevendo em <b>${n}</b>. <b>Enter</b> termina; <b>Esc</b> desiste.`; return; }
    if (x.l1 !== x.l2 || x.c1 !== x.c2) {
      const ns = []; let cheias = 0; cada(k => { const v = calc.valor(k); if (v !== null) cheias++; if (typeof v === 'number') ns.push(v); }, x); const f = t => PLAN.mostra({ Z1: t }, 'Z1', PLAN.calcula({ Z1: t })).s, s = ns.reduce((a, b) => a + b, 0), t = v => String(Number(v.toPrecision(10))).replace('.', ',');
      fala.innerHTML = `Selecionado: <b>${nome(x.l1, x.c1)}:${nome(x.l2, x.c2)}</b>${ns.length ? ` · Média: ${f(t(s / ns.length))} · Contagem: ${cheias} · Soma: ${f(t(s))}` : cheias ? ` · Contagem: ${cheias}` : ''}`; return;
    }
    const e = PLAN.entende(E.cel[n]), m = PLAN.mostra(E.cel, n, calc);
    if (m.k === 'erro') fala.innerHTML = `<b>${n}</b> mostra <b>${m.s}</b>. ${PL_ERROS[m.s] || ''}`;
    else if (e.f) fala.innerHTML = `<b>${n}</b> tem a fórmula <code>${esc(e.f)}</code> e mostra <b>${esc(m.s) || '(nada)'}</b>.${usadas(e.f).size ? ' As células usadas estão em azul.' : ''}`;
    else if (e.v === null) fala.innerHTML = `<b>${n}</b> está vazia. Toque na barra <b>fx</b>, em cima da planilha, para escrever.`;
    else fala.innerHTML = `<b>${n}</b> tem ${typeof e.v === 'number' ? (e.fmt === 'data' ? 'uma <b>data</b>, que o Excel trata como número' : e.fmt === '%' ? 'uma <b>porcentagem</b>' : 'um <b>número</b>') + ' e por isso fica à direita' : 'um <b>texto</b> e por isso fica à esquerda'}.`;
  }
  function tarefas() {
    if (!tar) return; const atual = d.tarefas.findIndex((t, i) => !E.feito[i]);
    tar.innerHTML = d.tarefas.map(([alvo, , txt, dica], i) => `<li class="${E.feito[i] ? 'ok' : i === atual ? 'agora' : ''}"><span class="pl-n">${E.feito[i] ? '✔' : i + 1}</span><div><b class="pl-al">${alvo}</b> ${rico(txt)}
      ${E.feito[i] ? `<div class="pl-nota bom">${E.feito[i] === 'vista' ? 'Resposta mostrada. Toque na célula, leia a fórmula e tente fazer de novo com “Recomeçar”.' : 'Isso mesmo!'}</div>` : E.nota[i] ? `<div class="pl-nota">${E.nota[i]}</div>` : ''}
      ${E.dica[i] && dica && !E.feito[i] ? `<div class="pl-nota dic">💡 ${rico(dica)}</div>` : ''}
      ${E.feito[i] ? '' : `<div class="row" style="margin-top:6px">${dica && !E.dica[i] ? `<button type="button" class="btn gh sm" data-dica="${i}">Ver dica</button>` : ''}<button type="button" class="btn gh sm" data-resp="${i}">Mostrar resposta</button></div>`}</div></li>`).join('')
      + (atual < 0 ? '<li class="fim">🎉 Você fez todas. Mude os números da tabela e veja os resultados mudarem sozinhos.</li>' : '');
  }
  function corrige(mudou) {
    d.tarefas.forEach(([alvo, modelo], i) => { if (E.feito[i] || (mudou && !mudou.has(alvo))) return; const r = PLAN.confere(E.cel, alvo, modelo); if (r === 'certa') { E.feito[i] = 'certa'; delete E.nota[i]; } else E.nota[i] = PL_NOTAS[r]; });
    tarefas();
  }
  function muda(f) { // f altera as células; devolve quais
    guarda(); const antes = { ...E.cel }; f(); const m = new Set(); for (const k of new Set([...Object.keys(antes), ...Object.keys(E.cel)])) if (antes[k] !== E.cel[k]) m.add(k);
    if (!m.size) E.antes.pop(); aviso = ''; corrige(m); desenha();
  }
  function vai(l, c, estica) {
    l = Math.max(0, Math.min(LIN - 1, l)); c = Math.max(0, Math.min(COL - 1, c));
    if (estica) { E.l2 = l; E.c2 = c; } else { E.l = E.l2 = l; E.c = E.c2 = c; }
    aviso = ''; pinta(); diz(); const t = td(l, c); if (t) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /* ---------- escrever ---------- */
  function edita(texto, campo) {
    if (ed) return; E.l2 = E.l; E.c2 = E.c; aviso = '';
    const t = td(E.l, E.c), larg = Math.max(t.offsetWidth, 190); t.innerHTML = `<input class="pl-ed" style="width:${larg}px" spellcheck="false" autocomplete="off" aria-label="Escrevendo em ${nome(E.l, E.c)}">`; const i = t.firstChild; i.value = texto;
    ed = { i, campo: campo || i, ponto: null }; barra.value = texto; pinta();
    if (!campo) { i.focus({ preventScroll: true }); i.setSelectionRange(texto.length, texto.length); } diz();
  }
  function desiste() { if (!ed) return; ed = null; aviso = ''; desenha(); }
  function termina() { // false quando a fórmula está mal escrita: continua na célula, como no Excel
    if (!ed) return true; let t = ed.campo.value;
    if (t[0] === '=' && t.trim().length > 1) {
      const r = PLAN.recado(t.trim()); if (r.startsWith('falha:')) { aviso = `O Excel não aceita esta fórmula. ${PL_FALHAS[r.slice(6)]}`; diz(); return false; }
      t = t.trim().split(/("(?:[^"]|"")*")/).map((s, k) => k % 2 ? s : s.toUpperCase()).join(''); const s = t.replace(/"(?:[^"]|"")*"/g, ''); t += ')'.repeat(Math.max(0, s.split('(').length - s.split(')').length));
    }
    const n = nome(E.l, E.c); ed = null; muda(() => poe(n, t)); return true;
  }
  const foco = () => grade.focus({ preventScroll: true });
  function sincroniza(de) { if (!ed) return; ed.campo = de; (de === barra ? ed.i : barra).value = de.value; ed.ponto = null; aviso = ''; pinta(); diz(); }
  /* clicar em uma célula durante a fórmula escreve o endereço dela */
  function aceitaEndereco() { const f = ed.campo, p = ed.ponto ? ed.ponto.ini : f.selectionStart; return f.value[0] === '=' && p > 0 && /[=(;:+\-*/^&<>]\s*$/.test(f.value.slice(0, p)); }
  function poeEndereco(l, c, l2, c2) {
    const f = ed.campo, ini = ed.ponto ? ed.ponto.ini : f.selectionStart, fim = ed.ponto ? ed.ponto.fim : f.selectionEnd;
    const r = l === l2 && c === c2 ? nome(l, c) : `${nome(Math.min(l, l2), Math.min(c, c2))}:${nome(Math.max(l, l2), Math.max(c, c2))}`;
    f.value = f.value.slice(0, ini) + r + f.value.slice(fim); ed.ponto = { ini, fim: ini + r.length }; f.focus({ preventScroll: true }); f.setSelectionRange(ini + r.length, ini + r.length); (f === barra ? ed.i : barra).value = f.value; pinta(); diz();
  }
  function trava() { // F4: A1 → $A$1 → A$1 → $A1 → A1
    const f = ed.campo, p = f.selectionStart; let m; const re = /(\$?)([A-Za-z]{1,2})(\$?)(\d{1,4})(?![\wÀ-ÿ.(])/g;
    while ((m = re.exec(f.value))) if (p >= m.index && p <= m.index + m[0].length) {
      const [a, b] = !m[1] && !m[3] ? ['$', '$'] : m[1] && m[3] ? ['', '$'] : m[3] ? ['$', ''] : ['', ''], r = a + m[2] + b + m[4];
      f.value = f.value.slice(0, m.index) + r + f.value.slice(m.index + m[0].length); const q = m.index + r.length; f.setSelectionRange(q, q); (f === barra ? ed.i : barra).value = f.value; ed.ponto = null; pinta(); return;
    }
  }

  /* ---------- copiar, colar, arrastar ---------- */
  function preenche(x) { // x = área nova, abaixo ou à direita da seleção
    const s = faixa(), baixo = x.l1 > s.l2;
    muda(() => { for (let a = baixo ? s.c1 : s.l1; a <= (baixo ? s.c2 : s.l2); a++) { const base = []; for (let b = baixo ? s.l1 : s.c1; b <= (baixo ? s.l2 : s.c2); b++) base.push(E.cel[baixo ? nome(b, a) : nome(a, b)]); const i0 = baixo ? x.l1 : x.c1, i1 = baixo ? x.l2 : x.c2; for (let b = i0; b <= i1; b++) poe(baixo ? nome(b, a) : nome(a, b), PLAN.continua(base, b - i0, baixo ? 1 : 0, baixo ? 0 : 1)); } });
    E.l = s.l1; E.c = s.c1; E.l2 = baixo ? x.l2 : s.l2; E.c2 = baixo ? s.c2 : x.c2; pinta(); diz();
  }
  function copia(corta) { const x = faixa(), m = []; for (let l = x.l1; l <= x.l2; l++) { const r = []; for (let c = x.c1; c <= x.c2; c++) r.push(E.cel[nome(l, c)] || ''); m.push(r); } plCopia = { m, x, corta, dono: E }; }
  function cola() {
    if (!plCopia) return; const { m, x, corta, dono } = plCopia, s = faixa(), um = m.length === 1 && m[0].length === 1;
    muda(() => {
      if (corta && dono === E) cada(n => poe(n, ''), x);
      const L = um ? s.l2 - s.l1 + 1 : m.length, C = um ? s.c2 - s.c1 + 1 : m[0].length;
      for (let l = 0; l < L; l++) for (let c = 0; c < C; c++) { const dl = s.l1 + l, dc = s.c1 + c, t = um ? m[0][0] : m[l][c]; if (dl < LIN && dc < COL) poe(nome(dl, dc), corta ? t : PLAN.desloca(t, dl - x.l1 - (um ? 0 : l), dc - x.c1 - (um ? 0 : c))); }
    });
    if (corta) plCopia = null;
  }
  function autoSoma() {
    if (ed) desiste(); let l = E.l - 1, c = E.c; const ehNum = (a, b) => a >= 0 && b >= 0 && typeof PLAN.calcula(E.cel).valor(nome(a, b)) === 'number';
    while (ehNum(l, c)) l--; let r = l < E.l - 1 ? `${nome(l + 1, c)}:${nome(E.l - 1, c)}` : ''; if (!r) { c = E.c - 1; while (ehNum(E.l, c)) c--; if (c < E.c - 1) r = `${nome(E.l, c + 1)}:${nome(E.l, E.c - 1)}`; }
    edita(`=SOMA(${r})`); const p = ed.i.value.length - (r ? 0 : 1); ed.i.setSelectionRange(p, p);
  }
  const desfaz = () => { if (ed) return desiste(); if (!E.antes.length) return; E.cel = E.antes.pop(); aviso = ''; desenha(); };

  /* ---------- mouse ---------- */
  grade.addEventListener('mousedown', ev => {
    if (ev.button !== 0) return; const t = ev.target.closest('td'), th = ev.target.closest('th');
    if (ev.target.classList.contains('pl-ed')) { if (ed) ed.ponto = null; return; }
    ev.preventDefault();
    if (ev.target.classList.contains('pl-alca')) { arrasto = { tipo: 'alca', ate: null }; foco(); solta(); return; }
    if (th && !ed) { if (th.dataset.tc) { E.l = 0; E.c = E.c2 = +th.dataset.tc; E.l2 = LIN - 1; } else if (th.dataset.tl) { E.c = 0; E.l = E.l2 = +th.dataset.tl; E.c2 = COL - 1; } else { E.l = E.c = 0; E.l2 = LIN - 1; E.c2 = COL - 1; } foco(); aviso = ''; pinta(); diz(); return; }
    if (!t) return; const l = +t.dataset.l, c = +t.dataset.c;
    if (ed) { if (aceitaEndereco() && !(l === E.l && c === E.c)) { poeEndereco(l, c, l, c); arrasto = { tipo: 'ponto', l, c }; solta(); return; } if (!termina()) { ed.campo.focus(); return; } }
    foco(); vai(l, c, ev.shiftKey); arrasto = { tipo: 'sel' }; solta();
  });
  const solta = () => document.addEventListener('mouseup', () => { const a = arrasto; arrasto = null; if (a && a.tipo === 'alca') { if (a.ate) preenche(a.ate); else pinta(); } }, { once: true });
  grade.addEventListener('mouseover', ev => {
    const t = ev.target.closest('td'); if (!t || !arrasto) return; const l = +t.dataset.l, c = +t.dataset.c;
    if (arrasto.tipo === 'sel') vai(l, c, true);
    else if (arrasto.tipo === 'ponto') poeEndereco(arrasto.l, arrasto.c, l, c);
    else { const x = faixa(), dl = l - x.l2, dc = c - x.c2; arrasto.ate = dl <= 0 && dc <= 0 ? null : dl >= dc ? { ...x, l1: x.l2 + 1, l2: l } : { ...x, c1: x.c2 + 1, c2: c }; pinta(); }
  });
  grade.addEventListener('dblclick', ev => {
    if (ev.target.classList.contains('pl-alca')) { // como no Excel: desce até o fim da tabela ao lado
      const x = faixa(), viz = x.c1 > 0 ? x.c1 - 1 : x.c2 + 1; let l = x.l2; while (l + 1 < LIN && E.cel[nome(l + 1, viz)]) l++; if (l > x.l2) preenche({ ...x, l1: x.l2 + 1, l2: l }); return;
    }
    if (ev.target.closest('td') && !ed) edita(E.cel[nome(E.l, E.c)] || '');
  });

  /* ---------- teclado ---------- */
  raiz.addEventListener('keydown', ev => {
    const k = ev.key, ctrl = ev.ctrlKey || ev.metaKey, campo = ev.target === barra || ev.target.classList.contains('pl-ed');
    if (campo) {
      if (!ed) return;
      if (k === 'Enter' || k === 'Tab') { ev.preventDefault(); if (termina()) { foco(); k === 'Tab' ? vai(E.l, E.c + (ev.shiftKey ? -1 : 1)) : vai(E.l + (ev.shiftKey ? -1 : 1), E.c); } }
      else if (k === 'Escape') { ev.preventDefault(); desiste(); foco(); }
      else if (k === 'F4') { ev.preventDefault(); trava(); }
      else if ((k === 'ArrowUp' || k === 'ArrowDown') && ed.campo.value[0] !== '=') { ev.preventDefault(); if (termina()) { foco(); vai(E.l + (k === 'ArrowUp' ? -1 : 1), E.c); } }
      return;
    }
    if (ev.target !== grade) return;
    const passo = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k];
    if (passo) { ev.preventDefault(); ev.shiftKey ? vai(E.l2 + passo[0], E.c2 + passo[1], true) : ctrl ? vai(passo[0] ? (passo[0] < 0 ? 0 : LIN - 1) : E.l, passo[1] ? (passo[1] < 0 ? 0 : COL - 1) : E.c) : vai(E.l + passo[0], E.c + passo[1]); }
    else if (k === 'Enter') { ev.preventDefault(); vai(E.l + (ev.shiftKey ? -1 : 1), E.c); }
    else if (k === 'Tab') { const c = E.c + (ev.shiftKey ? -1 : 1); if (c >= 0 && c < COL) { ev.preventDefault(); vai(E.l, c); } } // na ponta, o Tab sai da planilha
    else if (k === 'Home') { ev.preventDefault(); vai(ctrl ? 0 : E.l, 0); }
    else if (k === 'Delete' || k === 'Backspace') { ev.preventDefault(); muda(() => cada(n => poe(n, ''), faixa())); }
    else if (k === 'F2') { ev.preventDefault(); edita(E.cel[nome(E.l, E.c)] || ''); }
    else if (ctrl && /^[cxvza]$/i.test(k)) { ev.preventDefault(); const q = k.toLowerCase(); if (q === 'c') copia(false); else if (q === 'x') copia(true); else if (q === 'v') cola(); else if (q === 'z') desfaz(); else { E.l = E.c = 0; E.l2 = LIN - 1; E.c2 = COL - 1; pinta(); diz(); } }
    else if (!ctrl && !ev.altKey && (k.length === 1 || k === 'Dead')) edita(''); // a tecla cai no campo que acabou de abrir
  });
  raiz.addEventListener('input', ev => { if (ev.target === barra || ev.target.classList.contains('pl-ed')) { if (!ed && ev.target === barra) edita(barra.value, barra); sincroniza(ev.target); } });
  barra.addEventListener('focus', () => { if (!ed) edita(E.cel[nome(E.l, E.c)] || '', barra); else ed.campo = barra; });
  plSolta = alvo => { if (ed && raiz.isConnected && !raiz.contains(alvo)) termina(); };
  raiz.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !raiz.contains(b) || b.dataset.gl || b.dataset.lei) return;
    if (b.dataset.b === 'soma') autoSoma();
    else if (b.dataset.b === 'volta') { desfaz(); foco(); }
    else if (b.dataset.b === 'zera') { ed = null; Object.assign(E, { cel: { ...d.cel }, l: 0, c: 0, l2: 0, c2: 0, feito: {}, nota: {}, dica: {}, antes: [] }); aviso = ''; desenha(); tarefas(); }
    else if (b.dataset.dica) { E.dica[b.dataset.dica] = 1; tarefas(); }
    else if (b.dataset.resp) { ed = null; const i = +b.dataset.resp, [alvo, modelo] = d.tarefas[i]; E.feito[i] = 'vista'; muda(() => poe(alvo, modelo)); const m = alvo.match(/^([A-Z]+)(\d+)$/); vai(+m[2] - 1, PLAN.coluna(m[1])); tarefas(); }
  });
  desenha(); tarefas();
}
