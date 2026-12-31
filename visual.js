(() => {
  const OVERRIDE_KEY = 'superblox_admin_overrides_v1';
  const getOverrides = () => {
    try { return JSON.parse(localStorage.getItem(OVERRIDE_KEY) || '{}'); }
    catch { return {}; }
  };

  window.setAdminProductOverride = (productId, { title, price } = {}) => {
    const map = getOverrides();
    map[String(productId)] = { ...map[String(productId)], title, price };
    localStorage.setItem(OVERRIDE_KEY, JSON.stringify(map));
  };

  if (typeof abrir !== 'function') return;
  const abrirAnterior = abrir;

  abrir = (p) => {
    abrirAnterior(p);
    const d = document.querySelector('#detalhe');
    if (!d) return;

    const ov = getOverrides()[String(p.id)] || {};
    const tituloFinal = ov.title || p.admin_title || p.name || 'Produto';
    const precoFinal = ov.price ?? p.admin_price ?? p.promo_price ?? p.price;

    const ficha = Object.entries(p.features ?? {});
    const wrap = document.createElement('div');
    wrap.className = 'pg';

    const btnVoltar = document.createElement('button');
    btnVoltar.textContent = '← Voltar';
    btnVoltar.onclick = () => (typeof d.close === 'function' ? d.close() : d.removeAttribute('open'));

    const bloco = document.createElement('div');
    bloco.className = 'bloco';

    const h2 = document.createElement('h2');
    h2.textContent = tituloFinal;

    const seloPix = document.createElement('div');
    seloPix.style.cssText = 'font-size:12px;color:#b7a8d6;margin-top:4px;';
    seloPix.textContent = 'PREÇO EXCLUSIVO NO PIX';

    const valor = document.createElement('div');
    valor.className = 'valorzao';
    valor.textContent = typeof brl === 'function' ? brl(precoFinal) : String(precoFinal ?? '');

    bloco.append(h2);
    if (p.promo_price && precoFinal !== p.price && typeof brl === 'function') {
      const riscado = document.createElement('s');
      riscado.textContent = brl(p.price);
      bloco.append(riscado);
    }
    bloco.append(valor, seloPix);

    const trust = document.createElement('div');
    trust.className = 'bloco';
    trust.innerHTML = `
      <p><strong>⚡ Entrega imediata:</strong> Receba os dados após a confirmação do pagamento.</p>
      <p><strong>🛡️ Segurança total:</strong> Dados protegidos durante todo o processo.</p>
      <p><strong>💳 Formas de pagamento:</strong> Pix e Cartão.</p>
    `;

    const descBloco = document.createElement('div');
    descBloco.className = 'bloco';
    const h3 = document.createElement('h3');
    h3.textContent = 'Descrição';
    const desc = document.createElement('p');
    desc.textContent = p.description ?? '';
    descBloco.append(h3, desc);

    if (ficha.length) {
      const ul = document.createElement('ul');
      for (const [k, v] of ficha) {
        const li = document.createElement('li');
        li.textContent = `${k}: ${v}`;
        ul.append(li);
      }
      descBloco.append(ul);
    }

    wrap.append(btnVoltar, bloco, trust, descBloco);
    d.replaceChildren(wrap);
    d.scrollTop = 0;
  };
})();
