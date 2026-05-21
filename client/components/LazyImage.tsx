import { useState } from "react";

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean; // true = load eagerly (above fold)
}

/**
 * Optimised image component:
 * - priority=true → eager load, fetchpriority=high (hero/first cards)
 * - priority=false → lazy load with IntersectionObserver via loading="lazy"
 * - Shimmer skeleton until decoded
 * - Smooth fade-in, no layout shift
 * - Appends Unsplash optimisation params automatically
 */
export default function LazyImage({ src, alt, className = "", priority = false, ...props }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);

  // Optimise Unsplash URLs: add auto=format&q=75 if not already present
  const optimisedSrc = src?.includes("unsplash.com") && !src.includes("auto=format")
    ? `${src}${src.includes("?") ? "&" : "?"}auto=format&q=75`
    : src;

  return (
    <div className={`relative overflow-hidden ${className}`} style={props.style}>
      {!loaded && <div className="absolute inset-0 bg-muted shimmer" />}
      <img
        src={optimisedSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "low"}
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-0"}`}
        {...props}
        style={undefined}
      />
    </div>
  );
}
