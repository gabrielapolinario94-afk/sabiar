/* Planilha de treino, 1ª parte: as contas. Usa os nomes e as regras do Excel em português.
   Conferir depois de mexer:  node ferramentas/testar-planilha.js */
const PLAN = (() => {
  const ERR = e => ({ e }), ehErro = v => !!v && typeof v === 'object' && !!v.e;
  const letra = c => { let s = ''; for (c++; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s; };
  const coluna = s => [...s].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0) - 1;
  const nome = (l, c) => letra(c) + (l + 1);
  const DIA0 = Date.UTC(1899, 11, 30);
  const serial = (d, m, a) => Math.round((Date.UTC(a, m - 1, d) - DIA0) / 864e5);
  const z2 = x => String(x).padStart(2, '0');
  const dataTxt = n => { const d = new Date(DIA0 + Math.floor(n) * 864e5); return `${z2(d.getUTCDate())}/${z2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`; };
  const num = x => Number(String(x).replace(/\./g, '').replace(',', '.'));
  const N = '-?(?:\\d+|\\d{1,3}(?:\\.\\d{3})+)(?:,\\d+)?';
  const RE = { num: new RegExp(`^${N}$`), pct: new RegExp(`^(${N})\\s?%$`), reais: new RegExp(`^R\\$\\s?(${N})$`, 'i') };

  /* o que foi digitado vira número, data, porcentagem, texto ou fórmula */
  function entende(t) {
    const s = String(t === undefined || t === null ? '' : t), x = s.trim(); let m;
    if (x === '') return { v: null };
    if (s[0] === "'") return { v: s.slice(1) };
    if (x[0] === '=' && x.length > 1) return { f: x };
    if (RE.num.test(x)) return { v: num(x), fmt: /\.\d{3}/.test(x) ? 'milhar' : '' };
    if ((m = x.match(RE.pct))) return { v: num(m[1]) / 100, fmt: '%' };
    if ((m = x.match(RE.reais))) return { v: num(m[1]), fmt: 'R$' };
    if ((m = x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) { const n = serial(+m[1], +m[2], +m[3]); if (dataTxt(n) === `${z2(m[1])}/${z2(m[2])}/${m[3]}`) return { v: n, fmt: 'data' }; }
    if (/^(verdadeiro|falso)$/i.test(x)) return { v: /^v/i.test(x) };
    return { v: s };
  }

  /* fórmula → pedaços → árvore, na ordem de força do Excel */
  function pedacos(f) {
    const out = []; let i = 1;
    while (i < f.length) {
      const r = f.slice(i); let m;
      if ((m = r.match(/^\s+/))) { i += m[0].length; continue; }
      if ((m = r.match(/^"((?:[^"]|"")*)"/))) out.push({ t: 'txt', v: m[1].replace(/""/g, '"') });
      else if ((m = r.match(/^\d+(,\d+)?/))) out.push({ t: 'num', v: num(m[0]) });
      else if ((m = r.match(/^(\$?)([A-Za-z]{1,2})(\$?)(\d{1,4})(?![\wÀ-ÿ.(])/))) out.push({ t: 'ref', c: coluna(m[2].toUpperCase()), l: +m[4] - 1 });
      else if ((m = r.match(/^[A-Za-zÀ-ÿ_][\wÀ-ÿ.]*/))) out.push({ t: /^\s*\(/.test(r.slice(m[0].length)) ? 'fun' : 'nome', v: m[0].toUpperCase() });
      else if ((m = r.match(/^(<>|<=|>=|[-+*/^&=<>%():;])/))) out.push({ t: m[0] });
      else throw { falha: r[0] === ',' ? 'virgula' : r[0] === '"' ? 'aspas' : 'sinal' };
      i += m[0].length;
    }
    return out;
  }
  function arvore(f) {
    const p = pedacos(f); let i = 0;
    const tem = (...ts) => p[i] && ts.includes(p[i].t);
    const nivel = (prox, ...ops) => () => { let a = prox(); while (tem(...ops)) { const op = p[i++].t; a = { op, a, b: prox() }; } return a; };
    const atomo = () => {
      const x = p[i++]; if (!x) throw { falha: 'fim' };
      if (x.t === 'num' || x.t === 'txt') return { v: x.v };
      if (x.t === 'ref') { if (tem(':')) { i++; const y = p[i++]; if (!y || y.t !== 'ref') throw { falha: 'intervalo' }; return { de: x, ate: y }; } return { ref: x }; }
      if (x.t === 'nome') return /^(VERDADEIRO|FALSO)$/.test(x.v) ? { v: x.v === 'VERDADEIRO' } : { ruim: x.v };
      if (x.t === '(') { const a = expr(); if (!p[i]) return a; if (!tem(')')) throw { falha: 'separador' }; i++; return a; } // o Excel também fecha o último parêntese sozinho
      if (x.t === 'fun') {
        i++; const args = []; if (tem(')')) { i++; return { fun: x.v, args }; }
        for (;;) {
          args.push(tem(';', ')') || !p[i] ? { v: null, omitido: 1 } : expr());
          if (tem(';')) { i++; continue; }
          if (!p[i]) return { fun: x.v, args };
          if (tem(')')) { i++; return { fun: x.v, args }; }
          throw { falha: 'separador' };
        }
      }
      throw { falha: 'sinal' };
    };
    const menos = () => { if (tem('-')) { i++; return { neg: menos() }; } if (tem('+')) { i++; return menos(); } return atomo(); };
    const pct = () => { let a = menos(); while (tem('%')) { i++; a = { pct: a }; } return a; };
    const expr = nivel(nivel(nivel(nivel(nivel(pct, '^'), '*', '/'), '+', '-'), '&'), '=', '<>', '<', '>', '<=', '>=');
    const a = expr(); if (p[i]) throw { falha: p[i].t === ')' ? 'parentese' : 'separador' };
    return a;
  }

  const geral = n => { const r = Number(n.toPrecision(10)); return Math.abs(r) >= 1e11 ? r.toExponential(2).replace('.', ',').replace('e+', 'E+') : String(r).replace('.', ','); };
  const txt = v => v === null ? '' : v === true ? 'VERDADEIRO' : v === false ? 'FALSO' : typeof v === 'number' ? geral(v) : v;
  const arr = (n, d) => { const k = 10 ** d; return Math.sign(n) * Math.round(Number((Math.abs(n) * k).toPrecision(14))) / k; };
  const fixo = (n, d) => { const r = arr(n, d), [a, b] = Math.abs(r).toFixed(d).split('.'); return (r < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); };
  const ordem = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
  function compara(a, b) {
    if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
    if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
    if (ordem(a) !== ordem(b)) return ordem(a) - ordem(b);
    return typeof a === 'string' ? a.localeCompare(b, 'pt-BR', { sensitivity: 'accent' }) : a - b;
  }
  const OPS = { '=': x => x === 0, '<>': x => x !== 0, '<': x => x < 0, '>': x => x > 0, '<=': x => x <= 0, '>=': x => x >= 0 };
  /* condição de CONT.SE, SOMASE e parentes: 10, "Cível", ">=8", "Cív*" */
  function criterio(c) {
    if (typeof c !== 'string') return v => v === c;
    const m = c.match(/^(<>|<=|>=|=|<|>)?([\s\S]*)$/), op = m[1] || '=', alvo = entende(m[2]).v;
    if (typeof alvo === 'number') return v => typeof v === 'number' ? OPS[op](v - alvo) : op === '<>';
    if (alvo === null) return v => op === '<>' ? v !== null : v === null || v === '';
    const re = new RegExp('^' + String(alvo).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[\\s\\S]*').replace(/\?/g, '[\\s\\S]') + '$', 'i');
    if (op === '=') return v => typeof v === 'string' && re.test(v);
    if (op === '<>') return v => !(typeof v === 'string' && re.test(v));
    return v => typeof v === 'string' && OPS[op](compara(v, alvo));
  }

  /* cel = { A1: 'texto digitado', … } */
  function calcula(cel) {
    const pronto = {}, fazendo = new Set();
    const um = v => v && v.m ? (v.m.length === 1 && v.m[0].length === 1 ? v.m[0][0] : ERR('#VALOR!')) : v;
    const valor = n => {
      if (n in pronto) return pronto[n];
      if (fazendo.has(n)) return ERR('CIRCULAR');
      const e = entende(cel[n]); if (!e.f) return (pronto[n] = e.v);
      fazendo.add(n); let v;
      try { v = um(avalia(arvore(e.f))); if (v === null) v = 0; } catch (x) { if (!x || !x.falha) throw x; v = ERR('ESCRITA'); }
      fazendo.delete(n); return (pronto[n] = v);
    };
    const bloco = x => {
      const l1 = Math.min(x.de.l, x.ate.l), l2 = Math.max(x.de.l, x.ate.l), c1 = Math.min(x.de.c, x.ate.c), c2 = Math.max(x.de.c, x.ate.c), m = [];
      for (let l = l1; l <= l2; l++) { const r = []; for (let c = c1; c <= c2; c++) r.push(valor(nome(l, c))); m.push(r); }
      return { m };
    };
    const n = v => { v = um(v); if (ehErro(v)) throw v; if (v === null) return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return +v; const e = entende(v).v; if (typeof e === 'number') return e; throw ERR('#VALOR!'); };
    const t = v => { v = um(v); if (ehErro(v)) throw v; return txt(v); };
    const log = v => { v = um(v); if (ehErro(v)) throw v; if (typeof v === 'string') throw ERR('#VALOR!'); return !!v; };
    const lista = v => v && v.m ? v.m.flat() : [v];
    const soma = L => L.reduce((a, b) => a + b, 0);
    const media = L => { if (!L.length) throw ERR('#DIV/0!'); return soma(L) / L.length; };
    /* números de SOMA, MÉDIA…: dentro de um intervalo, texto e vazio são ignorados */
    const nums = as => as.flatMap(v => v && v.m ? lista(v).filter(x => { if (ehErro(x)) throw x; return typeof x === 'number'; }) : [n(v)]);
    const exige = (as, min, max) => { if (as.length < min || as.length > max) throw ERR('ARGUMENTOS'); };
    const pares = as => { const tam = lista(as[0]).length, testes = []; for (let i = 0; i < as.length; i += 2) { const L = lista(as[i]); if (L.length !== tam) throw ERR('#VALOR!'); testes.push([L, criterio(um(as[i + 1]))]); } return k => testes.every(([L, f]) => f(L[k])); };
    const enesimo = (as, cmp) => { exige(as, 2, 2); const x = nums([as[0]]).sort(cmp), k = n(as[1]); if (k < 1 || k > x.length) throw ERR('#NÚM!'); return x[k - 1]; };
    const acha = (L, x) => L.findIndex(v => v !== null && ordem(v) === ordem(x) && compara(v, x) === 0);
    const comSe = as => { exige(as, 2, 3); const f = criterio(um(as[1])), s = lista(as[2] || as[0]); return s.filter((x, k) => typeof x === 'number' && f(lista(as[0])[k])); };
    const F = {
      SOMA: as => soma(nums(as)), 'MÉDIA': as => media(nums(as)),
      'MÁXIMO': as => { const x = nums(as); return x.length ? Math.max(...x) : 0; }, 'MÍNIMO': as => { const x = nums(as); return x.length ? Math.min(...x) : 0; },
      MAIOR: as => enesimo(as, (a, b) => b - a), MENOR: as => enesimo(as, (a, b) => a - b),
      ARRED: as => { exige(as, 2, 2); return arr(n(as[0]), n(as[1])); },
      'CONT.NÚM': as => as.flatMap(lista).filter(x => typeof x === 'number').length,
      'CONT.VALORES': as => as.flatMap(lista).filter(x => x !== null).length,
      'CONTAR.VAZIO': as => { exige(as, 1, 1); return lista(as[0]).filter(x => x === null || x === '').length; },
      'CONT.SE': as => { exige(as, 2, 2); return lista(as[0]).filter(criterio(um(as[1]))).length; },
      'CONT.SES': as => { const f = pares(as); return lista(as[0]).filter((_, k) => f(k)).length; },
      SOMASE: as => soma(comSe(as)), 'MÉDIASE': as => media(comSe(as)),
      SOMASES: as => { const s = lista(as[0]), f = pares(as.slice(1)); return soma(s.filter((x, k) => typeof x === 'number' && f(k))); },
      'MÉDIASES': as => { const s = lista(as[0]), f = pares(as.slice(1)); return media(s.filter((x, k) => typeof x === 'number' && f(k))); },
      E: as => as.flatMap(lista).filter(x => x !== null).every(log), OU: as => as.flatMap(lista).filter(x => x !== null).some(log), 'NÃO': as => !log(as[0]),
      PROCV: as => {
        exige(as, 3, 4); const x = um(as[0]), M = as[1] && as[1].m, k = n(as[2]), aprox = as[3] === undefined ? true : log(as[3]);
        if (ehErro(x)) throw x; if (!M || k < 1) throw ERR('#VALOR!'); if (k > M[0].length) throw ERR('#REF!');
        let i = -1; if (aprox) M.forEach((r, j) => { if (r[0] !== null && ordem(r[0]) === ordem(x) && compara(r[0], x) <= 0) i = j; }); else i = acha(M.map(r => r[0]), x);
        if (i < 0) throw ERR('#N/D'); return M[i][k - 1];
      },
      PROCX: as => { exige(as, 3, 4); const i = acha(lista(as[1]), um(as[0])); if (i >= 0) return lista(as[2])[i]; if (as[3] === undefined) throw ERR('#N/D'); return um(as[3]); },
      HOJE: () => { const d = new Date(); return serial(d.getDate(), d.getMonth() + 1, d.getFullYear()); },
      AGORA: () => { const d = new Date(); return serial(d.getDate(), d.getMonth() + 1, d.getFullYear()) + (d.getHours() * 60 + d.getMinutes()) / 1440; },
      DIA: as => +dataTxt(n(as[0])).slice(0, 2), 'MÊS': as => +dataTxt(n(as[0])).slice(3, 5), ANO: as => +dataTxt(n(as[0])).slice(6),
      CONCAT: as => as.flatMap(lista).map(t).join(''), CONCATENAR: as => as.map(t).join(''),
      'MAIÚSCULA': as => t(as[0]).toUpperCase(), 'MINÚSCULA': as => t(as[0]).toLowerCase(), 'NÚM.CARACT': as => t(as[0]).length,
      ESQUERDA: as => t(as[0]).slice(0, as[1] === undefined ? 1 : n(as[1])), DIREITA: as => { const k = as[1] === undefined ? 1 : n(as[1]); return k ? t(as[0]).slice(-k) : ''; }
    };
    function avalia(x) {
      if ('v' in x) return x.v;
      if (x.ruim) return ERR('#NOME?');
      if (x.ref) return { m: [[valor(nome(x.ref.l, x.ref.c))]] };
      if (x.de) return bloco(x);
      try {
        if (x.neg) return -n(avalia(x.neg));
        if (x.pct) return n(avalia(x.pct)) / 100;
        if (x.op === '&') return t(avalia(x.a)) + t(avalia(x.b));
        if (OPS[x.op]) { const a = um(avalia(x.a)), b = um(avalia(x.b)); return ehErro(a) ? a : ehErro(b) ? b : OPS[x.op](compara(a, b)); }
        if (x.op) {
          const a = n(avalia(x.a)), b = n(avalia(x.b)); if (x.op === '/' && b === 0) return ERR('#DIV/0!');
          const r = x.op === '+' ? a + b : x.op === '-' ? a - b : x.op === '*' ? a * b : x.op === '/' ? a / b : a ** b; return isFinite(r) ? r : ERR('#NÚM!');
        }
        if (x.fun === 'SE') { exige(x.args, 2, 3); const a = x.args[log(avalia(x.args[0])) ? 1 : 2]; return a ? (a.omitido ? 0 : um(avalia(a))) : false; }
        if (x.fun === 'SEERRO') { exige(x.args, 2, 2); const a = um(avalia(x.args[0])); return ehErro(a) ? um(avalia(x.args[1])) : a; }
        if (!Object.prototype.hasOwnProperty.call(F, x.fun)) return ERR('#NOME?');
        return F[x.fun](x.args.map(avalia));
      } catch (er) { if (ehErro(er)) return er; throw er; }
    }
    return { valor };
  }

  const refs = f => { try { return pedacos(f).filter(x => x.t === 'ref').map(x => nome(x.l, x.c)); } catch (e) { return []; } };
  const poe = (v, fmt) => fmt === 'R$' ? (v < 0 ? '-' : '') + 'R$ ' + fixo(Math.abs(v), 2) : fmt === '%' ? geral(v * 100) + '%' : fmt === 'data' && v >= 0 ? dataTxt(v) : fmt === 'hora' ? `${dataTxt(v)} ${z2(Math.floor(Math.round(v % 1 * 1440) / 60))}:${z2(Math.round(v % 1 * 1440) % 60)}` : fmt === 'milhar' ? fixo(v, Number.isInteger(v) ? 0 : 2) : geral(v);
  /* aparência do número: a da própria célula ou, na fórmula, a herdada das células usadas */
  function formato(cel, n, prof = 0) {
    const e = entende(cel[n]); if (!e.f) return e.fmt || ''; const f = e.f.toUpperCase(); if (prof > 8 || /CONT|NÚM/.test(f)) return '';
    if (/HOJE\(\)$/.test(f)) return 'data'; if (f === '=AGORA()') return 'hora'; if (/(DIA|MÊS|ANO)\(/.test(f)) return '';
    const fs = refs(f).filter(r => r !== n).map(r => formato(cel, r, prof + 1));
    if (fs.includes('R$')) return 'R$';
    if (fs.length && fs.every(x => x === '%')) return '%';
    return fs.includes('data') && (/^=(MÁXIMO|MÍNIMO)\(/.test(f) || /^=[$A-Z0-9+\- ]+$/.test(f) && fs.filter(x => x === 'data').length === 1) ? 'data' : '';
  }
  /* como a célula aparece: número à direita, texto à esquerda, verdadeiro/falso e erro no meio */
  function mostra(cel, n, calc) {
    const v = calc.valor(n);
    if (v === null) return { s: '', k: '' };
    if (ehErro(v)) return { s: v.e[0] === '#' ? v.e : '#ERRO', k: 'erro' };
    if (typeof v === 'number') return { s: poe(v, formato(cel, n)), k: 'dir' };
    return { s: txt(v), k: typeof v === 'string' ? 'esq' : 'meio' };
  }

  /* copiar uma fórmula dl linhas e dc colunas adiante: anda tudo o que não está travado por $ */
  function desloca(f, dl, dc) {
    if (f[0] !== '=') return f;
    return f.split(/("(?:[^"]|"")*")/).map((s, i) => i % 2 ? s : s.replace(/(?<![\wÀ-ÿ.$])(\$?)([A-Za-z]{1,2})(\$?)(\d{1,4})(?![\wÀ-ÿ.(])/g, (m, tc, c, tl, l) => {
      const nc = coluna(c.toUpperCase()) + (tc ? 0 : dc), nl = +l + (tl ? 0 : dl); return nc < 0 || nl < 1 ? '#REF!' : tc + letra(nc) + tl + nl;
    })).join('');
  }
  /* alça de preenchimento: 5 e 10 → 15; jan → fev; data → dia seguinte; um número só se repete */
  const SERIES = [['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'], ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo']];
  function continua(base, k, dl, dc) { // base: o que está nas células selecionadas; k: posição depois delas (0, 1…)
    const n = base.length, volta = (Math.floor(k / n) + 1) * n, item = String(base[k % n] === undefined ? '' : base[k % n]), e = base.map(entende), s0 = String(base[0] || '').trim();
    if (entende(item).f) return desloca(item, dl * volta, dc * volta);
    if (e.every(x => typeof x.v === 'number')) { const fmt = e[0].fmt, passo = n > 1 ? (e[n - 1].v - e[0].v) / (n - 1) : fmt === 'data' ? 1 : 0; return poe(Number((e[n - 1].v + passo * (k + 1)).toPrecision(12)), fmt); }
    if (n === 1) {
      for (const L of SERIES) { const i = L.indexOf(s0.toLowerCase()); if (i >= 0) { const r = L[(i + k + 1) % L.length]; return s0 === s0.toUpperCase() ? r.toUpperCase() : s0[0] === s0[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r; } }
      const m = s0.match(/^(.*\D)(\d+)$/); if (m && typeof e[0].v === 'string') return m[1] + (+m[2] + k + 1);
    }
    return item;
  }
  const FUNCOES = ['SOMA', 'MÉDIA', 'MÁXIMO', 'MÍNIMO', 'CONT.NÚM', 'CONT.VALORES', 'CONTAR.VAZIO', 'MAIOR', 'MENOR', 'ARRED', 'CONT.SE', 'CONT.SES', 'SOMASE', 'SOMASES', 'MÉDIASE', 'MÉDIASES', 'SE', 'SEERRO', 'E', 'OU', 'NÃO', 'PROCV', 'PROCX', 'HOJE', 'AGORA', 'DIA', 'MÊS', 'ANO', 'CONCAT', 'CONCATENAR', 'MAIÚSCULA', 'MINÚSCULA', 'NÚM.CARACT', 'ESQUERDA', 'DIREITA'];
  /* a fórmula está bem escrita? '' ou a causa: falha:virgula, nome:MEDIA, ruim:SIM… */
  function recado(f) {
    const ar = x => { if (!x || typeof x !== 'object') return ''; if (x.ruim) return 'ruim:' + x.ruim; if (x.fun && !FUNCOES.includes(x.fun)) return 'nome:' + x.fun; for (const y of [x.a, x.b, x.neg, x.pct, ...(x.args || [])]) { const r = ar(y); if (r) return r; } return ''; };
    if (f[0] !== '=' || f.length < 2) return '';
    try { return ar(arvore(f)); } catch (x) { if (!x.falha) throw x; return 'falha:' + x.falha; }
  }
  /* a resposta vale se dá o mesmo resultado que o modelo, inclusive com outros números na tabela */
  function confere(cel, alvo, modelo) {
    const dado = entende(cel[alvo]); if (dado.v === null) return 'vazia';
    const igual = (a, b) => ehErro(a) || ehErro(b) ? ehErro(a) && ehErro(b) && a.e === b.e : typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-7 : typeof a === 'string' && typeof b === 'string' ? compara(a.trim(), b.trim()) === 0 : a === b;
    const roda = (base, f) => calcula({ ...base, [alvo]: f }).valor(alvo);
    if (modelo[0] !== '=') return igual(dado.f ? roda(cel, dado.f) : dado.v, entende(modelo).v) ? 'certa' : 'errada';
    if (!dado.f) return igual(dado.v, roda(cel, modelo)) ? 'semformula' : typeof dado.v === 'string' && /[A-Z]\$?\d|\w\(/i.test(dado.v) ? 'semigual' : 'errada';
    if (!igual(roda(cel, dado.f), roda(cel, modelo))) return 'errada';
    for (const mexe of [(v, k) => v + 3 + k * 2, (v, k) => v * 2 + (k % 3), (v, k) => Math.max(0, v - 1 - (k % 2) * 4), (v, k) => (k % 2 ? v + 11 : v)]) {
      const b = { ...cel }; let k = 0; for (const c in b) { const e = entende(b[c]); if (c !== alvo && typeof e.v === 'number') b[c] = String(mexe(e.v, k++)).replace('.', ','); }
      if (!igual(roda(b, dado.f), roda(b, modelo))) return 'fixa';
    }
    return 'certa';
  }
  return { calcula, mostra, desloca, continua, recado, confere, nome, letra, coluna, entende, refs, FUNCOES };
})();
if (typeof module !== 'undefined') module.exports = PLAN;
