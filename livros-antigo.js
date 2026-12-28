/* Edições antigas ("elle", "pharmacia", "titulo"): passa para a escrita de hoje só o texto que vai para a VOZ. O texto da tela não muda. */
const LV_ACENTO = new Map();
function lvAcentos(lista) { const sem = w => w.normalize('NFD').replace(/[\u0301\u0302]/g, '').normalize('NFC'); lista.split(' ').forEach(w => LV_ACENTO.set(sem(w), w)); }
if (typeof LIVROS_ACENTO !== 'undefined') lvAcentos(LIVROS_ACENTO);
const LV_TROCA = [
  [/ph/g, 'f'], [/th/g, 't'], [/rh/g, 'r'], [/chr/g, 'cr'], [/^sch/, 'esqu'], [/^(patri|mon|olig|an)arch(?=[ei])/, '$1arqu'], [/archi/g, 'arqui'], [/^(chimic|chimer)/, m => 'qu' + m.slice(2)], [/^(ma|me)ch(?=in|an)/, (m, a) => a === 'ma' ? 'maqu' : 'mec'], [/techn/g, 'tecn'], [/^epoch/, 'époc'], [/^echo/, 'eco'], [/^charact/, 'carat'], [/^chaos$/, 'caos'], [/eschol/g, 'escol'],
  [/cç/g, (m, i, w) => /ic$|convec$|fac$|suc$/.test(w.slice(0, i + 1)) ? m : 'ç'], [/cc(?=[eiéí])/g, 'c'], [/([bcdfglmnptz])\1/g, '$1'], [/y/g, 'i'], [/ý/g, 'í'],
  [/^sc(?=[eiéêí])/, 'c'], [/nct/g, 'nt'], [/mpt/g, 'nt'], [/^(es|des|ins|pres|subs)cript/, (m, a) => a + 'crit'], [/^(ba|ca)pti/, '$1ti'], [/^optim/, 'ótim'], [/^septe/, 'sete'], [/^egipt/, 'egit'],
  [/^(f|)act(?=[oa]s?$|ua|or|riz|iv)/, '$1at'], [/^(ob|pro|in|re)ject/, '$1jet'], [/direct/g, 'diret'], [/^(ef|af)ect/, '$1et'], [/contract/g, 'contrat'], [/^(fru|condu|produ)ct/, '$1t'], [/^victim/, 'vítim'], [/^victor/, 'vitor'], [/augm/g, 'aum'], [/signal/g, 'sinal'], [/assign/g, 'assin'],
  [/^(da|so|hi|colu|alu|sole|outo)mn/, '$1n'], [/^conde?mn/, 'conden'], [/^com(?=sig|tig|tud|nosc|vosc)/, 'con'], [/^emquanto/, 'enquanto'], [/^emfim/, 'enfim'], [/^emtanto/, 'entanto'], [/^bem(?=dit|feit|vind)/, 'ben'],
  [/ahio$/, 'aiu'], [/ahi(?=$|am?s?$|d[oa]s?$|ra?m?$|sse)/, (m, i, w) => /ahir$/.test(w) ? 'ai' : 'aí'], [/([aeiou])h(?=[aeiouáéíóúãõ])/g, '$1'], [/ceo$/, 'ceu'], [/mf/g, 'nf'], [/exg/, 'esg'], [/éo(s?)$/, 'éu$1'], [/áo$/, 'au'], [/([^aãâ])aes$/, '$1ais'], [/^he$/, 'é'], [/^hum(as?|)$/, 'um$1'], [/^poz$/, 'pôs'], [/^quiz$/, 'quis'],
  [/issim(?=[oa]s?$)/, 'íssim'], [/([ai])vel$/, (m, a) => (a === 'a' ? 'á' : 'í') + 'vel'], [/([ai])veis$/, (m, a) => (a === 'a' ? 'á' : 'í') + 'veis']
];
/* palavras inteiras que as regras acima não resolvem */
const LV_PALAVRA = new Map('pae=pai | paes=pais | vae=vai | cae=cai | sae=sai | dous=dois | idéa=ideia | idéas=ideias | quasi=quase | paiz=país | paizes=países | heroe=herói | heroes=heróis | marquez=marquês | princeza=princesa | princezas=princesas | mez=mês | mezes=meses | atraz=atrás | detraz=detrás | francez=francês | francezes=franceses | franceza=francesa | portuguez=português | portuguezes=portugueses | portugueza=portuguesa | inglez=inglês | inglezes=ingleses | ingleza=inglesa | dôr=dor | dôres=dores | tam=tão | sam=são | geito=jeito | poude=pôde | veiu=veio | hombro=ombro | hombros=ombros | deante=diante | adeante=adiante | apezar=apesar | cincoenta=cinquenta | lucta=luta | luctas=lutas | creatura=criatura | creaturas=criaturas | creança=criança | creanças=crianças | vêr=ver | têr=ter | caracter=caráter | hontem=ontem | porisso=por isso | connosco=conosco | pateo=pátio | peior=pior | izabel=isabel | puzeram=puseram | puz=pus | descripção=descrição | espectaculo=espetáculo | corôa=coroa | canôa=canoa | canôas=canoas | egua=égua | cégo=cego | cégos=cegos | pégo=pego | péga=pega | pôpa=popa | raínha=rainha | fóra=fora | fôra=fora | vóvó=vovó | vóvô=vovô | porêm=porém | alêm=além | alem=além | sómente=somente | sózinho=sozinho | sózinha=sozinha | fórma=forma | fórmas=formas | póde=pode | pódem=podem | séca=seca | séde=sede | cór=cor | córte=corte | cérca=cerca | désse=desse | áquela=àquela | áquele=àquele | áquelle=àquele | áquella=àquela | rêis=reis | téu=teu | joazeiro=juazeiro | joazeiros=juazeiros | kerozene=querosene | dolars=dólares | enéas=eneias | telemacho=telêmaco | anchises=anquises | neptuno=netuno | céga=cega | móra=mora | coróca=coroca | azues=azuis | engulir=engolir | enguliu=engoliu | enguli=engoli | bôlso=bolso | colête=colete | egual=igual | eguaes=iguais | edade=idade | egreja=igreja | logar=lugar | logares=lugares | dansa=dança | dansar=dançar | socego=sossego | socegou=sossegou | atravez=através | talvês=talvez | siquer=sequer | sinão=senão | cançado=cansado | cançados=cansados | cançada=cansada | nomêa=nomeia | arêa=areia | arêia=areia'.split(' | ').map(x => x.split('=')));
const LV_FICA = /^(shakes|goeth|smith|john$|thomas$)/;
function lvAntigo(t) {
  return t.replace(/(?<!\p{L})E['’](?= )/gu, 'É').replace(/(\p{L}+)([aei])l-([oa]s?)(?!\p{L})/gu, (m, a, v, o) => a + { a: 'á', e: 'ê', i: 'i' }[v] + '-l' + o) // tiral-os → tirá-los
    .replace(/\p{L}+/gu, w => {
      const b = w.toLowerCase(); let s = b; if (LV_FICA.test(b)) return w;
      const pronta = LV_PALAVRA.get(b); if (pronta) s = pronta; else for (const [r, por] of LV_TROCA) s = s.replace(r, por);
      s = LV_PALAVRA.get(s) || LV_ACENTO.get(s) || s;
      /* mitologica → mitológica, economico → econômico, typographo → tipógrafo */
      if (!/[áéíóúâêô]/.test(s) && !/^(comunic|identific|public|botica)/.test(s)) s = s.replace(/([aeo])u(s?t|l)(ic[oa]s?)$/, (m, v, c, f) => ({ a: 'á', e: 'ê', o: 'ó' })[v] + 'u' + c + f).replace(/(?<![áêó])([aeiou])(st|nt|t|g|s|l|m|n|graf)(ic[oa]s?)$/, (m, v, c, f) => (c === 'graf' ? v + 'gráf' : (/^[mn]/.test(c) ? { a: 'â', e: 'ê', o: 'ô' }[v] : 0) || { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }[v]) + (c === 'graf' ? '' : c) + f).replace(/ografo(s?)$/, 'ógrafo$1'); if (s === b) return w;
      return w.length > 1 && w === w.toUpperCase() ? s.toUpperCase() : w[0] !== b[0] ? s[0].toUpperCase() + s.slice(1) : s;
    });
}
/* uma edição é "antiga" quando a grafia antiga aparece com frequência, ou quando faltam os acentos de hoje (Lobato quase não acentuava) */
function lvEhAntigo(t) {
  const ps = t.match(/\p{L}+/gu) || [], n = (t.match(/ph|th|ell[ea]s?(?!\p{L})|nn|mm|tt|pp|scien|y/giu) || []).length;
  let falta = 0; for (const w of ps) if (LV_ACENTO.has(w.toLowerCase())) falta++;
  return ps.length > 0 && (n / ps.length > .012 || falta / ps.length > .004);
}
if (typeof module !== 'undefined') module.exports = { lvAntigo, lvEhAntigo, lvAcentos };
