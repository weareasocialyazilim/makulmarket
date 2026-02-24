import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PLACEHOLDER_IMAGES: ImagePlaceholder[] = data.placeholderImages;

const imageMap = new Map(PLACEHOLDER_IMAGES.map(img => [img.id, img.imageUrl]));

const GENERIC_IMAGE_PATTERNS = [
  'marketfiyati',
  'placeholder',
  'no-image',
  'noimage',
  'default',
  'logo',
];

export const getImageUrl = (idOrUrl: string): string => {
  const safeInput = (idOrUrl || '').trim();
  if (safeInput.startsWith('http')) return safeInput;
  return imageMap.get(safeInput) || 'https://placehold.co/600x400/e5e7eb/6b7280?text=Makul+Market';
};

export const getProductImageUrl = (idOrUrl: string): string => {
  const resolved = getImageUrl(idOrUrl);
  const lower = resolved.toLowerCase();

  if (GENERIC_IMAGE_PATTERNS.some((pattern) => lower.includes(pattern))) {
    return getImageUrl('p1');
  }

  return resolved;
};
