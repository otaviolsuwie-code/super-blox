// Carrinho da SUPER BLOX, sem cupom (carregar depois do app.js)
const lerCarrinho = () => { try { return JSON.parse(localStorage.getItem('carrinho')) || []; } catch { return []; } };
const gravar = ids => { try { localStorage.setItem('carrinho', JSON.stringify(ids)); } catch {} contar(); };

const botaoCarrinho = el('button', { className: 'ico', onclick: mostrarCarrinho });
botaoCarrinho.setAttribute('aria-label', 'Carrinho');
$('#perfil').before(botaoCarrinho);
function contar() { const n = lerCarrinho().length; botaoCarrinho.textContent = n ? '🛒' + n : '🛒'; }
contar();

const caixa = el('dialog');
document.body.append(caixa);

function mostrarCarrinho() {
  const ids = lerCarrinho().filter(id => produtos.some(p => p.id === id));
  const itens = ids.map(id => produtos.find(p => p.id === id));
  const total = itens.reduce((s, p) => s + Number(p.promo_price ?? p.price), 0);
  const aviso = el('p', {});
  const finalizar = el('button', { id: 'enviar', textContent: 'Finalizar compra', onclick: async () => {
    if (!usuario) { caixa.close(); definirModo('entrar'); return $('#auth').showModal(); }
    finalizar.disabled = true;
    const { error } = await db.rpc('create_cart', { pids: ids });
    finalizar.disabled = false;
    if (error) return aviso.textContent = error.message;
    gravar([]);
    location.href = 'pedidos.html';
  } });
  caixa.replaceChildren(
    el('h2', { textContent: `Carrinho (${itens.length})` }),
    ...itens.map((p, i) => el('div', { className: 'item' },
      el('p', { textContent: `${p.name} — ${brl(p.promo_price ?? p.price)}` }),
      el('button', { textContent: 'Remover', onclick: () => { ids.splice(i, 1); gravar(ids); mostrarCarrinho(); } }))),
    ...(itens.length
      ? [el('p', { className: 'preco', textContent: 'Total: ' + brl(total) }), aviso, finalizar]
      : [el('p', { textContent: 'Seu carrinho está vazio.' })]),
    el('button', { textContent: 'Continuar comprando', onclick: () => caixa.close() }));
  if (!caixa.open) caixa.showModal();
}

const abrirBase = abrir;
abrir = p => {
  abrirBase(p);
  if (!p.stock) return;
  const b = el('button', { textContent: '🛒 Adicionar ao carrinho', onclick: () => {
    const ids = lerCarrinho();
    if (ids.filter(id => id === p.id).length >= p.stock) return b.textContent = 'Todo o estoque já está no carrinho';
    gravar([...ids, p.id]);
    b.textContent = '✅ Adicionado';
  } });
  b.style.cssText = 'position:static;order:1;margin-top:auto;text-transform:none;font-size:1rem;background:var(--field);border:2px solid var(--line);box-shadow:none;padding:12px';
  $('#detalhe').lastElementChild.before(b);
};
