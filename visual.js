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
// Tela do produto
(() => {
const css = document.createElement('style');
css.textContent = `
#detalhe img:first-of-type,#detalhe .sem-foto{width:100%;border-radius:16px;border:2px solid var(--line)}
#detalhe .sem-foto{aspect-ratio:16/9;display:grid;place-items:center;font-size:1.6rem;font-weight:900;background:var(--field)}
#detalhe h2:first-of-type{font-size:1.6rem;text-transform:uppercase;line-height:1.25}
#detalhe .preco{background:var(--field);border:2px solid var(--line);border-radius:16px;padding:14px;font-size:2rem}
#detalhe .barra{position:sticky;bottom:0;order:9;z-index:6;flex-shrink:0;display:flex;align-items:center;gap:14px;background:var(--panel);border-top:2px solid var(--line);padding:12px;margin-top:auto}
#detalhe .barra small{display:block;opacity:.7}
#detalhe .barra strong{font-size:1.5rem;white-space:nowrap}
#detalhe .barra button{position:static;flex:1;margin:0;padding:16px;font-size:1.1rem;font-weight:900;border:0;border-radius:14px;background:linear-gradient(110deg,#ffb100,#ffd95a);color:#2a1800}
#detalhe .barra button:disabled{background:var(--field);color:inherit;opacity:.6}
`;
document.head.append(css);

const novo = (tag, props = {}, ...filhos) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...filhos);
  return e;
};

const antes = abrir;
abrir = p => {
  const d = document.querySelector('#detalhe');
  d.querySelectorAll('.barra,.sem-foto').forEach(e => e.remove());
  antes(p);
  if (!p.images?.[0])
    d.querySelector('h2')?.before(novo('div', { className: 'sem-foto', textContent: 'SUPER BLOX' }));
  const original = [...d.querySelectorAll('button')]
    .find(b => /^comprar agora/i.test(b.textContent.trim()) && !b.closest('.card,.barra'));
  original?.style.setProperty('display', 'none', 'important');
  const comprar = novo('button', {
    type: 'button',
    textContent: p.stock ? 'Comprar agora' : 'Esgotado',
    disabled: !p.stock || !original,
    onclick: () => original.click()
  });
  d.append(novo('div', { className: 'barra' },
    novo('div', {},
      novo('small', { textContent: 'À vista no Pix' }),
      novo('strong', { textContent: brl(Number(p.promo_price ?? p.price)) })),
    comprar));
};
})();
// Visual da loja: banner e grade
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.banner{background:url(banner.jpg) center/cover no-repeat!important;aspect-ratio:2/1;padding:0!important;min-height:0;border:2px solid var(--line)!important;border-radius:18px!important}
.banner>*{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#vitrine h2{display:block;text-align:center;border:0;padding:0;margin:28px 0 14px;font-size:1.35rem;text-transform:uppercase}
#vitrine h2::before{display:none}
#vitrine h2::after{content:'';display:block;width:60px;height:3px;margin:8px auto 0;background:#ffca28;border-radius:3px}
.grade{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;overflow:visible!important;gap:10px!important}
@media(min-width:700px){.grade{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
.grade .card{max-width:none!important;width:auto!important;border-radius:16px!important}
.grade .card img{aspect-ratio:auto!important;height:auto!important}
.card .valor{font-size:1.25rem!important}
.card .valor::after{content:' no Pix';font-size:.7rem;opacity:.7}
.grade .card button{font-size:.85rem!important;padding:11px 4px!important}
.grade .card button:not(:disabled){background:linear-gradient(110deg,#1668ff,#19c8ff);color:#fff;border:0}
` }));
