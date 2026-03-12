-- Tabela de lojas (gerenciada pelo super admin)
create table if not exists lojas (
  id          bigint primary key generated always as identity,
  slug        text unique not null,
  nome        text not null,
  whatsapp    text not null default '',
  pin         text not null default '1234',
  ativa       boolean not null default true,
  notas       text not null default '',
  criada_em   timestamptz not null default now()
);

-- Tabela de stores (configuração de cada loja)
create table if not exists stores (
  id      bigint primary key generated always as identity,
  slug    text unique not null references lojas(slug) on delete cascade,
  dados   jsonb not null default '{}'
);

-- Tabela de agendamentos
create table if not exists agendamentos (
  id         bigint primary key generated always as identity,
  slug       text not null references lojas(slug) on delete cascade,
  dados      jsonb not null default '{}',
  criado_em  timestamptz not null default now()
);

-- Índices para performance
create index if not exists idx_agendamentos_slug on agendamentos(slug);
create index if not exists idx_stores_slug on stores(slug);

-- ─── RLS (Row Level Security) ────────────────────────────────────────────────
-- Permite leitura/escrita pública por slug (o app controla acesso via PIN)

alter table lojas       enable row level security;
alter table stores      enable row level security;
alter table agendamentos enable row level security;

-- Lojas: leitura pública (para verificar se slug existe), escrita só via service key
create policy "lojas_read"  on lojas       for select using (true);
create policy "stores_all"  on stores      for all    using (true) with check (true);
create policy "appts_all"   on agendamentos for all    using (true) with check (true);
