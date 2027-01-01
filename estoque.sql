-- Rode tudo uma vez no SQL Editor do Supabase.
create table sb_admins (email text primary key);
create table sb_produtos (id uuid primary key default gen_random_uuid(), category text not null, name text not null,
  price numeric(10,2) not null check (price>0), old_price numeric(10,2), image text default '', description text default '',
  estoque int not null default 0, criado timestamptz default now());
create table sb_pedidos (id uuid primary key default gen_random_uuid(), user_id uuid not null, email text, produto_id uuid,
  produto_nome text, total numeric(10,2), status text not null default 'pendente', credencial text, criado timestamptz default now());
create table sb_estoque (id uuid primary key default gen_random_uuid(), produto_id uuid not null references sb_produtos on delete cascade,
  credencial text not null, pedido_id uuid references sb_pedidos);

create function sb_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from sb_admins where lower(email)=lower(auth.jwt()->>'email')) $$;

create function sb_contar() returns trigger language plpgsql security definer set search_path=public as $$
begin
  update sb_produtos set estoque=(select count(*) from sb_estoque e where e.produto_id=sb_produtos.id and e.pedido_id is null)
  where id in (new.produto_id, old.produto_id);
  return null;
end $$;
create trigger sb_contar after insert or update or delete on sb_estoque for each row execute function sb_contar();

create function sb_comprar(pid uuid, cupom text default '') returns void language plpgsql security definer set search_path=public as $$
declare p sb_produtos; u uuid; o uuid;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  if (select count(*) from sb_pedidos where user_id=auth.uid() and status='pendente')>=3 then
    raise exception 'Você já tem 3 pedidos pendentes'; end if;
  select * into p from sb_produtos where id=pid;
  select id into u from sb_estoque where produto_id=pid and pedido_id is null limit 1 for update skip locked;
  if u is null then raise exception 'Produto esgotado'; end if;
  insert into sb_pedidos(user_id,email,produto_id,produto_nome,total) values(auth.uid(), auth.jwt()->>'email', pid, p.name,
    round(p.price * case when upper(cupom) in ('SUPER10','RD700') then 0.9 else 1 end, 2)) returning id into o;
  update sb_estoque set pedido_id=o where id=u;
end $$;

create function sb_entregar(oid uuid) returns void language plpgsql security definer set search_path=public as $$
begin
  if not sb_admin() then raise exception 'sem permissao'; end if;
  update sb_pedidos set status='entregue', credencial=(select credencial from sb_estoque where pedido_id=oid)
  where id=oid and status='pendente';
end $$;

create function sb_cancelar(oid uuid) returns void language plpgsql security definer set search_path=public as $$
begin
  if not sb_admin() then raise exception 'sem permissao'; end if;
  update sb_pedidos set status='cancelado' where id=oid and status='pendente';
  if found then update sb_estoque set pedido_id=null where pedido_id=oid; end if;
end $$;

alter table sb_admins enable row level security;
alter table sb_produtos enable row level security;
alter table sb_pedidos enable row level security;
alter table sb_estoque enable row level security;
create policy ver on sb_produtos for select using (true);
create policy adm on sb_produtos for all using (sb_admin()) with check (sb_admin());
create policy adm on sb_estoque for all using (sb_admin()) with check (sb_admin());
create policy ver on sb_pedidos for select using (user_id=auth.uid() or sb_admin());

insert into sb_admins values ('otaviolsuwie@gmail.com');
