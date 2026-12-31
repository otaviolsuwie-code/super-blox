// Visual SUPER BLOX (carregar depois do app.js e do cart.js)
(() => {
const css = document.createElement('style');
css.textContent = `
.grade{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:700px){.grade{grid-template-columns:repeat(4,minmax(0,1fr))}}
.grade .card,#detalhe .grade button.card{position:relative!important;min-width:0;width:auto;overflow:hidden;border-radius:14px;box-shadow:none}
.grade .card img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#000}
.grade .card button{width:100%;padding:10px 4px;font-size:.9rem}
.selos{position:absolute;top:6px;left:6px;right:6px;display:flex;justify-content:space-between;gap:4px;pointer-events:none}
.selo{background:#e11d48;color:#fff;font-size:.75rem;font-weight:900;padding:3px 8px;border-radius:8px}
.selo.ultima{background:#ffca28;color:#2a1800;margin-left:auto}
#detalhe img{max-width:100%}
.rodape{margin:32px 0 0;padding:24px 16px;border-top:2px solid var(--line);display:grid;gap:14px;text-align:center}
.rodape a{color:inherit;font-weight:900}
.rodape p{margin:0;opacity:.8;font-size:.9rem}
`;
document.head.append(css);

const novo = (tag, classe, texto) => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
};

// Selos de desconto e de última unidade nos cards
try {
  const base = card;
  card = p => {
    const c = base(p);
    const selos = novo('span', 'selos');
    const preco = Number(p.price), promo = Number(p.promo_price);
    if (p.promo_price && promo < preco)
      selos.append(novo('span', 'selo', `-${Math.round((1 - promo / preco) * 100)}%`));
    if (p.stock === 1) selos.append(novo('span', 'selo ultima', 'Última unidade'));
    c.append(selos);
    return c;
  };
} catch (e) { console.warn('Selos não aplicados:', e); }

// Com poucos produtos, evita mostrar o mesmo item em três seções
function arrumar() {
  let poucos = false;
  try { poucos = produtos.length <= 4; } catch {}
  document.querySelectorAll('h2').forEach(h => {
    if (!['Em destaque', 'Recém-adicionados'].includes(h.textContent.trim())) return;
    const lista = h.nextElementSibling;
    if (!lista || !lista.querySelector('.card')) return;
    h.style.display = lista.style.display = poucos ? 'none' : '';
  });
}
new MutationObserver(arrumar).observe(document.body, { childList: true, subtree: true });
arrumar();

// Rodapé
const rodape = novo('footer', 'rodape');
const pedidos = novo('a', '', 'Meus pedidos');
pedidos.href = 'pedidos.html';
rodape.append(
  novo('strong', '', 'SUPER BLOX'),
  novo('p', '', 'Pague com Pix e receba o login em Meus pedidos.'),
  pedidos,
  novo('p', '', 'Loja sem vínculo com a Roblox Corporation.'));
document.body.append(rodape);
})();
