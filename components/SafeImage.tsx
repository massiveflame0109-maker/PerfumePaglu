'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { PRODUCT_IMAGES } from '@/lib/images';
import type { ImageKey } from '@/lib/types';

interface SafeImageProps {
  imageKey: ImageKey;
  customUrl?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function SafeImage({
  imageKey,
  customUrl,
  alt,
  className = 'w-full h-full object-cover',
  priority = false,
  sizes = '(max-width: 768px) 50vw, 33vw',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-surface-container via-surface-container-low to-outline-variant flex flex-col items-center justify-center p-4 text-center">
        <Sparkles className="w-6 h-6 text-accent-deep mb-2" strokeWidth={1.5} />
        <span className="font-headline text-title-md text-on-surface">{alt}</span>
      </div>
    );
  }

  if (customUrl && customUrl.trim().length > 0) {
    return (
      <Image
        src={customUrl}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  if (imageKey === 'image_unavailable') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-surface-container via-surface-container-low to-outline-variant flex flex-col items-center justify-center p-4 text-center">
        <Sparkles className="w-6 h-6 text-accent-deep mb-2" strokeWidth={1.5} />
        <span className="font-headline text-title-md text-on-surface">{alt}</span>
      </div>
    );
  }

  const staticAsset = PRODUCT_IMAGES[imageKey];

  return (
    <Image
      src={staticAsset}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
