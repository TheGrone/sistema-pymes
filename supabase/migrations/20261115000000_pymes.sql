-- Run this migration in Supabase SQL Editor.
-- Passwords are handled only by Supabase Auth; never store them in these tables.
create extension if not exists pgcrypto;

create table if not exists public.pymes (
  id uuid primary key default gen_random_uuid(),
  business_name text not null check (char_length(business_name) between 2 and 120),
  rubro text not null default '',
  city text not null default '',
  accent_color text not null default '#4f46e5',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  logo_url text not null default '',
  address text not null default '',
  branch_manager_name text not null default '',
  branch_manager_role text not null default '',
  branch_manager_phone text not null default '',
  branch_manager_email text not null default '',
  branch_hours text not null default '',
  map_query text not null default ''
);

create table if not exists public.pyme_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pyme_id uuid not null references public.pymes(id) on delete cascade,
  role text not null default 'PYME_ADMIN' check (role in ('PYME_ADMIN')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  pyme_id uuid not null references public.pymes(id) on delete cascade,
  name text not null,
  color text not null default '#4f46e5',
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  pyme_id uuid not null references public.pymes(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  sku text not null,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  min_stock integer not null default 0 check (min_stock >= 0),
  image_url text not null default '',
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (pyme_id, sku),
  constraint product_category_same_tenant foreign key (category_id, pyme_id)
    references public.categories(id, pyme_id) deferrable initially deferred
);

-- Composite FK needs a matching unique key.
create unique index if not exists categories_id_pyme_unique on public.categories(id, pyme_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  pyme_id uuid not null references public.pymes(id) on delete cascade,
  name text not null,
  type text not null check (type in ('TRANSFERENCIA','TARJETA','EFECTIVO','LINK_PAGO')),
  instructions text not null default '',
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  pyme_id uuid not null references public.pymes(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  author text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

create or replace function public.current_user_pyme_id()
returns uuid language sql stable security definer set search_path = ''
as $$ select pyme_id from public.pyme_members where user_id = (select auth.uid()) limit 1 $$;
revoke all on function public.current_user_pyme_id() from public;
grant execute on function public.current_user_pyme_id() to anon, authenticated;

create or replace function public.handle_new_pyme_admin()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare new_pyme_id uuid;
begin
  if coalesce(new.raw_user_meta_data->>'account_type', '') <> 'pyme_admin' then
    return new;
  end if;
  insert into public.pymes (business_name, rubro, city, accent_color, branch_manager_email)
  values (
    coalesce(nullif(trim(new.raw_user_meta_data->>'business_name'), ''), 'Nueva PyME'),
    coalesce(new.raw_user_meta_data->>'rubro', ''),
    coalesce(new.raw_user_meta_data->>'city', ''),
    coalesce(new.raw_user_meta_data->>'accent_color', '#4f46e5'),
    coalesce(new.email, '')
  ) returning id into new_pyme_id;
  insert into public.pyme_members (user_id, pyme_id) values (new.id, new_pyme_id);
  insert into public.categories (pyme_id, name, color) values (new_pyme_id, 'General', '#4f46e5');
  insert into public.payments (pyme_id, name, type, instructions)
  values (new_pyme_id, 'Transferencia Bancaria', 'TRANSFERENCIA', 'Coordinar los datos de pago directamente con la empresa.');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_pyme on auth.users;
create trigger on_auth_user_created_pyme after insert on auth.users
for each row execute procedure public.handle_new_pyme_admin();

alter table public.pymes enable row level security;
alter table public.pyme_members enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;

grant select on public.pymes to anon, authenticated;
grant insert, update, delete on public.pymes to authenticated;
grant select on public.pyme_members to authenticated;
grant select, insert, update, delete on public.categories, public.products, public.payments to authenticated;
grant select, insert on public.reviews to anon, authenticated;

create policy "Public can view active pyme storefronts" on public.pymes for select to anon, authenticated using (active or id = (select public.current_user_pyme_id()));
create policy "Members can update own pyme" on public.pymes for update to authenticated using (id = (select public.current_user_pyme_id())) with check (id = (select public.current_user_pyme_id()));
create policy "Users can read own membership" on public.pyme_members for select to authenticated using (user_id = (select auth.uid()));

create policy "Public can read categories for active storefronts" on public.categories for select to anon, authenticated using (exists (select 1 from public.pymes p where p.id = pyme_id and p.active));
create policy "Tenant members manage categories" on public.categories for all to authenticated using (pyme_id = (select public.current_user_pyme_id())) with check (pyme_id = (select public.current_user_pyme_id()));

create policy "Public can read active products" on public.products for select to anon, authenticated using (active and exists (select 1 from public.pymes p where p.id = pyme_id and p.active));
create policy "Tenant members manage products" on public.products for all to authenticated using (pyme_id = (select public.current_user_pyme_id())) with check (pyme_id = (select public.current_user_pyme_id()));

create policy "Public can read enabled payment methods" on public.payments for select to anon, authenticated using (enabled and exists (select 1 from public.pymes p where p.id = pyme_id and p.active));
create policy "Tenant members manage payments" on public.payments for all to authenticated using (pyme_id = (select public.current_user_pyme_id())) with check (pyme_id = (select public.current_user_pyme_id()));

create policy "Public can read reviews for active stores" on public.reviews for select to anon, authenticated using (exists (select 1 from public.pymes p where p.id = pyme_id and p.active));
create policy "Anyone can submit a review for active products" on public.reviews for insert to anon, authenticated with check (exists (select 1 from public.products pr join public.pymes p on p.id = pr.pyme_id where pr.id = product_id and pr.pyme_id = pyme_id and pr.active and p.active));

create or replace function public.checkout_stock(p_pyme_id uuid, p_items jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
declare item jsonb; product_row record; qty integer;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Carrito vacío';
  end if;
  for item in select value from jsonb_array_elements(p_items) loop
    qty := (item->>'quantity')::integer;
    if qty < 1 or qty > 100 then raise exception 'Cantidad no válida'; end if;
    select id, stock into product_row from public.products
      where id = (item->>'productId')::uuid and pyme_id = p_pyme_id and active for update;
    if not found or product_row.stock < qty then raise exception 'Producto sin stock suficiente'; end if;
    update public.products set stock = stock - qty where id = product_row.id;
  end loop;
end;
$$;
grant execute on function public.checkout_stock(uuid, jsonb) to anon, authenticated;
