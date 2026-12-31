// Visual SUPER BLOX (carregar depois do app.js e do cart.js)
(() => {
const css = document.createElement('style');
css.textContent = `
.grade{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:700px){.grade{grid-template-columns:repeat(4,minmax(0,1fr))}}
.grade .card,#detalhe .grade button.card{position:relative!important;min-width:0;width:auto;overflow:hidden;border-radius:14px;box-shadow:none}
.grade .card img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#000}
.grade .card button{width:100%;padding:10px 4px;font-size:.9rem}
.selos{position:absolute;top:8px;left:8px;pointer-events:none}
.selo{background:#e11d48;color:#fff;font-size:.72rem;font-weight:900;padding:3px 8px;border-radius:8px}
#detalhe img{max-width:100%}
`;
document.head.append(css);

const novo = (tag, classe, texto) => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
};

// Selo de última unidade (o desconto já é feito no index.html)
try {
  const base = card;
  card = p => {
    const c = base(p);
    if (p.stock === 1) {
      const selos = novo('div', 'selos');
      selos.append(novo('div', 'selo', 'Última unidade'));
      c.append(selos);
    }
    return c;
  };
} catch (e) { console.warn('Selo não aplicado:', e); }

// Com poucos produtos, evita mostrar o mesmo item em três seções
function arrumar() {
  let poucos = false;
  try { poucos = produtos.length <= 4; } catch {}
  document.querySelectorAll('h2').forEach(h => {
    if (!['Em destaque', 'Recém-adicionados'].includes(h.textContent.trim())) return;
    const lista = h.nextElementSibling;
    if (!lista || !lista.querySelector('.card')) return;
  [h, lista].forEach(e => poucos ? e.style.setProperty('display', 'none', 'important') : e.style.removeProperty('display'));  
  });
}
new MutationObserver(arrumar).observe(document.body, { childList: true, subtree: true });
arrumar();
})();
