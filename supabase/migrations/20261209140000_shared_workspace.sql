create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    check (username ~ '^[a-z0-9._-]{3,30}$'),
  full_name text not null,
  role text not null default 'member'
    check (role in ('admin', 'member')),
  area_id text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_items (
  collection text not null
    check (collection in (
      'areas',
      'tasks',
      'notes',
      'inbox',
      'queries',
      'dailyStandups',
      'pomodoroSessions',
      'endpoints',
      'secrets',
      'settings'
    )),
  item_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null,
  primary key (collection, item_id)
);

create index if not exists workspace_items_updated_at_idx
  on public.workspace_items (updated_at desc);

create or replace function public.is_devhub_user_active()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and active = true
  );
$$;

revoke all on function public.is_devhub_user_active() from public, anon;
grant execute on function public.is_devhub_user_active() to authenticated;

alter table public.profiles enable row level security;
alter table public.workspace_items enable row level security;

drop policy if exists "active users can read profiles" on public.profiles;
create policy "active users can read profiles"
  on public.profiles for select to authenticated
  using (public.is_devhub_user_active());

drop policy if exists "active users can read shared workspace" on public.workspace_items;
create policy "active users can read shared workspace"
  on public.workspace_items for select to authenticated
  using (public.is_devhub_user_active());

drop policy if exists "active users can create shared workspace items" on public.workspace_items;
create policy "active users can create shared workspace items"
  on public.workspace_items for insert to authenticated
  with check (public.is_devhub_user_active());

drop policy if exists "active users can update shared workspace items" on public.workspace_items;
create policy "active users can update shared workspace items"
  on public.workspace_items for update to authenticated
  using (public.is_devhub_user_active())
  with check (public.is_devhub_user_active());

drop policy if exists "active users can delete shared workspace items" on public.workspace_items;
create policy "active users can delete shared workspace items"
  on public.workspace_items for delete to authenticated
  using (public.is_devhub_user_active());

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

revoke all on public.workspace_items from anon, authenticated;
grant select, insert, update, delete on public.workspace_items to authenticated;

create or replace function public.set_workspace_item_metadata()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  new.updated_by = auth.uid();
  return new;
end;
$$;

drop trigger if exists set_workspace_item_metadata on public.workspace_items;
create trigger set_workspace_item_metadata
  before insert or update on public.workspace_items
  for each row execute function public.set_workspace_item_metadata();

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'workspace_items'
  ) then
    alter publication supabase_realtime add table public.workspace_items;
  end if;
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;
end;
$$;
