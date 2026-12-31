// Visual SUPER BLOX
(() => {
const css = document.createElement('style');
css.textContent = `
.grade{display:flex!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;padding-bottom:8px}
.grade .card,#detalhe .grade button.card{flex:0 0 72%;max-width:280px;scroll-snap-align:start;position:relative!important;overflow:hidden;border-radius:18px}
.grade .card img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#000}
.grade .card button{width:100%;padding:12px 6px;font-size:1rem;border-radius:12px}
.card .valor{font-size:1.6rem;font-weight:900;color:#ffca28}
.card .antigo{display:block;margin:4px 10px 0;opacity:.6;font-size:.9rem;text-align:left}
#detalhe button.fixo{position:sticky!important;bottom:0;order:2;z-index:5;width:100%;flex-shrink:0;margin-top:12px}
`;
document.head.append(css);

try {
  const base = card;
  card = p => {
    const c = base(p);
    const itens = [...c.querySelectorAll('*')].filter(e => !e.children.length);
    const preco = itens.find(e => e.textContent.trim().startsWith('R$'));
    if (preco) {
      preco.classList.add('valor');
      if (p.promo_price && !c.textContent.includes(brl(p.price))) {
        const antigo = document.createElement('s');
        antigo.className = 'antigo';
        antigo.textContent = brl(p.price);
        preco.before(antigo);
      }
    }
    const botao = itens.find(e => e.textContent.trim() === 'Ver detalhes');
    if (botao) botao.textContent = 'Comprar agora ›';
    return c;
  };
} catch (e) { console.warn(e); }

try {
  const abrirAntes = abrir;
  abrir = p => {
    abrirAntes(p);
    const comprar = [...document.querySelectorAll('#detalhe button')]
      .find(b => /^comprar agora/i.test(b.textContent.trim()) && !b.closest('.card'));
    if (comprar) comprar.classList.add('fixo');
  };
} catch (e) { console.warn(e); }

function arrumar() {
  let poucos = false;
  try { poucos = produtos.length <= 4; } catch {}
  document.querySelectorAll('h2').forEach(h => {
    if (!['Em destaque', 'Recém-adicionados'].includes(h.textContent.trim())) return;
    const lista = h.nextElementSibling;
    if (!lista || !lista.querySelector('.card')) return;
    [h, lista].forEach(e => poucos
      ? e.style.setProperty('display', 'none', 'important')
      : e.style.removeProperty('display'));
  });
}
new MutationObserver(arrumar).observe(document.body, { childList: true, subtree: true });
arrumar();
})();
