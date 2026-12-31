// Carrinho SUPER BLOX (carregar depois do app.js)
document.head.append(el('style', { textContent: `
.linha{display:grid;grid-template-columns:80px 1fr auto;gap:10px;align-items:center;background:var(--field);border:2px solid var(--line);border-radius:16px;padding:10px;margin:10px 0}
.linha img{width:80px;height:58px;object-fit:cover;border-radius:10px}
.qtd{display:flex;gap:10px;align-items:center;margin-top:6px}.qtd button{padding:2px 14px}
.total{display:flex;justify-content:space-between;align-items:center;font-size:1.5rem;font-weight:900;margin:14px 0}
.finalizar{width:100%;padding:16px;font-size:1.1rem;border:0;background:linear-gradient(110deg,#ffb100,#ffd95a);color:#2a1800;box-shadow:0 0 20px #ffb10066}
.economia{order:0;border:2px solid #1f9d5a;color:#5dea95;border-radius:14px;padding:10px 14px;font-weight:900;margin:8px 0}
` }));
const ler = () => { try { return JSON.parse(localStorage.getItem('carrinho')) || []; } catch { return []; } };
const gravar = ids => { try { localStorage.setItem('carrinho', JSON.stringify(ids)); } catch {} contar(); };
const valor = p => Number(p.promo_price ?? p.price);
const icone = el('button', { className: 'ico', onclick: () => mostrar() });
icone.setAttribute('aria-label', 'Carrinho');
$('#perfil').before(icone);
function contar() { const n = ler().length; icone.textContent = n ? '🛒' + n : '🛒'; }
contar();
const caixa = el('dialog');
document.body.append(caixa);

function mudar(id, passo) {
  const ids = ler(), p = produtos.find(x => x.id === id);
  if (passo > 0 && ids.filter(x => x === id).length < p.stock) ids.push(id);
  if (passo < 0) ids.splice(ids.indexOf(id), 1);
  gravar(passo === 0 ? ids.filter(x => x !== id) : ids);
  mostrar();
}
function mostrar() {
  const ids = ler().filter(id => produtos.some(p => p.id === id));
  const unicos = [...new Set(ids)].map(id => produtos.find(p => p.id === id));
  const total = ids.reduce((s, id) => s + valor(produtos.find(p => p.id === id)), 0);
  const aviso = el('p', {});
  const fim = el('button', { className: 'finalizar', textContent: 'Finalizar compra ›', onclick: async () => {
    if (!usuario) { caixa.close(); definirModo('entrar'); return $('#auth').showModal(); }
    fim.disabled = true;
    const { error } = await db.rpc('create_cart', { pids: ids });
    fim.disabled = false;
    if (error) return aviso.textContent = error.message;
    gravar([]);
    location.href = 'pedidos.html';
  } });
  caixa.replaceChildren(
    el('h2', { textContent: `Carrinho (${ids.length})` }),
    ...unicos.map(p => {
      const n = ids.filter(x => x === p.id).length;
      return el('div', { className: 'linha' },
        el('img', { src: p.images[0] || '', alt: '' }),
        el('div', {}, el('strong', { textContent: p.name }), el('div', {}, `${brl(valor(p))} cada`),
          el('div', { className: 'qtd' }, el('button', { textContent: '−', onclick: () => mudar(p.id, -1) }), String(n),
            el('button', { textContent: '+', onclick: () => mudar(p.id, 1) }))),
        el('button', { textContent: '🗑️', onclick: () => mudar(p.id, 0) }));
    }),
    ...(ids.length ? [el('div', { className: 'total' }, el('span', { textContent: 'TOTAL' }), el('span', { textContent: brl(total) })), aviso, fim]
      : [el('p', { textContent: 'Seu carrinho está vazio.' })]),
    el('button', { textContent: 'Continuar comprando', onclick: () => caixa.close() }));
  if (!caixa.open) caixa.showModal();
}

const abrirBase = abrir;
abrir = p => {
  abrirBase(p);
  const d = $('#detalhe');
  if (p.promo_price) d.querySelector('.preco').after(el('div', { className: 'economia', textContent: '💸 Você economiza ' + brl(p.price - p.promo_price) }));
  if (!p.stock) return;
  const b = el('button', { textContent: '🛒 Adicionar ao carrinho', onclick: () => {
    const ids = ler();
    if (ids.filter(x => x === p.id).length >= p.stock) return b.textContent = 'Todo o estoque já está no carrinho';
    gravar([...ids, p.id]);
    b.textContent = '✅ Adicionado';
  } });
  b.style.cssText = 'position:static;order:1;margin-top:auto;text-transform:none;font-size:1rem;background:var(--field);border:2px solid var(--line);box-shadow:none;padding:12px';
  d.lastElementChild.before(b);
};

// Página do produto: preço no botão, ficha e relacionados
document.head.append(el('style', { textContent: `
#detalhe .relacionados{order:1;margin-top:10px}
#detalhe .grade button.card{position:static;order:0;margin:0;padding:0 0 10px;text-transform:none;font-size:1rem;background:var(--panel);box-shadow:none;border:2px solid var(--line)}
#detalhe ul:empty{display:none}
` }));
const abrirComCarrinho = abrir;
abrir = p => {
  abrirComCarrinho(p);
  const d = $('#detalhe');
  const comprar = [...d.querySelectorAll('button')].find(b => b.textContent === 'Comprar agora');
  if (comprar) comprar.textContent = `Comprar agora • ${brl(valor(p))} no PIX`;
  const outros = produtos.filter(x => x.id !== p.id && x.stock)
    .sort((a, b) => (b.category_id === p.category_id) - (a.category_id === p.category_id)).slice(0, 4);
  if (outros.length) d.lastElementChild.before(el('section', { className: 'relacionados' },
    el('h2', { textContent: 'Você também pode gostar' }), el('div', { className: 'grade' }, ...outros.map(card))));
  d.scrollTop = 0;
};
