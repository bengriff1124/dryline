begin;
create table public.dryline_backups (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slot smallint not null check (slot between 1 and 10),
  id uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now(),
  player text not null check (char_length(player) between 1 and 32),
  payload text not null check (octet_length(payload) <= 131072 and payload ~ '^DRYSAVE [A-Za-z0-9+/=]+~[a-z0-9]+$'),
  primary key (owner,slot)
);
alter table public.dryline_backups enable row level security;
revoke all on public.dryline_backups from public, anon, authenticated;
grant select, delete on public.dryline_backups to authenticated;
grant insert (slot,player,payload) on public.dryline_backups to authenticated;
create policy read_own on public.dryline_backups for select to authenticated using (owner = (select auth.uid()));
create policy add_own on public.dryline_backups for insert to authenticated with check (owner = (select auth.uid()));
create policy remove_own on public.dryline_backups for delete to authenticated using (owner = (select auth.uid()));
commit;
