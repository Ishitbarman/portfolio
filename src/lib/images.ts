import manifest from "@/data/images.json";

export interface ImageAsset {
  avif: string;
  webp: string;
  width: number;
  height: number;
  blurDataURL: string;
  alt: string;
}

const images = manifest as Record<string, ImageAsset>;

export function getImage(key: string): ImageAsset {
  const img = images[key];
  if (!img) throw new Error(`Unknown image "${key}". Run npm run images.`);
  return img;
}
