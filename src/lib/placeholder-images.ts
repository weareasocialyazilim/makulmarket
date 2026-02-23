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
  if (idOrUrl.startsWith('http')) return idOrUrl;
  return imageMap.get(idOrUrl) || 'https://picsum.photos/seed/placeholder/200/200';
};
