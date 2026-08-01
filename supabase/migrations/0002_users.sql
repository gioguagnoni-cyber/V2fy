-- Clientes do SaaS (cadastro)
create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  cpf text not null unique,
  email text not null unique,
  phone text not null,
  created_at timestamptz not null default now()
);
