cd /mnt/user-data/outputs; grep -q 'Categorias, cartões' visual.js && cat >> visual.js <<'EOF'

// Nova página do produto e cartões sem botão repetido
(() => {
document.head.append(el('style', { textContent: `
#detalhe{padding:12px;border:1px solid #3a1d63!important;border-radius:18px}
#detalhe .pg{display:flex;flex-direction:column;gap:12px;text-align:left}
#detalhe .pg .bloco{background:#1b0f31;border:1px solid #4a2580;border-radius:18px;padding:14px}
#detalhe .pg img,#detalhe .pg .capa{display:block;width:100%;max-height:60vh;object-fit:contain;border:0!important;border-radius:14px;margin:0 0 8px}
#detalhe .pg .capa{aspect-ratio:16/9;display:grid;place-items:center;background:linear-gradient(135deg,#7012d6,#2a0d52);font-weight:900;font-size:1.5rem}
#detalhe .pg h2{margin:8px 0;font-size:1.25rem!important}
#detalhe .pg h3{margin:0 0 8px;font-size:1.1rem}
#detalhe .pg .valorzao{font-size:2rem;font-weight:900;color:#fff}
#detalhe .pg s{display:block;opacity:.6}
#detalhe .pg small{display:block;opacity:.6;font-weight:700;margin-bottom:12px}
#detalhe .pg p,#detalhe .pg ul{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
#detalhe .pg ul{padding-left:18px;margin-top:8px}
#detalhe .pg button{position:static!important;display:block;width:100%;margin:8px 0 0!important;padding:14px!important;border-radius:14px!important;font-weight:900;text-transform:none!important;background:transparent!important;border:1px solid #6b3bb0!important;color:#fff!important;box-shadow:none!important}
#detalhe .pg button.principal{background:#7012d6!important;border:0!important}
#detalhe .pg button:disabled{background:#2a2433!important;border:0!important;color:#aaa!important}
` }));

const abrirAnterior = abrir;
abrir = p => {
  abrirAnterior(p);
  const d = $('#detalhe');
  const original = [...d.querySelectorAll('button')]
    .find(b => /^comprar agora/i.test(b.textContent.trim()) && !b.closest('.card,.barra'));
  const comprar = el('button', { className: 'principal', textContent: p.stock ? '🛒 Comprar agora' : 'Esgotado',
    disabled: !p.stock || !original });
  comprar.onclick = original?.onclick ?? null;
  const carrinho = p.stock && typeof gravar === 'function' ? el('button', { textContent: '+ Adicionar ao carrinho', onclick: e => {
    const ids = ler();
    if (ids.filter(x => x === p.id).length >= p.stock) return e.target.textContent = 'Todo o estoque já está no carrinho';
    gravar([...ids, p.id]);
    e.target.textContent = '✅ Adicionado';
  } }) : null;
  const ficha = Object.entries(p.features ?? {});
  d.replaceChildren(el('div', { className: 'pg' },
    el('button', { textContent: '‹ Voltar', onclick: () => d.close() }),
    el('div', { className: 'bloco' },
      ...(p.images?.length ? p.images.map(src => el('img', { src, alt: p.name })) : [el('div', { className: 'capa', textContent: 'SUPER BLOX' })]),
      el('h2', { textContent: p.name }),
      p.promo_price ? el('s', { textContent: brl(p.price) }) : null,
      el('div', { className: 'valorzao', textContent: brl(p.promo_price ?? p.price) }),
      el('small', { textContent: 'PREÇO À VISTA NO PIX' }),
      comprar, carrinho),
    el('div', { className: 'bloco' }, el('h3', { textContent: 'Descrição' }), el('p', { textContent: p.description ?? '' }),
      ficha.length ? el('ul', {}, ...ficha.map(([k, v]) => el('li', { textContent: `${k}: ${v}` }))) : null),
    el('div', { className: 'bloco' }, el('h3', { textContent: 'Como você recebe' }),
      el('p', { textContent: '1. Pague com Pix\n2. Login e senha aparecem em Meus pedidos\n3. Entre e troque a senha' }))));
  d.scrollTop = 0;
};

// Esconde o botão e o aviso repetidos nos cartões
const limpar = () => document.querySelectorAll('.grade .card').forEach(c => {
  const meu = c.querySelector('.comprar');
  if (!meu) return;
  const outro = [...c.querySelectorAll('*')].some(e => e !== meu && !e.children.length && /^(comprar agora|esgotado)/i.test(e.textContent.trim()));
  if (outro) meu.style.setProperty('display', 'none', 'important');
  c.querySelector('span.fora:not(.comprar)')?.style.setProperty('display', 'none', 'important');
});
new MutationObserver(limpar).observe($('#vitrine'), { childList: true, subtree: true });
limpar();
})();
EOF
node --check visual.js && echo ok
