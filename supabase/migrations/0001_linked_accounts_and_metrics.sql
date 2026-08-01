-- Contas de redes sociais vinculadas pelos clientes
create table if not exists linked_accounts (
  id text primary key, -- "<platform>:<handle>"
  platform text not null,
  handle text not null,
  linked_at timestamptz not null default now()
);

-- Histórico diário de métricas por conta (séries temporais)
create table if not exists account_metrics_history (
  id bigint generated always as identity primary key,
  account_id text not null references linked_accounts (id) on delete cascade,
  captured_at timestamptz not null default now(),
  followers bigint not null,
  followers_growth_30d bigint not null,
  avg_engagement_rate numeric(6, 2) not null,
  total_reach_30d bigint not null,
  total_impressions_30d bigint not null,
  avg_likes bigint not null,
  avg_comments bigint not null
);

create index if not exists idx_metrics_history_account_time
  on account_metrics_history (account_id, captured_at desc);
