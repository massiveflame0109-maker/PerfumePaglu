import type { StaticImageData } from 'next/image';
import heroEditorial from '@/src/assets/images/hero_editorial_1797329434202.jpg';
import perfumeOudAmber from '@/src/assets/images/perfume_oud_amber_1797329433697.jpg';
import perfumeRoseSaffron from '@/src/assets/images/perfume_rose_saffron_1797329434167.jpg';
import perfumeIncenseWood from '@/src/assets/images/perfume_incense_wood_1797329434326.jpg';
import perfumeJasmineMusk from '@/src/assets/images/perfume_jasmine_musk_1797329434690.jpg';
import decantDiscoverySet from '@/src/assets/images/decant_discovery_set_1797329436607.jpg';
import type { ImageKey } from './types';

type StaticImageKey = Exclude<ImageKey, 'image_unavailable'>;

export const PRODUCT_IMAGES: Record<StaticImageKey, StaticImageData> = {
  hero_editorial: heroEditorial,
  perfume_oud_amber: perfumeOudAmber,
  perfume_rose_saffron: perfumeRoseSaffron,
  perfume_incense_wood: perfumeIncenseWood,
  perfume_jasmine_musk: perfumeJasmineMusk,
  decant_discovery_set: decantDiscoverySet,
};

export const IMAGE_PRESET_LABELS: Array<{ key: ImageKey; label: string }> = [
  { key: 'perfume_oud_amber', label: 'Smoked Indigo & Amber Flacon' },
  { key: 'perfume_rose_saffron', label: 'Faceted Cognac Crystal Flacon' },
  { key: 'perfume_incense_wood', label: 'Matte Obsidian & Copper Flacon' },
  { key: 'perfume_jasmine_musk', label: 'Frosted Ivory & Gold Flacon' },
  { key: 'decant_discovery_set', label: 'Glass Decant Atomizer Trio' },
  { key: 'hero_editorial', label: 'Travertine Studio Ensemble' },
  { key: 'image_unavailable', label: 'Product photo pending verification' },
];
