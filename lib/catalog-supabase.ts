'use client';

import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { INITIAL_PRODUCTS } from '@/lib/catalog';
import type {
  FragranceProduct,
  FragranceFamily,
  ImageKey,
  ProductVariant,
} from '@/lib/types';

interface DatabaseProduct {
  id: string;
  name: string;
  brand: string;
  slug: string;
  description: string;
  category: string;
  fragrance_family: FragranceFamily;
  fragrance_notes: Record<string, unknown>;
  main_image_url: string | null;
  active: boolean;
  product_variants: Array<{
    id: string;
    size: '5ml' | '10ml' | '30ml' | '75ml' | 'full_bottle';
    price: number | string;
    stock_quantity: number;
    sku: string;
    active: boolean;
  }> | null;
}

const SIZE_LABELS: Record<string, string> = {
  '5ml': '5ml Decant',
  '10ml': '10ml Decant',
  '30ml': '30ml Decant',
  '75ml': '75ml Full Bottle',
  full_bottle: '100ml Full Bottle',
};

function getSizeCategory(
  size: '5ml' | '10ml' | '30ml' | '75ml' | 'full_bottle'
): ProductVariant['sizeCategory'] {
  if (size === '75ml') return 'Full Bottle';
  if (size === 'full_bottle') return 'Full Bottle';
  return size;
}

export async function fetchCatalogueFromSupabase(): Promise<FragranceProduct[] | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select('id,name,brand,slug,description,category,fragrance_family,fragrance_notes,main_image_url,active,product_variants(*)')
    .eq('active', true);

  if (error || !data || data.length === 0) return null;

  const mapped = (data as unknown as DatabaseProduct[])
    .map((product) => {
      const fallback = INITIAL_PRODUCTS.find((item) => item.slug === product.slug);
      const metadata = product.fragrance_notes ?? {};
      const variants = (product.product_variants ?? [])
        .filter((variant) => variant.active)
        .map((variant): ProductVariant => ({
          id: variant.id,
          label: SIZE_LABELS[variant.size] ?? variant.size,
          sizeCategory: getSizeCategory(variant.size),
          sku: variant.sku,
          price: Number(variant.price),
          stock: variant.stock_quantity,
        }))
        .sort((a, b) => a.price - b.price);

      if (variants.length === 0) return null;

      const imageKey =
        typeof metadata.imageKey === 'string'
          ? (metadata.imageKey as ImageKey)
          : fallback?.imageKey ?? 'perfume_oud_amber';
      const customImageUrl =
        product.main_image_url || fallback?.customImageUrl;

      return {
        ...fallback,
        id: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        category: product.category,
        description: product.description || fallback?.description || '',
        family: product.fragrance_family,
        origin:
          typeof metadata.origin === 'string'
            ? metadata.origin
            : fallback?.origin ?? '',
        concentration:
          typeof metadata.concentration === 'string'
            ? metadata.concentration
            : product.category || fallback?.concentration || '',
        accordSummary:
          typeof metadata.accordSummary === 'string'
            ? metadata.accordSummary
            : fallback?.accordSummary ?? '',
        editorialStory:
          typeof metadata.editorialStory === 'string'
            ? metadata.editorialStory
            : fallback?.editorialStory ?? product.description,
        topNotes:
          typeof metadata.topNotes === 'string'
            ? metadata.topNotes
            : fallback?.topNotes ?? '',
        heartNotes:
          typeof metadata.heartNotes === 'string'
            ? metadata.heartNotes
            : fallback?.heartNotes ?? '',
        baseNotes:
          typeof metadata.baseNotes === 'string'
            ? metadata.baseNotes
            : fallback?.baseNotes ?? '',
        longevity:
          typeof metadata.longevity === 'string'
            ? metadata.longevity
            : fallback?.longevity ?? '',
        sillage:
          typeof metadata.sillage === 'string'
            ? metadata.sillage
            : fallback?.sillage ?? '',
        season:
          typeof metadata.season === 'string'
            ? metadata.season
            : fallback?.season ?? '',
        imageKey,
        customImageUrl,
        galleryKeys: customImageUrl
          ? [imageKey]
          : fallback?.galleryKeys ?? [imageKey],
        variants,
        reviews: fallback?.reviews ?? [],
        popularityScore: fallback?.popularityScore ?? 50,
        isBestseller:
          typeof metadata.isBestseller === 'boolean'
            ? metadata.isBestseller
            : fallback?.isBestseller,
        isNewArrival:
          typeof metadata.isNewArrival === 'boolean'
            ? metadata.isNewArrival
            : fallback?.isNewArrival,
      } as FragranceProduct;
    })
    .filter((product): product is FragranceProduct => product !== null);

  return mapped.length > 0 ? mapped : null;
}
