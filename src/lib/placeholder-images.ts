import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PLACEHOLDER_IMAGES: ImagePlaceholder[] = data.placeholderImages;

const imageMap = new Map(PLACEHOLDER_IMAGES.map(img => [img.id, img.imageUrl]));

export const getImageUrl = (idOrUrl: string): string => {
  const safeInput = (idOrUrl || '').trim();
  if (safeInput.startsWith('http')) return safeInput;
  return imageMap.get(safeInput) || 'https://placehold.co/600x400/e5e7eb/6b7280?text=Makul+Market';
};
