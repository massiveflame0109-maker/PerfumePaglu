'use client';

import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import type { FragranceProduct } from '@/lib/types';

function getVariantSize(variant: FragranceProduct['variants'][number]) {
  if (variant.sizeCategory !== 'Full Bottle') {
    return variant.sizeCategory;
  }
  return /^75ml\b/i.test(variant.label) ? '75ml' : 'full_bottle';
}

export async function saveProductToSupabase(
  product: FragranceProduct
): Promise<FragranceProduct> {
  if (!isSupabaseConfigured()) return product;

  const supabase = createClient();
  const { data: savedProduct, error: productError } = await supabase
    .from('products')
    .upsert(
      {
        name: product.name,
        brand: product.brand,
        slug: product.slug,
        description: product.description,
        category: product.concentration,
        fragrance_family: product.family,
        fragrance_notes: {
          origin: product.origin,
          concentration: product.concentration,
          accordSummary: product.accordSummary,
          editorialStory: product.editorialStory,
          topNotes: product.topNotes,
          heartNotes: product.heartNotes,
          baseNotes: product.baseNotes,
          longevity: product.longevity,
          sillage: product.sillage,
          season: product.season,
          imageKey: product.imageKey,
          isBestseller: product.isBestseller,
          isNewArrival: product.isNewArrival,
          popularityScore: product.popularityScore,
        },
        main_image_url: product.customImageUrl || null,
        active: true,
      },
      { onConflict: 'slug' }
    )
    .select('id')
    .single();

  if (productError) throw productError;

  const variants = product.variants.map((variant) => ({
    product_id: savedProduct.id,
    size: getVariantSize(variant),
    price: variant.price,
    stock_quantity: variant.stock,
    sku: variant.sku,
    active: true,
  }));
  const { data: savedVariants, error: variantsError } = await supabase
    .from('product_variants')
    .upsert(variants, { onConflict: 'product_id,size' })
    .select('id,sku');

  if (variantsError) throw variantsError;

  const variantIds = new Map(
    savedVariants.map((variant) => [variant.sku, variant.id])
  );
  const savedProductVariants = product.variants.map((variant) => {
    const id = variantIds.get(variant.sku);
    if (!id) {
      throw new Error(`Supabase did not return the saved variant ${variant.sku}.`);
    }
    return { ...variant, id };
  });

  return {
    ...product,
    id: savedProduct.id,
    variants: savedProductVariants,
  };
}
