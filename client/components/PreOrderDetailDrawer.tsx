import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Check, Truck, Shield, Package, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/products";

const TABS = ["Overview", "Specs", "FAQs"] as const;

interface Props {
  product: Product;
  onClose: () => void;
  onReserve: () => void;
}

export default function PreOrderDetailDrawer({ product, onClose, onReserve }: Props) {
  const [tab, setTab] = useState<typeof TABS[number]>("Overview");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const currency = product.currency || "KES";
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <motion.div
        className="bg-card border border-border rounded-t-3xl sm:rounded-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl"
        initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}>

        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="sticky top-0 bg-card/95 backdrop-blur border-b border-border px-5 py-3.5 flex items-center justify-between z-10">
          <div>
            <p className="text-xs text-primary font-semibold uppercase tracking-widest">{product.brand} · {product.category}</p>
            <p className="font-bold text-sm leading-tight line-clamp-1">{product.name}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center hover:bg-muted/80 shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Image + core info */}
          <div className="flex gap-4">
            <img src={product.image} alt={product.name} className="w-28 h-28 rounded-2xl object-cover border border-border shrink-0" />
            <div className="space-y-2 min-w-0">
              {discount && (
                <span className="inline-block bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded-lg">-{discount}%</span>
              )}
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-display text-2xl font-black">{currency} {product.price.toLocaleString()}</span>
                {product.originalPrice && <span className="text-sm text-muted-foreground line-through">{currency} {product.originalPrice.toLocaleString()}</span>}
              </div>
              {product.originalPrice && (
                <p className="text-xs text-green-400 font-semibold">Save {currency} {(product.originalPrice - product.price).toLocaleString()} ({discount}% OFF)</p>
              )}
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
                <span className="text-xs text-muted-foreground ml-1">{product.rating} · {product.reviews.toLocaleString()} reviews</span>
              </div>
              {product.sku && <p className="text-[10px] text-muted-foreground">SKU: {product.sku}</p>}
            </div>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-2">
            {[{ icon: Truck, label: "Express Shipping" }, { icon: Shield, label: "2-Year Warranty" }, { icon: Package, label: "Easy Returns" }].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 bg-muted/40 rounded-xl py-2.5 border border-border/50">
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-semibold text-center leading-tight">{label}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

          {/* Key features */}
          {product.features?.length ? (
            <ul className="space-y-1.5">
              {product.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {/* Tabs */}
          <div>
            <div className="flex gap-1 border-b border-border mb-4">
              {TABS.map((t) => (
                <button key={t} onClick={() => setTab(t)}
                  className={`px-4 py-2 text-xs font-semibold transition-all border-b-2 -mb-px ${tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                  {t}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {tab === "Overview" && (
                  <div className="space-y-3">
                    {product.thingsToKnow?.length ? (
                      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                        <p className="text-xs font-bold text-primary uppercase tracking-wide mb-2">Things To Know</p>
                        <ul className="space-y-1.5">
                          {product.thingsToKnow.map((t, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                              <span className="text-primary font-bold shrink-0">→</span> {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {product.features?.length ? (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {product.features.map((f, i) => (
                          <div key={i} className="flex items-start gap-2 bg-muted/30 rounded-xl p-3 border border-border/50">
                            <Check className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                            <span className="text-xs">{f}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {!product.thingsToKnow?.length && !product.features?.length && (
                      <p className="text-sm text-muted-foreground text-center py-6">No overview details added yet.</p>
                    )}
                  </div>
                )}

                {tab === "Specs" && (
                  <div className="rounded-xl border border-border overflow-hidden">
                    {!(product.specs?.length) && <p className="text-center text-sm text-muted-foreground py-8">No specifications added yet.</p>}
                    {product.specs?.map((spec, i) => (
                      <div key={i} className={`flex gap-4 px-4 py-3 text-xs ${i % 2 === 0 ? "bg-muted/30" : "bg-background"}`}>
                        <span className="font-semibold text-muted-foreground w-36 shrink-0">{spec.label}</span>
                        <span className="flex-1">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "FAQs" && (
                  <div className="space-y-2">
                    {!(product.faqs?.length) && <p className="text-center text-sm text-muted-foreground py-8">No FAQs added yet.</p>}
                    {product.faqs?.map((faq, i) => (
                      <div key={i} className="border border-border rounded-xl overflow-hidden">
                        <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                          className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-left hover:bg-muted/30 transition-colors">
                          {faq.q}
                          {openFaq === i ? <ChevronUp className="w-3.5 h-3.5 shrink-0 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />}
                        </button>
                        {openFaq === i && <div className="px-4 pb-3 text-xs text-muted-foreground border-t border-border pt-2">{faq.a}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* CTA */}
          <div className="flex gap-3 pt-2 sticky bottom-0 bg-card pb-safe" style={{ paddingBottom: "max(0.25rem, env(safe-area-inset-bottom))" }}>
            <Button onClick={() => { onClose(); onReserve(); }} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold h-11">
              Reserve Now
            </Button>
            <Link to={`/products/${product.id}`} onClick={onClose}
              className="h-11 px-4 rounded-md bg-muted border border-border flex items-center gap-1.5 text-xs font-bold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
              <ExternalLink className="w-3.5 h-3.5" /> Full Details
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
