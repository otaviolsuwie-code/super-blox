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

// Tema roxo (fica por último para valer sobre o visual anterior)
document.head.append(Object.assign(document.createElement('style'), { textContent: `
:root{--line:#3a1d63!important;--field:#1c1230!important;--panel:#120d1c!important}
html{background:#0c0912!important}
body{background:radial-gradient(90% 45% at 50% 0,#35106a 0,transparent 70%),linear-gradient(115deg,transparent 35%,#2a0d52 50%,transparent 65%),#0c0912!important;background-attachment:fixed!important;color:#fff!important}
.banner{border:0!important;box-shadow:0 8px 30px #6d14d955}
#vitrine h2{font-weight:900;color:#fff;text-shadow:2px 3px 0 #5b12b5}
#vitrine h2::after{background:#7012d6}
.grade .card{background:#0b0a0f!important;border:1px solid #241a36!important;color:#fff;padding-bottom:10px}
.grade .card img{border-radius:0!important;margin:0;width:100%}
.card .valor{color:#fff!important;font-size:1.35rem!important}
.card .valor::after{content:' à vista no Pix';display:inline-block;margin-left:6px;font-size:.65rem;font-weight:700;color:#3ddc84;opacity:1;vertical-align:middle}
.grade .card button:not(:disabled),#detalhe .barra button:not(:disabled){background:#7012d6!important;color:#fff!important;border:0!important;box-shadow:0 4px 14px #7012d666}
#detalhe{background:#140b24!important;color:#fff}
#detalhe img:first-of-type,#detalhe .sem-foto,#detalhe .preco,#detalhe .barra{border-color:#3a1d63!important}
button:focus-visible{outline:2px solid #c79bff;outline-offset:2px}
` }));

// Categorias, cartões e atalhos
(() => {
const DISCORD = ''; // cole aqui o link do seu Discord
const SUPORTE = ''; // cole aqui o link do suporte (WhatsApp ou Discord)

document.head.append(el('style', { textContent: `
#vitrine section{margin-bottom:34px}
#vitrine h2{font-weight:900;text-shadow:2px 3px 0 #5b12b5}
#vitrine h2::after{background:#7012d6!important}
.grade .card{padding:0 0 10px!important}
.grade .card img{width:100%;margin:0;border-radius:0}
.grade .card .comprar{margin:auto 8px 0;padding:10px 4px;border-radius:12px;background:#7012d6;color:#fff;text-align:center;font-weight:800;font-size:.85rem}
.grade .card .comprar.fora{background:#2a2433;color:#aaa}
.card .preco{font-size:1.25rem;font-weight:900}
.voltar{margin-top:8px}
.discord{display:block;margin:14px 0;padding:14px;border:2px solid #7012d6;border-radius:14px;color:#fff;text-decoration:none;font-weight:800}
.suporte{position:fixed;right:14px;bottom:84px;z-index:4;padding:10px 16px;border-radius:30px;background:#7012d6;color:#fff;text-decoration:none;font-weight:800}
` }));

const link = (classe, texto, href) => el('a', { className: classe, textContent: texto, href, target: '_blank', rel: 'noopener' });
if (DISCORD) $('.banner').after(link('discord', '🎉 Entre na nossa comunidade no Discord ›', DISCORD));
if (SUPORTE) document.body.append(link('suporte', '💬 Suporte', SUPORTE));

const cardAntes = card;
card = p => {
  const c = cardAntes(p);
  c.append(el('span', { className: p.stock ? 'comprar' : 'comprar fora', textContent: p.stock ? '🛒 Comprar agora' : 'Esgotado' }));
  return c;
};

let categorias = [];
const escolher = id => {
  categoria = id;
  const botoes = [...$('#categorias').children];
  const posicao = id === null ? 0 : categorias.findIndex(c => c.id === id) + 1;
  botoes.forEach((b, i) => b.className = i === posicao ? 'on' : '');
  render();
  scrollTo(0, 0);
};
const secao = (titulo, lista) => el('section', {},
  el('h2', { textContent: titulo }), el('div', { className: 'grade' }, ...lista.map(card)));

render = () => {
  const q = $('#busca').value.toLowerCase(), max = +$('#max').value || Infinity;
  const lista = produtos.filter(p => (!categoria || p.category_id === categoria)
    && (p.name + JSON.stringify(p.features)).toLowerCase().includes(q)
    && (p.promo_price ?? p.price) <= max && (!$('#disp').checked || p.stock > 0));
  const grupos = categorias.map(c => [c.name, lista.filter(p => p.category_id === c.id)]);
  grupos.push(['Outros', lista.filter(p => !categorias.some(c => c.id === p.category_id))]);
  const partes = grupos.filter(g => g[1].length).map(g => secao(...g));
  if (categoria) partes.unshift(el('button', { className: 'voltar', textContent: '‹ Voltar', onclick: () => escolher(null) }));
  if (!lista.length) partes.push(el('p', { textContent: 'Nenhum produto encontrado.' }));
  $('#vitrine').replaceChildren(...partes);
};
['busca', 'max', 'disp'].forEach(id => $('#' + id).oninput = render);

db?.from('categories').select('*').order('position').then(({ data }) => {
  categorias = data ?? [];
  if (produtos.length) render();
});
})();
