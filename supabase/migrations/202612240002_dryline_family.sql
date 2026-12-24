-- The family board: careers and scores shared by devices that hold the family code.
-- Only a signed-in adult can make a family. Devices use the code, never an account.
-- Nobody can read or write the tables directly, only through the functions below.
begin;
create table public.dryline_families (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null unique references auth.users(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);
create table public.dryline_family_players (
  family uuid not null references public.dryline_families(id) on delete cascade,
  id text not null check (id ~ '^[a-z0-9]{4,20}$'),
  name text not null check (char_length(name) between 1 and 12),
  best integer[] not null default '{0,0,0,0}',
  star integer not null default 0,
  save text check (octet_length(save) <= 200000),
  rev integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (family, id)
);
alter table public.dryline_families enable row level security;
alter table public.dryline_family_players enable row level security;
revoke all on public.dryline_families, public.dryline_family_players from public, anon, authenticated;

-- the signed-in adult's family code; p_new makes a new one, and the old code stops working
create function public.dryline_family_code(p_new boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); b bytea := uuid_send(gen_random_uuid()); c text := ''; i integer;
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  if not p_new then
    select code into c from public.dryline_families where owner = me;
    if found then return c; end if;
    c := '';
  end if;
  -- 12 letters, 5 random bits each; bytes 6 to 8 of a uuid are partly fixed, so they are left out
  foreach i in array array[0,1,2,3,4,5,9,10,11,12,13,14] loop
    c := c || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', (get_byte(b, i) & 31) + 1, 1);
  end loop;
  insert into public.dryline_families (owner, code) values (me, c)
    on conflict (owner) do update set code = excluded.code;
  return c;
end $$;

-- everybody on the board; null when no family has this code
create function public.dryline_family_board(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'n', p.name, 'best', p.best, 'star', p.star)), '[]'::jsonb)
          from public.dryline_family_players p where p.family = f.id)
  from public.dryline_families f where f.code = p_code
$$;

-- One player's scores and career. A better score always stays. The career is stored only when it was built on the
-- newest copy (p_rev); otherwise nothing is overwritten and the newer copy comes back in "save".
create function public.dryline_family_put(p_code text, p_id text, p_name text, p_best integer[], p_star integer, p_save text, p_rev integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare f uuid; r public.dryline_family_players; b integer[]; newer boolean;
begin
  select id into f from public.dryline_families where code = p_code for update;
  if not found then return null; end if;
  select array_agg(least(greatest(coalesce(p_best[i], 0), 0), 500000) order by i) into b from generate_series(1, 4) i;
  if not exists (select 1 from public.dryline_family_players where family = f and id = p_id)
     and (select count(*) from public.dryline_family_players where family = f) >= 20 then
    raise exception 'this family is full' using errcode = '23514';
  end if;
  insert into public.dryline_family_players (family, id, name) values (f, p_id, p_name) on conflict do nothing;
  select * into r from public.dryline_family_players where family = f and id = p_id for update;
  newer := r.rev <> p_rev;
  update public.dryline_family_players p set
    best = (select array_agg(greatest(r.best[i], b[i]) order by i) from generate_series(1, 4) i),
    star = greatest(r.star, least(greatest(coalesce(p_star, 0), 0), 500000)),
    save = case when newer or p_save is null then r.save else p_save end,
    rev = case when newer or p_save is null then r.rev else r.rev + 1 end,
    updated_at = now()
  where p.family = f and p.id = p_id returning * into r;
  return jsonb_build_object('n', r.name, 'best', r.best, 'star', r.star, 'rev', r.rev, 'save', case when newer then r.save end);
end $$;

revoke all on function public.dryline_family_code(boolean) from public, anon;
revoke all on function public.dryline_family_board(text) from public;
revoke all on function public.dryline_family_put(text, text, text, integer[], integer, text, integer) from public;
grant execute on function public.dryline_family_code(boolean) to authenticated;
grant execute on function public.dryline_family_board(text) to anon, authenticated;
grant execute on function public.dryline_family_put(text, text, text, integer[], integer, text, integer) to anon, authenticated;
commit;
