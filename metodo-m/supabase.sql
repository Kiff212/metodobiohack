-- =====================================================
-- Projeto: metodo-m
-- Banco: Supabase PostgreSQL
-- Objetivo: progresso de aulas + links de afiliados
-- =====================================================

-- Extensão para gerar UUIDs, se necessário.
create extension if not exists "pgcrypto";

-- -----------------------------------------------------
-- Tabela de progresso por usuário/aula
-- -----------------------------------------------------
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_slug text not null,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, lesson_slug)
);

comment on table public.user_progress is 'Armazena aulas concluídas por usuário.';
comment on column public.user_progress.lesson_slug is 'Slug da aula, exemplo: 01-introducao';

-- -----------------------------------------------------
-- Tabela de itens de afiliados
-- -----------------------------------------------------
create table if not exists public.affiliate_items (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('amazon', 'mercado_livre')),
  title text not null,
  url text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.affiliate_items is 'Links de afiliados mostrados após 100% de progresso.';

-- Seed opcional de exemplo
insert into public.affiliate_items (platform, title, url)
values
  ('amazon', 'Livro: Hábitos Atômicos', 'https://www.amazon.com.br/dp/8550807567?tag=seuafiliado-20'),
  ('mercado_livre', 'Kit Faixa Elástica Treino', 'https://mercadolivre.com.br/seu-link-afiliado')
on conflict do nothing;

-- -----------------------------------------------------
-- RLS
-- -----------------------------------------------------
alter table public.user_progress enable row level security;
alter table public.affiliate_items enable row level security;

-- user_progress: usuário só enxerga e altera os próprios dados
create policy "user_progress_select_own"
  on public.user_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "user_progress_insert_own"
  on public.user_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "user_progress_update_own"
  on public.user_progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_progress_delete_own"
  on public.user_progress
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- affiliate_items: leitura para usuários autenticados
create policy "affiliate_items_select_authenticated"
  on public.affiliate_items
  for select
  to authenticated
  using (is_active = true);

-- Gestão (insert/update/delete) restrita ao service role (backend/admin).
revoke insert, update, delete on public.affiliate_items from authenticated, anon;
grant select on public.affiliate_items to authenticated;
grant select, insert, update, delete on public.affiliate_items to service_role;

-- user_progress permissões para clientes autenticados
grant select, insert, update, delete on public.user_progress to authenticated;
revoke all on public.user_progress from anon;
