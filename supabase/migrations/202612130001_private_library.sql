-- Mirror persisted library entities. No public/community policies or automatic sync.
begin;
create table public.profiles (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '', username text not null default '',
  updated_at timestamptz not null default now()
);
create table public.permissions (
  owner_id uuid not null references auth.users(id) on delete cascade,
  operation text not null check (operation in ('offline-capture','online-capture','online-processing','ai-processing','sharing')),
  scope text not null check (length(scope) between 1 and 128),
  grant_state text not null check (grant_state in ('granted','denied')),
  updated_at timestamptz not null default now(), primary key(owner_id, operation, scope)
);
create table public.categories (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null default replace(gen_random_uuid()::text,'-',''),
  name text not null check (length(btrim(name)) between 1 and 120),
  primary key(owner_id,id), unique(owner_id,name)
);
create function public.link_platform(input text) returns text language sql immutable set search_path = '' as $$
  select case
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*instagram\.com([/:?#]|$)' then 'instagram'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*(youtube\.com|youtu\.be)([/:?#]|$)' then 'youtube'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*(spotify\.com|spotify\.link)([/:?#]|$)' then 'spotify'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*tiktok\.com([/:?#]|$)' then 'tiktok'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*(x\.com|twitter\.com)([/:?#]|$)' then 'x'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*(pinterest\.com|pin\.it)([/:?#]|$)' then 'pinterest'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*(facebook\.com|fb\.watch)([/:?#]|$)' then 'facebook'
    when lower(input) ~ '^https?://music\.apple\.com([/:?#]|$)' then 'apple-music'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*soundcloud\.com([/:?#]|$)' then 'soundcloud'
    when lower(input) ~ '^https?://([a-z0-9-]+\.)*vimeo\.com([/:?#]|$)' then 'vimeo' else 'web' end;
$$;
create table public.links (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null default replace(gen_random_uuid()::text,'-',''),
  url text not null check (url ~* '^https?://[^/?#[:space:]@]+([/?#][^[:space:]]*)?$' and length(url) <= 8192),
  title text, category_id text, platform text generated always as (public.link_platform(url)) stored,
  captured_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key(owner_id,id), foreign key(owner_id,category_id) references public.categories(owner_id,id)
);
create index links_capture on public.links(owner_id,captured_at desc);
create index links_platform on public.links(owner_id,platform);
create table public.tags (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null default replace(gen_random_uuid()::text,'-',''),
  name text not null check (name = lower(btrim(name)) and length(name) between 1 and 120),
  primary key(owner_id,id), unique(owner_id,name)
);
create table public.link_tags (
  owner_id uuid not null, link_id text not null, tag_id text not null,
  state text not null check(state in ('confirmed','uncertain','unresolved')),
  primary key(owner_id,link_id,tag_id),
  foreign key(owner_id,link_id) references public.links(owner_id,id) on delete cascade,
  foreign key(owner_id,tag_id) references public.tags(owner_id,id) on delete cascade
);
create table public.folders (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null default replace(gen_random_uuid()::text,'-',''),
  name text not null check (length(btrim(name)) between 1 and 120),
  icon text not null default 'folder' check(icon in ('folder','travel','heart','food','books','music','work','coffee')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), primary key(owner_id,id)
);
create unique index folders_unique_name on public.folders(owner_id,lower(btrim(name)));
create table public.notes (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null default replace(gen_random_uuid()::text,'-',''),
  title text not null default 'Untitled note', body text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), primary key(owner_id,id)
);
create table public.folder_links (
  owner_id uuid not null, folder_id text not null, link_id text not null, primary key(owner_id,folder_id,link_id),
  foreign key(owner_id,folder_id) references public.folders(owner_id,id) on delete cascade,
  foreign key(owner_id,link_id) references public.links(owner_id,id) on delete cascade
);
create table public.folder_notes (
  owner_id uuid not null, folder_id text not null, note_id text not null, primary key(owner_id,folder_id,note_id),
  foreign key(owner_id,folder_id) references public.folders(owner_id,id) on delete cascade,
  foreign key(owner_id,note_id) references public.notes(owner_id,id) on delete cascade
);
create table public.link_previews (
  owner_id uuid not null, link_id text not null,
  title text, description text, image_data text check(length(image_data) <= 350000 and image_data ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$'),
  fetched_at timestamptz not null default now(), primary key(owner_id,link_id),
  foreign key(owner_id,link_id) references public.links(owner_id,id) on delete cascade
);
create function public.touch_library_record() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
revoke all on function public.touch_library_record() from public;
do $$ declare name text; begin
  foreach name in array array['profiles','permissions','links','folders','notes'] loop
    execute format('create trigger update_timestamp before update on public.%I for each row execute function public.touch_library_record()',name);
  end loop;
end $$;
-- One policy template for every new table; composite FKs prevent cross-owner associations.
do $$ declare name text; begin
  foreach name in array array['profiles','permissions','categories','links','tags','link_tags','folders','notes','folder_links','folder_notes','link_previews'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon', name);
    execute format('grant select,insert,update,delete on public.%I to authenticated', name);
    execute format('create policy own_records on public.%I for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)', name);
  end loop;
end $$;
commit;
