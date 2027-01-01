-- Decorai Supabase schema + RLS + storage policies
-- Run this in Supabase SQL Editor

create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  display_name text,
  role text default 'user' check (role in ('user', 'admin')),
  plan_id text default 'basic' check (plan_id in ('basic', 'advance', 'premium')),
  tokens_remaining bigint default 1 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table profiles
  add column if not exists plan_id text default 'basic' check (plan_id in ('basic', 'advance', 'premium')),
  add column if not exists tokens_remaining bigint default 1;

update profiles
set
  plan_id = coalesce(plan_id, 'basic'),
  tokens_remaining = coalesce(tokens_remaining, 1)
where plan_id is null or tokens_remaining is null;

alter table profiles
  alter column plan_id set default 'basic',
  alter column plan_id set not null,
  alter column tokens_remaining set default 1,
  alter column tokens_remaining set not null;

create table if not exists products (
  id uuid default gen_random_uuid() primary key,
  name_vi text not null,
  room_types text[] not null default '{}',
  themes text[] not null default '{}',
  price_vnd bigint not null,
  affiliate_link text not null,
  description text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Migrate existing products table if it has old schema (room_type, theme as strings)
do $$
begin
  if exists (select 1 from information_schema.columns where table_name='products' and column_name='room_type') then
    alter table products
      add column room_types text[] default '{}',
      add column themes text[] default '{}';
    
    update products set room_types = array[room_type] where room_type is not null;
    update products set themes = array[theme] where theme is not null;
    
    alter table products
      drop column room_type,
      drop column theme;
  end if;
end $$;

-- Rename ai_description to description (one-time migration)
do $$
begin
  if exists (select 1 from information_schema.columns where table_name='products' and column_name='ai_description') then
    alter table products rename column ai_description to description;
  end if;
end $$;

-- Drop color_palette from products table (one-time migration)
do $$
begin
  if exists (select 1 from information_schema.columns where table_name='products' and column_name='color_palette') then
    alter table products drop column color_palette;
  end if;
end $$;

create or replace function get_random_products_by_context(
  p_room_type text,
  p_theme text,
  p_limit int default 4
)
returns setof products
language sql
volatile
as $$
  select *
  from products
  where is_active = true
    and room_types @> array[p_room_type]
    and themes @> array[p_theme]
  order by random()
  limit least(greatest(coalesce(p_limit, 4), 1), 20);
$$;

create table if not exists designs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  original_image_url text not null,
  generated_image_url text not null,
  room_type text not null,
  theme text not null,
  color_palette text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists design_products (
  design_id uuid references designs(id) on delete cascade not null,
  product_id uuid references products(id) on delete cascade not null,
  primary key (design_id, product_id)
);

alter table profiles enable row level security;
alter table products enable row level security;
alter table designs enable row level security;
alter table design_products enable row level security;

drop policy if exists "profiles_select_own" on profiles;
drop policy if exists "profiles_insert_own" on profiles;
drop policy if exists "profiles_update_own" on profiles;
drop policy if exists "products_read_active" on products;
drop policy if exists "products_admin_insert" on products;
drop policy if exists "products_admin_update" on products;
drop policy if exists "products_admin_delete" on products;
drop policy if exists "designs_select_own" on designs;
drop policy if exists "designs_insert_own" on designs;
drop policy if exists "designs_update_own" on designs;
drop policy if exists "designs_delete_own" on designs;
drop policy if exists "design_products_select_own" on design_products;
drop policy if exists "design_products_insert_own" on design_products;
drop policy if exists "design_products_delete_own" on design_products;
drop policy if exists "original_images_read_own" on storage.objects;
drop policy if exists "original_images_write_own" on storage.objects;
drop policy if exists "original_images_delete_own" on storage.objects;
drop policy if exists "generated_images_read_own" on storage.objects;
drop policy if exists "generated_images_write_own" on storage.objects;
drop policy if exists "generated_images_delete_own" on storage.objects;

-- profiles: user chỉ đọc/sửa profile của chính họ
create policy "profiles_select_own"
on profiles for select
using (auth.uid() = id);

create policy "profiles_insert_own"
on profiles for insert
with check (auth.uid() = id);

create policy "profiles_update_own"
on profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- RLS cannot limit which columns a user updates, so without this trigger a
-- user could make themselves an admin through "profiles_update_own".
-- The SQL editor and the service role have no auth.uid() and are not limited.
create or replace function protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null
    or exists (select 1 from profiles where id = auth.uid() and role = 'admin') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.role := 'user';
  elsif new.role is distinct from old.role then
    raise exception 'Only an admin can change a role';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_role on profiles;
create trigger protect_profile_role
before insert or update on profiles
for each row execute function protect_profile_role();

-- products: ai cũng đọc product active, chỉ admin được ghi
create policy "products_read_active"
on products for select
using (is_active = true);

create policy "products_admin_insert"
on products for insert
with check (
  exists (
    select 1 from profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

create policy "products_admin_update"
on products for update
using (
  exists (
    select 1 from profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
)
with check (
  exists (
    select 1 from profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

create policy "products_admin_delete"
on products for delete
using (
  exists (
    select 1 from profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

-- designs: user chỉ thao tác design của chính họ
create policy "designs_select_own"
on designs for select
using (auth.uid() = user_id);

create policy "designs_insert_own"
on designs for insert
with check (auth.uid() = user_id);

create policy "designs_update_own"
on designs for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "designs_delete_own"
on designs for delete
using (auth.uid() = user_id);

-- design_products: chỉ thao tác nếu design thuộc user
create policy "design_products_select_own"
on design_products for select
using (
  exists (
    select 1 from designs d
    where d.id = design_products.design_id and d.user_id = auth.uid()
  )
);

create policy "design_products_insert_own"
on design_products for insert
with check (
  exists (
    select 1 from designs d
    where d.id = design_products.design_id and d.user_id = auth.uid()
  )
);

create policy "design_products_delete_own"
on design_products for delete
using (
  exists (
    select 1 from designs d
    where d.id = design_products.design_id and d.user_id = auth.uid()
  )
);

-- Buckets for images
insert into storage.buckets (id, name, public)
values ('original-images', 'original-images', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('generated-images', 'generated-images', false)
on conflict (id) do nothing;

-- Storage policies: user chỉ đọc/ghi file trong folder uid của chính họ
create policy "original_images_read_own"
on storage.objects for select
using (bucket_id = 'original-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "original_images_write_own"
on storage.objects for insert
with check (bucket_id = 'original-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "original_images_delete_own"
on storage.objects for delete
using (bucket_id = 'original-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "generated_images_read_own"
on storage.objects for select
using (bucket_id = 'generated-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "generated_images_write_own"
on storage.objects for insert
with check (bucket_id = 'generated-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "generated_images_delete_own"
on storage.objects for delete
using (bucket_id = 'generated-images' and (storage.foldername(name))[1] = auth.uid()::text);
