import type { CSSProperties } from "react";
import { getImage } from "@/lib/images";

interface Props {
  image: string;
  /** Classes for the <picture> wrapper. Include display/position here (e.g. "block", "absolute"). */
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
  priority?: boolean;
  /** Override alt text (empty string = decorative). */
  alt?: string;
  /** Show the blurred placeholder behind the image (off for transparent cut-outs). */
  placeholder?: boolean;
}

/**
 * <picture> with AVIF + WebP sources, explicit intrinsic size (no layout
 * shift) and an optional blurred placeholder. Never upscales: max-width and
 * max-height are the image's native size.
 */
export function Portrait({
  image,
  className = "block",
  imgClassName = "h-full w-full object-cover",
  style,
  priority = false,
  alt,
  placeholder = true,
}: Props) {
  const img = getImage(image);
  return (
    <picture
      className={className}
      style={{
        maxWidth: img.width,
        maxHeight: img.height,
        aspectRatio: `${img.width} / ${img.height}`,
        ...(placeholder ? { backgroundImage: `url(${img.blurDataURL})`, backgroundSize: "cover" } : null),
        ...style,
      }}
    >
      <source srcSet={img.avif} type="image/avif" />
      <source srcSet={img.webp} type="image/webp" />
      <img
        src={img.webp}
        alt={alt ?? img.alt}
        width={img.width}
        height={img.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={imgClassName}
      />
    </picture>
  );
}
