/* ===== Ledor: base do aplicativo ===== */
const KEY = 'ledor_v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* preferências: voz, velocidade, letra e trilha. Os livros e o ponto de leitura ficam em guarda-livros.js */
let S = (() => { let v = null; try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return v && v.cfg ? v : { cfg: {} }; })();
function salvar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

let view = { name: 'livros', id: null };
function go(name, id) { view = { name: 'livros', id: id || null }; render(); window.scrollTo(0, 0); }
function render() {
  const busca = LV.aba === 'busca', b = (k, ic, t, on) => `<button class="${on ? 'on' : ''}" data-lv="aba" data-k="${k}" ${on ? 'aria-current="page"' : ''}><span aria-hidden="true">${ic}</span>${t}</button>`;
  document.body.classList.toggle('lendo-livro', !!view.id);
  $('#app').innerHTML = `<main class="main" id="main">${telaLivros()}</main>${view.id ? '' : `<nav class="barra" aria-label="Principal">${b('estante', '📚', 'Estante', !busca)}${b('busca', '🔎', 'Buscar livros', busca)}</nav>`}`;
  livroAposRender(); falaAposRender(); trilhaAposRender();
}
document.addEventListener('click', e => { if (e.target.closest('[data-go]')) go('livros'); });
