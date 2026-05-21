import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitCompare, X, Star, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCompare } from "@/context/CompareContext";
import { useAdmin } from "@/context/AdminContext";
import { allProducts as defaultProducts } from "@/lib/products";
import type { Product } from "@/lib/products";

function CompareModal({ products, onClose }: { products: Product[]; onClose: () => void }) {
  const [a, b] = products;
  const allLabels = Array.from(new Set([...(a.specs ?? []).map(s => s.label), ...(b.specs ?? []).map(s => s.label)]));
  const getSpec = (p: Product, label: string) => p.specs?.find(s => s.label === label)?.value ?? "—";

  return (
    <div className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between z-10">
          <h2 className="font-black text-lg flex items-center gap-2"><GitCompare className="w-5 h-5 text-primary" /> Compare Products</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center hover:bg-muted/80"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-3 gap-4 p-5 border-b border-border">
          <div />
          {[a, b].map(p => (
            <div key={p.id} className="text-center space-y-2">
              <img src={p.image} alt={p.name} className="w-24 h-24 object-cover rounded-xl mx-auto border border-border" />
              <p className="font-bold text-sm leading-tight">{p.name}</p>
              <p className="text-primary font-black text-base">KES {p.price.toLocaleString()}</p>
              {p.originalPrice && <p className="text-xs text-muted-foreground line-through">KES {p.originalPrice.toLocaleString()}</p>}
              <div className="flex items-center justify-center gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(p.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />)}
                <span className="text-xs ml-1">{p.rating}</span>
              </div>
            </div>
          ))}
        </div>

        {[
          { label: "Brand", va: a.brand, vb: b.brand },
          { label: "Category", va: a.category, vb: b.category },
          { label: "Condition", va: a.condition === "ex-used" ? `Ex-Used${a.conditionGrade ? ` (Grade ${a.conditionGrade})` : ""}` : "New", vb: b.condition === "ex-used" ? `Ex-Used${b.conditionGrade ? ` (Grade ${b.conditionGrade})` : ""}` : "New" },
          { label: "In Stock", va: a.inStock ? "✓ Yes" : "Pre-Order", vb: b.inStock ? "✓ Yes" : "Pre-Order" },
        ].map(({ label, va, vb }) => (
          <div key={label} className="grid grid-cols-3 gap-4 px-5 py-3 border-b border-border/50 even:bg-muted/20">
            <span className="text-xs font-semibold text-muted-foreground">{label}</span>
            <span className="text-xs text-center">{va}</span>
            <span className="text-xs text-center">{vb}</span>
          </div>
        ))}

        {allLabels.map((label, i) => {
          const va = getSpec(a, label), vb = getSpec(b, label);
          const diff = va !== vb;
          return (
            <div key={label} className={`grid grid-cols-3 gap-4 px-5 py-3 border-b border-border/50 ${i % 2 === 0 ? "bg-muted/20" : ""} ${diff ? "ring-1 ring-inset ring-primary/10" : ""}`}>
              <span className="text-xs font-semibold text-muted-foreground">{label}</span>
              <span className={`text-xs text-center ${diff ? "text-primary font-semibold" : ""}`}>{va}</span>
              <span className={`text-xs text-center ${diff ? "text-primary font-semibold" : ""}`}>{vb}</span>
            </div>
          );
        })}

        <div className="p-5 grid grid-cols-3 gap-4">
          <div />
          {[a, b].map(p => (
            <Link key={p.id} to={`/products/${p.id}`} onClick={onClose}
              className="block text-center py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity">
              View Details
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// Searchable product picker dropdown
function ProductPicker({ onSelect, excludeIds }: { onSelect: (p: Product) => void; excludeIds: string[] }) {
  const { content } = useAdmin();
  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const results = allProducts
    .filter(p => !excludeIds.includes(p.id))
    .filter(p => !q.trim() || [p.name, p.brand, p.category].join(" ").toLowerCase().includes(q.toLowerCase()))
    .slice(0, 8);

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 bg-muted/80 border border-dashed border-primary/40 rounded-xl px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/10 hover:border-primary/70 transition-all">
        <span>+ Add device</span>
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => { setOpen(false); setQ(""); }} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-full mb-2 left-0 w-72 bg-card border border-border rounded-2xl shadow-2xl shadow-primary/10 overflow-hidden z-20"
            >
              <div className="p-2 border-b border-border">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input autoFocus value={q} onChange={e => setQ(e.target.value)}
                    placeholder="Search devices..."
                    className="w-full h-8 bg-muted rounded-lg pl-8 pr-3 text-xs outline-none focus:ring-1 focus:ring-primary/40" />
                </div>
              </div>
              <div className="max-h-56 overflow-y-auto">
                {results.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No devices found</p>}
                {results.map(p => (
                  <button key={p.id} onClick={() => { onSelect(p); setOpen(false); setQ(""); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-muted transition-colors text-left border-b border-border/40 last:border-0">
                    <img src={p.image} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-border" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">{p.brand} · {p.category}</p>
                    </div>
                    <p className="text-xs font-black text-primary shrink-0">KES {p.price.toLocaleString()}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CompareBar({ autoOpen = false }: { autoOpen?: boolean }) {
  const { compareList, toggleCompare, clearCompare } = useCompare();
  const [showModal, setShowModal] = useState(autoOpen);

  return (
    <>
      {autoOpen ? (
        <Button size="sm" className="w-full h-9 text-xs font-bold glow-button" onClick={() => setShowModal(true)}>
          <GitCompare className="w-3.5 h-3.5 mr-1.5" /> Compare Now
        </Button>
      ) : (
        <AnimatePresence>
          {compareList.length > 0 && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", damping: 22, stiffness: 280 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)]"
            >
              <div className="bg-card/95 backdrop-blur-md border border-primary/30 rounded-2xl shadow-2xl shadow-primary/15 px-3 py-2.5 flex items-center gap-2 compare-glow overflow-hidden">

                {/* Animated label */}
                <motion.div
                  className="flex items-center gap-1.5 shrink-0"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                    <GitCompare className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs font-black text-primary hidden sm:block">Compare</span>
                </motion.div>

                {/* Selected products */}
                <div className="flex items-center gap-2">
                  {compareList.map((p, i) => (
                    <motion.div key={p.id}
                      initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20, delay: i * 0.05 }}
                      className="flex items-center gap-1.5 bg-muted rounded-xl px-2 py-1.5 border border-border">
                      <img src={p.image} alt={p.name} className="w-7 h-7 rounded-lg object-cover shrink-0" />
                      <p className="text-[11px] font-semibold max-w-[70px] truncate hidden sm:block leading-tight">{p.name}</p>
                      <button onClick={() => toggleCompare(p)} className="ml-0.5 text-muted-foreground hover:text-red-400 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}

                  {/* Slot 2 — picker if only 1 selected */}
                  {compareList.length === 1 && (
                    <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
                      <ProductPicker
                        excludeIds={compareList.map(p => p.id)}
                        onSelect={p => toggleCompare(p)}
                      />
                    </motion.div>
                  )}
                </div>

                {/* Compare Now button — only when 2 selected */}
                <AnimatePresence>
                  {compareList.length === 2 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}>
                      <Button size="sm" className="h-8 text-xs font-bold glow-button shrink-0 whitespace-nowrap" onClick={() => setShowModal(true)}>
                        <GitCompare className="w-3.5 h-3.5 mr-1" /> Compare Now
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button onClick={clearCompare} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      <AnimatePresence>
        {showModal && compareList.length === 2 && (
          <CompareModal products={compareList} onClose={() => setShowModal(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
