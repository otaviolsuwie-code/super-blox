const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const brl = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pronto = CONFIG.url.startsWith('http');
const db = pronto ? supabase.createClient(CONFIG.url, CONFIG.anonKey) : null;
let produtos = [], categoria = null, modo = 'entrar', usuario = null;

function preco(p) {
  return el('span', { className: 'preco' }, p.promo_price ? el('s', { textContent: brl(p.price) + ' ' }) : null, brl(p.promo_price ?? p.price));
}
function card(p) {
  const c = el('button', { className: 'card', onclick: () => abrir(p) },
    p.images[0] && el('img', { src: p.images[0], alt: '', loading: 'lazy' }),
    el('span', { textContent: p.name }), preco(p),
    el('span', { className: p.stock ? '' : 'fora', textContent: p.stock ? `${p.stock} em estoque` : 'PRODUTO ESGOTADO' }));
  return c;
}
function abrir(p) {
  const d = $('#detalhe');
  d.replaceChildren(
    ...p.images.map(src => el('img', { src, alt: p.name })),
    el('h2', { textContent: p.name }), preco(p),
    el('p', { textContent: p.description }),
    el('ul', {}, ...Object.entries(p.features).map(([k, v]) => el('li', { textContent: `${k}: ${v}` }))),
    p.stock ? el('button', { textContent: 'Comprar agora', onclick: async () => {
      if (!usuario) { d.close(); definirModo('entrar'); return $('#auth').showModal(); }
      const { error } = await db.rpc('create_order', { pid: p.id });
      if (error) return alert(error.message);
      location.href = 'pedidos.html';
    } }) : el('p', { textContent: 'PRODUTO ESGOTADO' }),
    el('button', { textContent: 'Fechar', onclick: () => d.close() }));
  d.showModal();
}
function render() {
  const q = $('#busca').value.toLowerCase(), max = +$('#max').value || Infinity;
  const lista = produtos.filter(p => (!categoria || p.category_id === categoria)
    && (p.name + JSON.stringify(p.features)).toLowerCase().includes(q)
    && (p.promo_price ?? p.price) <= max && (!$('#disp').checked || p.stock > 0));
  const filtrando = q || categoria || max < Infinity || $('#disp').checked;
  const secoes = filtrando ? [['Resultados', lista]] : [
    ['Em destaque', lista.filter(p => p.featured)],
    ['Ofertas', lista.filter(p => p.promo_price)],
    ['Recém-adicionados', lista.slice(0, 8)],
    ['Todos os produtos', lista]];
  $('#vitrine').replaceChildren(...secoes.filter(s => s[1].length).map(([t, l]) =>
    el('section', {}, el('h2', { textContent: t }), el('div', { className: 'grade' }, ...l.map(card)))));
  if (!lista.length) $('#vitrine').textContent = 'Nenhum produto encontrado.';
}
async function carregar() {
  if (!db) return $('#aviso').textContent = 'Loja ainda não configurada: preencha o arquivo config.js.';
  $('#aviso').textContent = 'Carregando produtos…';
  const [c, p] = await Promise.all([
    db.from('categories').select('*').order('position'),
    db.from('products').select('*').order('created_at', { ascending: false })]);
  if (c.error || p.error) return $('#aviso').textContent = 'Não foi possível carregar. Atualize a página.';
  $('#aviso').textContent = '';
  produtos = p.data;
  const botoes = [{ id: null, name: 'Todas' }, ...c.data].map(cat => el('button', {
    textContent: cat.name, className: cat.id === categoria ? 'on' : '',
    onclick: e => { categoria = cat.id; botoes.forEach(b => b.className = ''); e.target.className = 'on'; render(); } }));
  $('#categorias').replaceChildren(...botoes);
  render();
}
function definirModo(m) {
  modo = m;
  const f = $('#form');
  const nomes = { entrar: 'Entrar', cadastro: 'Criar conta', nova: 'Salvar nova senha' };
  $('#titulo').textContent = $('#enviar').textContent = nomes[m];
  f.nome.hidden = m !== 'cadastro'; f.nome.required = m === 'cadastro';
  f.email.hidden = m === 'nova'; f.email.required = m !== 'nova';
  $('#trocar').textContent = m === 'entrar' ? 'Criar conta' : 'Já tenho conta';
  $('#msg').textContent = '';
}
$('#form').onsubmit = async e => {
  e.preventDefault();
  if (!db) return $('#msg').textContent = 'Configure o Supabase primeiro.';
  const f = e.target, email = f.email.value, password = f.senha.value;
  $('#enviar').disabled = true;
  const { data, error } = modo === 'entrar' ? await db.auth.signInWithPassword({ email, password })
    : modo === 'cadastro' ? await db.auth.signUp({ email, password, options: { data: { name: f.nome.value }, emailRedirectTo: location.origin + location.pathname } })
    : await db.auth.updateUser({ password });
  $('#enviar').disabled = false;
  const erros = {
    'User already registered': 'Este e-mail já tem conta. Toque em "Já tenho conta" e entre.',
    'Invalid login credentials': 'E-mail ou senha incorretos.',
    'Email not confirmed': 'Esta conta ainda não foi confirmada. Fale com o suporte.'
  };
  if (error) return $('#msg').textContent = erros[error.message] ?? 'Não deu certo: ' + error.message;
  if (modo === 'cadastro' && !data.session) return $('#msg').textContent = 'Confira seu e-mail para confirmar a conta.';
  f.reset();
  $('#auth').close();
  $('#aviso').textContent = modo === 'nova' ? 'Senha alterada.' : 'Você entrou como ' + email;
};
$('#esqueci').onclick = async () => {
  const email = $('#form').email.value;
  if (!db || !email) return $('#msg').textContent = 'Digite seu e-mail primeiro.';
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
  $('#msg').textContent = error ? error.message : 'Se o e-mail existir, você receberá um link.';
};
$('#conta').onclick = async () => {
  if (usuario) return db.auth.signOut();
  definirModo('entrar'); $('#auth').showModal();
};
$('#trocar').onclick = () => definirModo(modo === 'entrar' ? 'cadastro' : 'entrar');
$('#fechar').onclick = () => $('#auth').close();
['busca', 'max', 'disp'].forEach(id => $('#' + id).oninput = render);
db?.auth.onAuthStateChange((evento, sessao) => {
  usuario = sessao?.user ?? null;
  $('#conta').textContent = usuario ? 'Sair' : 'Entrar';
  setTimeout(botaoPainel, 0);
  if (evento === 'PASSWORD_RECOVERY') { definirModo('nova'); $('#auth').showModal(); }
});

async function botaoPainel() {
  $('#painel-adm')?.remove();
  $('#meus')?.remove();
  if (!usuario) return;
  $('header').append(el('button', { id: 'meus', textContent: 'Meus pedidos', onclick: () => location.href = 'pedidos.html' }));
  const { data } = await db.from('profiles').select('role').eq('id', usuario.id).single();
  if (data?.role === 'admin' && !$('#painel-adm'))
    $('header').append(el('button', { id: 'painel-adm', textContent: 'Painel ADM', onclick: () => location.href = 'admin.html' }));
}
carregar();
