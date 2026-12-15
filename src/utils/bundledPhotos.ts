import embeddedPhotosData from '../assets/embeddedPhotos.json';

// Dynamically bundle any static JPEG assets in src/assets/ via Vite (zero build failure if absent)
const staticAssetModules = import.meta.glob('../assets/sister-*.jpg', {
  eager: true,
  import: 'default'
}) as Record<string, string>;

const staticById: Record<string, string> = {};
for (const [assetPath, resolvedUrl] of Object.entries(staticAssetModules)) {
  const match = assetPath.match(/(sister-\d+)\.jpg$/);
  if (match && typeof resolvedUrl === 'string') {
    staticById[match[1]] = resolvedUrl;
  }
}

const embeddedById = (embeddedPhotosData || {}) as Record<string, string>;

export const BUNDLED_PHOTOS: Record<string, string> = {
  'sister-1': staticById['sister-1'] || embeddedById['sister-1'] || './sister-1.jpg',
  'sister-2': staticById['sister-2'] || embeddedById['sister-2'] || './sister-2.jpg',
  'sister-3': staticById['sister-3'] || embeddedById['sister-3'] || './sister-3.jpg',
  'sister-4': staticById['sister-4'] || embeddedById['sister-4'] || './sister-4.jpg'
};
