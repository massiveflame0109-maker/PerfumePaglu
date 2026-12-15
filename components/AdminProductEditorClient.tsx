'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CloudUpload } from 'lucide-react';
import { AdminSidebar } from './AdminSidebar';
import { SafeImage } from './SafeImage';
import { useStore } from './StoreProvider';
import { IMAGE_PRESET_LABELS } from '@/lib/images';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import type { FragranceProduct, ImageKey, ProductVariant } from '@/lib/types';

interface AdminProductEditorClientProps {
  productId: string;
}

const DEFAULT_VARIANTS: ProductVariant[] = [
  { id: 'new-05', label: '5ml Decant', sizeCategory: '5ml', sku: 'PPG-NEW-05', price: 14, stock: 20 },
  { id: 'new-10', label: '10ml Decant', sizeCategory: '10ml', sku: 'PPG-NEW-10', price: 24, stock: 12 },
  { id: 'new-30', label: '30ml Decant', sizeCategory: '30ml', sku: 'PPG-NEW-30', price: 58, stock: 6 },
  { id: 'new-100', label: '100ml Full Bottle', sizeCategory: 'Full Bottle', sku: 'PPG-NEW-100', price: 120, stock: 8 },
];

export function AdminProductEditorClient({ productId }: AdminProductEditorClientProps) {
  const router = useRouter();
  const { products, upsertProduct, showToast } = useStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isNew = productId === 'new';
  const existing = useMemo(
    () =>
      isNew
        ? undefined
        : products.find((p) => p.id === productId || p.slug === productId),
    [products, productId, isNew]
  );
  const initializedProductKey = useRef<string | null>(null);

  const [name, setName] = useState(existing?.name || '');
  const [brand, setBrand] = useState(existing?.brand || 'Amouage');
  const [origin, setOrigin] = useState(existing?.origin || 'Muscat, Oman');
  const [family, setFamily] = useState<FragranceProduct['family']>(
    existing?.family || 'Oud & Woody'
  );
  const [accordSummary, setAccordSummary] = useState(
    existing?.accordSummary || 'Amber Woody'
  );
  const [description, setDescription] = useState(
    existing?.description ||
      'A smoother, velvety interpretation balancing rare resins, warm amber, and aged agarwood.'
  );
  const [topNotes, setTopNotes] = useState(
    existing?.topNotes || 'Bergamot, Saffron, Cardamom'
  );
  const [heartNotes, setHeartNotes] = useState(
    existing?.heartNotes || 'Orris Butter, Frankincense, Taif Rose'
  );
  const [baseNotes, setBaseNotes] = useState(
    existing?.baseNotes || 'Agarwood (Oud), Leather, Sandalwood'
  );
  const [imageKey, setImageKey] = useState<ImageKey>(
    existing?.customImageUrl ? existing.imageKey : 'image_unavailable'
  );
  const [customImageUrl, setCustomImageUrl] = useState<string>(
    existing?.customImageUrl || ''
  );
  const [variants, setVariants] = useState<ProductVariant[]>(
    existing?.variants ? existing.variants.map((v) => ({ ...v })) : DEFAULT_VARIANTS
  );
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isNew || !existing) return;

    const productKey = `${existing.id}:${existing.slug}`;
    if (initializedProductKey.current === productKey) return;
    initializedProductKey.current = productKey;

    setName(existing.name);
    setBrand(existing.brand);
    setOrigin(existing.origin);
    setFamily(existing.family);
    setAccordSummary(existing.accordSummary);
    setDescription(existing.description);
    setTopNotes(existing.topNotes);
    setHeartNotes(existing.heartNotes);
    setBaseNotes(existing.baseNotes);
    setImageKey(
      existing.customImageUrl ? existing.imageKey : 'image_unavailable'
    );
    setCustomImageUrl(existing.customImageUrl || '');
    setVariants(existing.variants.map((variant) => ({ ...variant })));
  }, [existing, isNew]);

  const handleVariantChange = (
    idx: number,
    field: 'price' | 'stock',
    rawValue: string
  ) => {
    const parsed = Number(rawValue);
    setVariants((prev) =>
      prev.map((v, i) =>
        i === idx
          ? {
              ...v,
              [field]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
            }
          : v
      )
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Choose a JPG, PNG, or WebP image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Please select an image under 5MB');
      return;
    }

    setImageUploadError(null);
    if (!isSupabaseConfigured()) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCustomImageUrl(reader.result);
          showToast('Local image preview updated');
        }
      };
      reader.onerror = () => {
        showToast('Unable to preview this image');
      };
      reader.readAsDataURL(file);
      return;
    }

    setIsUploadingImage(true);
    try {
      const supabase = createClient();
      const safeSlug =
        existing?.slug ||
        name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') ||
        'draft';
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
      const storagePath = `products/${safeSlug}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from('product-images')
        .upload(storagePath, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(storagePath);
      setCustomImageUrl(data.publicUrl);
      showToast('Product image uploaded');
    } catch (error) {
      console.error('Unable to upload the product image.', error);
      const message =
        error instanceof Error ? error.message : 'Unknown Storage error';
      setImageUploadError(message);
      showToast(`Image upload failed: ${message}`);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!isNew && !existing) {
      showToast('Product details are still loading. Please try again.');
      return;
    }
    if (!name.trim()) {
      showToast('Please enter a fragrance name');
      return;
    }
    if (isUploadingImage) {
      showToast('Wait for the image upload to finish');
      return;
    }
    if (imageUploadError) {
      showToast('Choose and upload the image again before saving');
      return;
    }

    const slug =
      existing?.slug ||
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const payload: FragranceProduct = {
      id: existing?.id || slug || `prod-${Date.now()}`,
      slug: existing?.slug || slug || `prod-${Date.now()}`,
      name: name.trim(),
      brand,
      origin,
      concentration: existing?.concentration || 'Eau de Parfum',
      accordSummary,
      family,
      description,
      editorialStory: existing?.editorialStory || description,
      topNotes,
      heartNotes,
      baseNotes,
      longevity: existing?.longevity || 'Not specified',
      sillage: existing?.sillage || 'Not specified',
      season: existing?.season || 'Not specified',
      imageKey,
      customImageUrl: customImageUrl || undefined,
      galleryKeys: existing?.galleryKeys || [imageKey],
      variants,
      reviews: existing?.reviews || [],
      isNewArrival: existing?.isNewArrival ?? isNew,
      isBestseller: existing?.isBestseller ?? false,
      popularityScore: existing?.popularityScore ?? 85,
    };

    setIsSaving(true);
    try {
      await upsertProduct(payload);
      router.push('/admin');
    } catch (error) {
      console.error('Unable to save the product to Supabase.', error);
      const message =
        error instanceof Error ? error.message : 'Unknown database error';
      showToast(`Unable to save product: ${message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface text-on-surface">
      <AdminSidebar activeTab="products" />

      <main className="flex-1 p-4 md:p-8 flex flex-col gap-6 md:gap-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-outline-variant pb-4 md:pb-6 gap-4">
          <div>
            <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
              Catalogue Management
            </p>
            <h1 className="font-headline text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] font-semibold text-on-surface mt-0.5">
              {isNew
                ? 'New Fragrance'
                : existing
                  ? `Edit Fragrance: ${name || existing.name}`
                  : 'Loading Fragrance...'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.push('/admin')}
              className="px-6 py-2.5 border border-outline-variant bg-surface-bright rounded-xs font-body text-[12px] font-semibold uppercase tracking-widest text-on-surface hover:border-primary"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isUploadingImage || (!isNew && !existing)}
              className="px-6 py-2.5 bg-primary text-on-primary rounded-xs font-body text-[12px] font-semibold uppercase tracking-widest hover:bg-dark-section"
            >
              {isSaving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Core Details & Variants */}
          <section className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-surface-bright border border-outline-variant rounded-sm p-6 flex flex-col gap-4">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                General Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Fragrance Name
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Interlude Black Iris"
                    className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Brand / House
                  </span>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  >
                    <option>Amouage</option>
                    <option>Lattafa Pride</option>
                    <option>Lattafa</option>
                    <option>Rasasi</option>
                    <option>Maison Rasasi</option>
                    <option>Swiss Arabian</option>
                    <option>Afnan</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Origin
                  </span>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Fragrance Family
                  </span>
                  <select
                    value={family}
                    onChange={(e) =>
                      setFamily(e.target.value as FragranceProduct['family'])
                    }
                    className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  >
                    <option>Oud &amp; Woody</option>
                    <option>Amber Spicy</option>
                    <option>Floral Oriental</option>
                    <option>Gourmand</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Accord Summary
                  </span>
                  <input
                    type="text"
                    value={accordSummary}
                    onChange={(e) => setAccordSummary(e.target.value)}
                    className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[12px] font-semibold text-on-surface">
                  Editorial Description
                </span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                />
              </label>
            </div>

            {/* Notes Pyramid */}
            <div className="bg-surface-bright border border-outline-variant rounded-sm p-6 flex flex-col gap-4">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                Olfactory Notes Pyramid
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[11px] font-semibold uppercase text-accent-deep">
                    Top Notes
                  </span>
                  <input
                    type="text"
                    value={topNotes}
                    onChange={(e) => setTopNotes(e.target.value)}
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[11px] font-semibold uppercase text-accent-deep">
                    Heart Notes
                  </span>
                  <input
                    type="text"
                    value={heartNotes}
                    onChange={(e) => setHeartNotes(e.target.value)}
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[11px] font-semibold uppercase text-accent-deep">
                    Base Notes
                  </span>
                  <input
                    type="text"
                    value={baseNotes}
                    onChange={(e) => setBaseNotes(e.target.value)}
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[13px]"
                  />
                </label>
              </div>
            </div>

            {/* Variants & Inventory */}
            <div className="bg-surface-bright border border-outline-variant rounded-sm p-6 flex flex-col gap-4 overflow-x-auto">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                Variants &amp; Inventory
              </h2>
              <table className="w-full text-left border-collapse min-w-[460px]">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    <th className="px-3 py-2 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Size
                    </th>
                    <th className="px-3 py-2 font-body text-[11px] font-semibold uppercase text-muted-text">
                      SKU
                    </th>
                    <th className="px-3 py-2 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Price ($)
                    </th>
                    <th className="px-3 py-2 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {variants.map((variant, idx) => (
                    <tr key={variant.id}>
                      <td className="px-3 py-2.5 font-mono text-[13px]">
                        {variant.label}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[13px] text-muted-text">
                        {variant.sku}
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          value={variant.price}
                          onChange={(e) =>
                            handleVariantChange(idx, 'price', e.target.value)
                          }
                          className="w-24 px-2 py-1 border border-outline-variant rounded-xs font-mono text-[13px] tabular-nums"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="0"
                          value={variant.stock}
                          onChange={(e) =>
                            handleVariantChange(idx, 'stock', e.target.value)
                          }
                          className="w-20 px-2 py-1 border border-outline-variant rounded-xs font-mono text-[13px] tabular-nums"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right: Image Upload Interface */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-surface-bright border border-outline-variant rounded-sm p-6 flex flex-col gap-4">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                Product Imagery
              </h2>
              <div className="aspect-[4/5] bg-surface-container border border-outline-variant rounded-xs overflow-hidden relative">
                <SafeImage
                  imageKey={imageKey}
                  customUrl={customImageUrl || undefined}
                  alt={
                    customImageUrl
                      ? name || 'Product preview'
                      : `Verified product photo pending for ${name || 'this product'}`
                  }
                  sizes="320px"
                />
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                  Studio Photography Preset
                </span>
                <select
                  value={imageKey}
                  onChange={(e) => {
                    setImageKey(e.target.value as ImageKey);
                    setCustomImageUrl('');
                    setImageUploadError(null);
                  }}
                  className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[13px] text-on-surface"
                >
                  {IMAGE_PRESET_LABELS.map((preset) => (
                    <option key={preset.key} value={preset.key}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="border border-dashed border-outline rounded-xs p-6 text-center bg-surface-container-low hover:border-primary transition-colors cursor-pointer"
              >
                <CloudUpload className="w-7 h-7 text-muted-text mx-auto" strokeWidth={1.5} />
                <p className="font-body text-[13px] text-on-surface mt-2">
                  Drop studio photography here
                </p>
                <p className="font-body text-[11px] text-muted-text mt-1">
                  JPG, PNG, or WebP up to 5MB
                </p>
              </button>
              {isUploadingImage && (
                <p className="font-body text-[12px] text-muted-text" role="status">
                  Uploading image…
                </p>
              )}
              {imageUploadError && (
                <p className="font-body text-[12px] text-error" role="alert">
                  Upload failed: {imageUploadError}
                </p>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
