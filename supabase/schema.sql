-- À exécuter une fois dans Supabase > SQL Editor
create extension if not exists pgcrypto;

create type role_t as enum ('admin', 'secretaire', 'guichet');
create type computer_status as enum ('disponible', 'emprunte', 'maintenance', 'defaillant', 'perdu');
create type request_status as enum ('confirmee', 'liste_attente', 'expiree', 'annulee', 'honoree');

-- Comptes de connexion (les 2 patrons = admin, la secrétaire = secretaire, compte commun des employés = guichet)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role role_t not null default 'guichet',
  active boolean not null default true
);

-- Employés qui opèrent depuis le compte « guichet » : nom + code PIN
create table staff (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  pin_hash text not null,
  active boolean not null default true
);

create table computers (
  id uuid primary key default gen_random_uuid(),
  tag text unique not null,
  model text not null,
  serial text,
  cpu text,
  ram_gb int,
  storage text,
  accessories text default 'Chargeur',
  defects text,
  status computer_status not null default 'disponible',
  created_at timestamptz not null default now()
);

create table requests (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  full_name text not null,
  phone text not null,
  email text not null,
  address text,
  profession text,
  purpose text,
  start_date date,
  months int check (months between 1 and 6),
  relative_name text,
  relative_relation text,
  relative_phone text,
  doc_paths text[] not null default '{}',
  status request_status not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table loans (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  computer_id uuid not null references computers(id),
  request_id uuid references requests(id),
  borrower_name text not null,
  id_number text not null,
  phone text not null,
  email text,
  address text,
  profession text,
  relative_name text,
  relative_relation text,
  relative_phone text,
  start_date date not null,
  due_date date not null,
  returned_at timestamptz,
  return_notes text,
  operator text not null,
  finalized boolean not null default false,
  signature_path text,
  scan_path text,
  created_at timestamptz not null default now()
);

create table audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  target text,
  detail jsonb
);

-- Aucune policy : seul le serveur Next.js (clé service) lit et écrit.
alter table profiles enable row level security;
alter table staff enable row level security;
alter table computers enable row level security;
alter table requests enable row level security;
alter table loans enable row level security;
alter table audit_log enable row level security;

-- Places libres = ordinateurs disponibles - réservations confirmées encore valables
create or replace function available_slots() returns int language sql stable as $$
  select greatest(0,
    (select count(*) from computers where status = 'disponible')
    - (select count(*) from requests where status = 'confirmee' and expires_at > now())
  )::int;
$$;

-- Espaces de stockage privés
insert into storage.buckets (id, name, public) values ('documents', 'documents', false), ('contracts', 'contracts', false)
on conflict do nothing;

-- Prolongations (avenants)
create table loan_extensions (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references loans(id) on delete cascade,
  old_due date not null,
  new_due date not null,
  months int not null check (months between 1 and 6),
  operator text not null,
  created_at timestamptz not null default now()
);
alter table loan_extensions enable row level security;

-- Paramètres modifiables depuis l'interface
create table settings (key text primary key, value text not null);
alter table settings enable row level security;
