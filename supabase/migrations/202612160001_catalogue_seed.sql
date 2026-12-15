alter table public.product_variants
  drop constraint if exists product_variants_size_check;

alter table public.product_variants
  add constraint product_variants_size_check
  check (size in ('5ml', '10ml', '30ml', '75ml', 'full_bottle'));

insert into public.products (
  name, brand, slug, description, category, fragrance_notes, main_image_url, active
)
values
  ('Interlude Black Iris', 'Amouage', 'interlude-black-iris', 'A velvety smoked-incense and amber interpretation from Muscat.', 'Eau de Parfum', '{"isBestseller":true,"imageKey":"perfume_oud_amber"}'::jsonb, null, true),
  ('Khamrah Qahwa', 'Lattafa Pride', 'khamrah-qahwa', 'Roasted Arabic coffee, spice, praline, and warm vanilla.', 'Eau de Parfum', '{"isBestseller":true,"imageKey":"perfume_rose_saffron"}'::jsonb, null, true),
  ('La Yuqawam Homme', 'Maison Rasasi', 'la-yuqawam-homme', 'Supple suede leather with saffron, raspberry, and frankincense.', 'Eau de Parfum', '{"isBestseller":true,"imageKey":"perfume_incense_wood"}'::jsonb, null, true),
  ('Shaghaf Oud Tonka', 'Swiss Arabian', 'shaghaf-oud-tonka', 'Floral amber, oud, saffron, and creamy tonka bean.', 'Eau de Parfum', '{"isBestseller":true,"imageKey":"perfume_jasmine_musk"}'::jsonb, null, true),
  ('Reflection Man', 'Amouage', 'reflection-man', 'A polished aromatic floral fragrance with incense and woods.', 'Eau de Parfum', '{"imageKey":"perfume_oud_amber"}'::jsonb, null, true),
  ('Turathi Brown', 'Afnan', 'turathi-brown', 'Warm saffron, amber woods, patchouli, and vanilla.', 'Eau de Parfum', '{"isNewArrival":true,"imageKey":"perfume_rose_saffron"}'::jsonb, null, true),
  ('Bade''e Al Oud', 'Lattafa', 'badee-al-oud', 'Sweet oud, plum, vanilla, and incense in a dark amber composition.', 'Eau de Parfum', '{"isNewArrival":true,"imageKey":"perfume_incense_wood"}'::jsonb, null, true),
  ('Taif Rose & Saffron', 'Swiss Arabian', 'taif-saffron-elixir', 'Taif rose, saffron, amber, and white musk.', 'Eau de Parfum', '{"isNewArrival":true,"imageKey":"perfume_jasmine_musk"}'::jsonb, null, true)
on conflict (slug) do update
set name = excluded.name,
    brand = excluded.brand,
    description = excluded.description,
    category = excluded.category,
    fragrance_notes = excluded.fragrance_notes,
    active = true,
    updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 18.00::numeric, 18, 'AMG-IBI-05'),
    ('10ml'::text, 34.00::numeric, 12, 'AMG-IBI-10'),
    ('30ml'::text, 92.00::numeric, 6, 'AMG-IBI-30'),
    ('full_bottle'::text, 265.00::numeric, 4, 'AMG-IBI-100')
) as v(size, price, stock_quantity, sku)
where p.slug = 'interlude-black-iris'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 12.00::numeric, 9, 'RAS-LYH-05'),
    ('10ml'::text, 22.00::numeric, 7, 'RAS-LYH-10'),
    ('30ml'::text, 38.00::numeric, 5, 'RAS-LYH-30'),
    ('75ml'::text, 89.00::numeric, 3, 'RAS-LYH-75')
) as v(size, price, stock_quantity, sku)
where p.slug = 'la-yuqawam-homme'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 11.00::numeric, 14, 'SWS-SOT-05'),
    ('10ml'::text, 20.00::numeric, 11, 'SWS-SOT-10'),
    ('30ml'::text, 31.00::numeric, 8, 'SWS-SOT-30'),
    ('75ml'::text, 78.00::numeric, 5, 'SWS-SOT-75')
) as v(size, price, stock_quantity, sku)
where p.slug = 'shaghaf-oud-tonka'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 14.00::numeric, 16, 'AMG-RM-05'),
    ('10ml'::text, 26.00::numeric, 10, 'AMG-RM-10'),
    ('30ml'::text, 74.00::numeric, 7, 'AMG-RM-30'),
    ('full_bottle'::text, 220.00::numeric, 4, 'AMG-RM-100')
) as v(size, price, stock_quantity, sku)
where p.slug = 'reflection-man'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 8.00::numeric, 22, 'AFN-TB-05'),
    ('10ml'::text, 15.00::numeric, 17, 'AFN-TB-10'),
    ('30ml'::text, 24.00::numeric, 12, 'AFN-TB-30'),
    ('full_bottle'::text, 42.00::numeric, 9, 'AFN-TB-100')
) as v(size, price, stock_quantity, sku)
where p.slug = 'turathi-brown'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 10.00::numeric, 20, 'LAT-BAO-05'),
    ('10ml'::text, 18.00::numeric, 15, 'LAT-BAO-10'),
    ('30ml'::text, 29.00::numeric, 10, 'LAT-BAO-30'),
    ('full_bottle'::text, 48.00::numeric, 8, 'LAT-BAO-100')
) as v(size, price, stock_quantity, sku)
where p.slug = 'badee-al-oud'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 13.00::numeric, 18, 'SWS-TRS-05'),
    ('10ml'::text, 24.00::numeric, 14, 'SWS-TRS-10'),
    ('30ml'::text, 42.00::numeric, 9, 'SWS-TRS-30'),
    ('full_bottle'::text, 118.00::numeric, 7, 'SWS-TRS-100')
) as v(size, price, stock_quantity, sku)
where p.slug = 'taif-saffron-elixir'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();

insert into public.product_variants (product_id, size, price, stock_quantity, sku, active)
select p.id, v.size, v.price, v.stock_quantity, v.sku, true
from public.products p
cross join lateral (
  values
    ('5ml'::text, 9.00::numeric, 26, 'LAT-KQ-05'),
    ('10ml'::text, 16.00::numeric, 18, 'LAT-KQ-10'),
    ('30ml'::text, 28.00::numeric, 10, 'LAT-KQ-30'),
    ('full_bottle'::text, 46.00::numeric, 14, 'LAT-KQ-100')
) as v(size, price, stock_quantity, sku)
where p.slug = 'khamrah-qahwa'
on conflict (product_id, size) do update
set price = excluded.price, stock_quantity = excluded.stock_quantity, sku = excluded.sku, active = true, updated_at = now();
