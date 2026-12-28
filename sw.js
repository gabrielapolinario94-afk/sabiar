/* Faz o Sabiar abrir sem internet. Gerado por montar.js: ARQ = { arquivo: marca do conteúdo }. */
const ARQ = {"index.html":"fc57af47b37b","estilo.css":"251de29bb69e","conteudo/base.js":"a986f8969bfa","conteudo/glossario.js":"2ccc539d914c","conteudo/crase.js":"c27bc1794268","conteudo/cf92.js":"c60876fe0978","conteudo/excel.js":"0125f4bfe680","conteudo/adv.js":"4ac12a7c138e","conteudo/contestacao.js":"cc6d015d3fde","conteudo/aulas.js":"d4320645b3c2","conteudo/ingles.js":"b18535dc6509","planilha-contas.js":"4c6e3626edf5","figuras.js":"8db9fef1f24a","treino-contas.js":"07d3ecf778f8","app.js":"a4e495c4b734","treino.js":"d1c009928b92","sessao.js":"93ba5800d5fe","ingles.js":"31eb0244644f","planilha.js":"66df09bc1974","voz.js":"d341e359b3ce","biblioteca.js":"48178f1139cf","advocacia.js":"b7e0f899dae9","provas.js":"5ebc5c77b92d","fala-texto.js":"d8bca463492e","fala.js":"b24a3741ffa2","livros-catalogo.js":"c63a61221736","livros-antigo.js":"a78e5d6f2652","livros.js":"ec4e8b4ee0f0","trilha-som.js":"df93faff9ca5","trilha.js":"44df1ecac1e9","adaptar.js":"e450342f1051","livros-iphone.js":"44404f6a6f32","iphone.css":"9ecdcff9fdfb","icone-180.png":"d3c943c8227d","icone-512.png":"055da813f5a1","icone.svg":"0f7469973e3f","manifest.webmanifest":"3da4fd16973c","leis/cc.js":"903397b2535b","leis/cf.js":"ed8fd37f11ea","leis/clt.js":"7ee7bc1d4b77","leis/cp.js":"18e9420650a3","leis/cpc.js":"dd38f9c3a66f","leis/cpp.js":"a10b2b070a43","leis/estatuto.js":"6d8cebd2b474","leis/l12153.js":"e1e11a67bc5f","leis/l9099.js":"74174b794b2e","leis/lbi.js":"53b409958093","leis/lc1111.js":"b45e984a606b","leis/lia.js":"476e2630d8f7","leis/nscgj.js":"5ba004326b01","leis/r850.js":"6cf13bfa927a","leis/r963.js":"b34199c4a256","leis/ritjsp.js":"5614a64f5ea7","capas/22044.jpg":"bcb62b2d06c4","capas/24824.jpg":"5e61879e4364","capas/38496.jpg":"088c843d9b7d","capas/44540.jpg":"b0b516c3078c","capas/53101.jpg":"27448c66cc45","capas/54829.jpg":"22cc6458b962","capas/55682.jpg":"496bfb7235a4","capas/55752.jpg":"6868b8e77052","capas/55797.jpg":"1d147e2b66de","capas/56737.jpg":"a217bdd1447f","capas/57001.jpg":"1d2062578f7f","capas/57895.jpg":"036368833927","capas/59620.jpg":"abe7f670a8ec","capas/61653.jpg":"69c7df7f2f90","capas/62525.jpg":"df464885ba96","capas/62896.jpg":"1d3ba63eef69","capas/63258.jpg":"f523993cd292","capas/63606.jpg":"45bfcf34cfec","capas/67162.jpg":"626bc19d314b","capas/67535.jpg":"374d1fc55aeb","capas/67594.jpg":"4dbfd79bb4c7","capas/67724.jpg":"0c7478cc813e","capas/67725.jpg":"4c6f299f5b14","capas/67740.jpg":"15d439a52f08","capas/67780.jpg":"fb0749127a55","capas/67831.jpg":"269f361d5467","capas/67935.jpg":"6126d51b164d","capas/68541.jpg":"aef77e8e47cd","capas/68635.jpg":"6ca795133dd0","capas/69187.jpg":"4275ae0658a3","capas/69229.jpg":"632966c8c8bf","capas/69239.jpg":"2e36de26c1df","capas/70121.jpg":"0343e1ae5ed8","capas/70662.jpg":"3bcf3e0c7d74","capas/71724.jpg":"6d9393128a03","capas/74475.jpg":"ca8d4ddfb56b","capas/74854.jpg":"0d87cb907531","capas/76030.jpg":"5fac86a984ef","audio/0.bin":"93e40ae0ee39","audio/1.bin":"7c037f0e6e14","audio/2.bin":"47bb71431032","audio/3.bin":"4486bd654a3a","audio/4.bin":"98469bdf9adc","audio/5.bin":"f43101b80764","audio/6.bin":"9fd0115d4cb4","audio/7.bin":"480e94ce3ff1","audio/8.bin":"d9e1c8e59a26","audio/9.bin":"7b80c6dad237","audio/a.bin":"b049105ed3ba","audio/b.bin":"31eeacc731dd","audio/c.bin":"94e93af0b494","audio/d.bin":"17024c3ac461","audio/e.bin":"bdf3374a0f68","audio/f.bin":"d4747e6cbc62"}, ESSENCIAIS = ["index.html","estilo.css","conteudo/base.js","conteudo/glossario.js","conteudo/crase.js","conteudo/cf92.js","conteudo/excel.js","conteudo/adv.js","conteudo/contestacao.js","conteudo/aulas.js","conteudo/ingles.js","planilha-contas.js","figuras.js","treino-contas.js","app.js","treino.js","sessao.js","ingles.js","planilha.js","voz.js","biblioteca.js","advocacia.js","provas.js","fala-texto.js","fala.js","livros-catalogo.js","livros-antigo.js","livros.js","trilha-som.js","trilha.js","adaptar.js","livros-iphone.js","iphone.css","icone-180.png","icone-512.png","icone.svg","manifest.webmanifest"], CAIXA = 'sabiar';
const BASE = new URL(self.registration.scope).pathname, chave = n => `${BASE}${n}?h=${ARQ[n]}`;
async function pega(n) {
  const cx = await caches.open(CAIXA), k = chave(n), tem = await cx.match(k); if (tem) return tem;
  const r = await fetch(k, { cache: 'no-cache' }); if (!r.ok) return r;
  const limpa = new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } }); // sem marca de redirecionamento
  await cx.put(k, limpa.clone()); return limpa;
}
self.addEventListener('install', e => e.waitUntil((async () => {
  for (const r of await Promise.all(ESSENCIAIS.map(pega))) if (!r.ok) throw new Error('faltou um arquivo');
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const cx = await caches.open(CAIXA), vale = new Set(Object.keys(ARQ).map(n => new URL(chave(n), location).href));
  for (const p of await cx.keys()) if (!vale.has(p.url)) await cx.delete(p);
  await self.clients.claim();
})()));
/* um som do inglês: recorta do pacote e respeita o pedido por partes (Range), que o Safari exige para tocar */
const indices = {};
async function som(id, faixa) {
  const n = `audio/${id[0]}.bin`; if (!ARQ[n]) return new Response('', { status: 404 });
  const r = await pega(n); if (!r.ok) return r; const b = await r.blob();
  const x = indices[n] = indices[n] || await (async () => { const t = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true); return { ini: 4 + t, idx: JSON.parse(await b.slice(4, 4 + t).text()) }; })();
  const s = x.idx[id]; if (!s) return new Response('', { status: 404 });
  const a = x.ini + s[0], tam = s[1], m = /^bytes=(\d*)-(\d*)$/.exec(faixa || ''), cab = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
  if (!m || (!m[1] && !m[2])) return new Response(b.slice(a, a + tam, 'audio/mpeg'), { headers: { ...cab, 'Content-Length': String(tam) } });
  const de = m[1] ? +m[1] : Math.max(0, tam - +m[2]), ate = m[1] && m[2] ? Math.min(+m[2], tam - 1) : tam - 1;
  if (de > ate) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${tam}` } });
  return new Response(b.slice(a + de, a + ate + 1, 'audio/mpeg'), { status: 206, headers: { ...cab, 'Content-Range': `bytes ${de}-${ate}/${tam}`, 'Content-Length': String(ate - de + 1) } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  const n = decodeURIComponent(u.pathname.slice(BASE.length)) || 'index.html', m = /^audio\/en\/([0-9a-f]+)\.mp3$/.exec(n);
  if (m) e.respondWith(som(m[1], e.request.headers.get('range')));
  else if (ARQ[n]) e.respondWith(pega(n));
});
