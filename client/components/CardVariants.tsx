import { useState } from "react";
import type { ProductVariantGroup } from "@/lib/products";

/**
 * Compact inline variant selector for product cards.
 * Only shows storage/other pill chips — no color dots on cards.
 * Accessories are not shown on cards.
 */
export function CardVariants({
  variants,
  onOffsetChange,
}: {
  variants: ProductVariantGroup[];
  onOffsetChange?: (offset: number) => void;
}) {
  const [selected, setSelected] = useState<Record<string, string>>({});

  if (!variants?.length) return null;

  // Only show storage/other — no color dots, no accessories on cards
  const visible = variants.filter(g => g.type === "storage" || g.type === "other");
  if (!visible.length) return null;

  const pick = (groupName: string, value: string, priceOffset = 0) => {
    const next = { ...selected };
    if (next[groupName] === value) {
      delete next[groupName];
      onOffsetChange?.(0);
    } else {
      next[groupName] = value;
      onOffsetChange?.(priceOffset);
    }
    setSelected(next);
  };

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {visible.map(group =>
        group.options.map(opt => (
          <button key={opt.value}
            disabled={opt.inStock === false}
            onClick={e => { e.preventDefault(); pick(group.name, opt.value, opt.priceOffset); }}
            className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition-all ${selected[group.name] === opt.value ? "border-primary bg-primary/15 text-primary" : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"} ${opt.inStock === false ? "opacity-30 cursor-not-allowed line-through" : ""}`}>
            {opt.label}
          </button>
        ))
      )}
    </div>
  );
}
