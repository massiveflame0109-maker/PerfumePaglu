alter table public.products
  add column fragrance_family text not null default 'Amber Spicy'
  check (fragrance_family in (
    'Oud & Woody',
    'Amber Spicy',
    'Floral Oriental',
    'Gourmand'
  ));

update public.products
set fragrance_family = case slug
  when 'interlude-black-iris' then 'Oud & Woody'
  when 'khamrah-qahwa' then 'Gourmand'
  when 'la-yuqawam-homme' then 'Oud & Woody'
  when 'shaghaf-oud-tonka' then 'Floral Oriental'
  when 'reflection-man' then 'Floral Oriental'
  when 'turathi-brown' then 'Amber Spicy'
  when 'badee-al-oud' then 'Oud & Woody'
  when 'taif-saffron-elixir' then 'Floral Oriental'
  else fragrance_family
end;
