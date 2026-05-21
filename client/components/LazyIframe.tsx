import { useEffect, useRef, useState } from "react";

interface LazyIframeProps {
  src: string;
  title?: string;
  allow?: string;
  className?: string;
}

/**
 * Deferred iframe — only injects the iframe into the DOM once it enters the viewport.
 * Saves the browser from loading YouTube/TikTok scripts on initial page load.
 */
export default function LazyIframe({ src, title = "", allow, className = "" }: LazyIframeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { rootMargin: "200px" } // start loading 200px before it enters view
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative w-full h-full bg-muted ${className}`}>
      {visible ? (
        <iframe
          src={src}
          title={title}
          allow={allow}
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        // Placeholder shown before iframe loads
        <div className="absolute inset-0 flex items-center justify-center bg-muted shimmer">
          <div className="w-14 h-14 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
            <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
