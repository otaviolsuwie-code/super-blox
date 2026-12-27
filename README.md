# SUPER BLOX

## Configurar
1. Crie um projeto em supabase.com e rode `supabase/schema.sql` no SQL Editor.
2. Copie a URL e a chave anon para `config.js`.
3. Envie estes arquivos para um repositório no GitHub.
4. No GitHub: Settings > Pages > Deploy from a branch > main / root.
5. No Supabase: Authentication > URL Configuration: coloque o endereço do GitHub Pages em Site URL e Redirect URLs.
   Para uso real, configure um SMTP próprio (o e-mail padrão é muito limitado).

## Cadastrar produtos (até existir o painel)
Use o Table Editor: `products` e depois uma linha em `stock_units` por unidade (o estoque atualiza sozinho).

## Status
Feito (ainda não testado com um Supabase real): vitrine, busca, filtros, detalhes, cadastro, login, recuperação de senha, tabelas e RLS.

Falta: painel admin e upload de imagens; carrinho e reserva de estoque; PIX Asaas + webhook (Edge Functions);
expiração/cancelamento; entrega; área do cliente; notificações; banner/cores configuráveis; mais vendidos; testes.
