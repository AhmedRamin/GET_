-- Supabase/PostgreSQL schema for GET – Get Everything Tech

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  role text default 'customer',
  password text,
  created_at timestamp with time zone default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(12,2) not null,
  category text,
  type text check (type in ('Premium', 'Budget')) default 'Budget',
  stock integer not null default 0,
  image_url text,
  popularity integer default 0,
  created_at timestamp with time zone default now()
);
create index if not exists products_popularity_idx on products (popularity desc);
create index if not exists products_created_idx on products (created_at desc);
create index if not exists products_price_idx on products (price);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  rating integer check (rating between 1 and 5),
  text text,
  image_url text,
  created_at timestamp with time zone default now()
);
create index if not exists reviews_product_idx on reviews (product_id);

create table if not exists orders (
  id text primary key,
  status text check (status in ('Pending','Processing','Shipped','Delivered','Cancelled')) default 'Pending',
  total numeric(12,2) not null default 0,
  payment_method text check (payment_method in ('COD','Online')) default 'COD',
  notes text,
  customer_name text,
  customer_email text,
  customer_phone text,
  customer_address text,
  coupon_code text,
  discount_applied numeric(12,2) default 0,
  created_at timestamp with time zone default now()
);
create index if not exists orders_created_idx on orders (created_at desc);
create index if not exists orders_status_idx on orders (status);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text references orders(id) on delete cascade,
  product_id uuid references products(id),
  quantity integer not null default 1,
  price_each numeric(12,2),
  created_at timestamp with time zone default now()
);
create index if not exists order_items_order_idx on order_items (order_id);

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text check (type in ('percent','fixed')) not null,
  value numeric(12,2) not null,
  min_order numeric(12,2) default 0,
  expiry timestamp with time zone,
  usage_count integer default 0,
  revenue_impact numeric(12,2) default 0,
  created_at timestamp with time zone default now()
);
create index if not exists coupons_code_idx on coupons (code);

create table if not exists settings (
  id uuid primary key default gen_random_uuid(),
  shop_name text default 'GET – Get Everything Tech',
  contact_email text default 'support@get-tech.example',
  created_at timestamp with time zone default now()
);

create or replace function decrement_stock(p_id uuid, p_qty integer)
returns void
language plpgsql
as $$
begin
  update products
    set stock = greatest(stock - p_qty, 0)
  where id = p_id;
end;
$$;
