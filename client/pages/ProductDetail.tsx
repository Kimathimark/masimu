import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { ShoppingCart, MessageCircle, Star, ArrowLeft, ChevronLeft, ChevronRight, Check, Truck, Shield, Package, ChevronDown, ChevronUp, Heart, GitCompare, CheckCircle, AlertCircle, X, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";
import { allProducts as defaultProducts } from "@/lib/products";
import type { ProductVariantGroup } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import Navbar from "@/components/Navbar";
import LazyImage from "@/components/LazyImage";
import PreOrderReserveModal from "@/components/PreOrderReserveModal";
import CompareBar from "@/components/CompareBar";

const TABS = ["Specs", "Features", "FAQs"] as const;

const GRADE_INFO = {
  A: { label: "Grade A — Like New", color: "text-green-400", bg: "bg-green-500/10 border-green-500/20", icon: CheckCircle },
  B: { label: "Grade B — Good",     color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20", icon: Shield },
  C: { label: "Grade C — Fair",     color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20", icon: AlertCircle },
};

function VariantSelect({ group, value, onChange }: {
  group: ProductVariantGroup;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const selected = group.options.find(o => o.value === value);
  const filtered = q ? group.options.filter(o => o.label.toLowerCase().includes(q.toLowerCase())) : group.options;

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="w-full h-10 bg-muted border border-border rounded-xl px-3 text-sm font-semibold flex items-center justify-between hover:border-primary/50 transition-colors">
        <span className={selected ? "text-foreground" : "text-muted-foreground"}>
          {selected ? selected.label : `Select ${group.name}`}
          {selected?.priceOffset ? <span className="ml-1.5 text-[11px] text-green-400 font-normal">+KES {selected.priceOffset.toLocaleString()}</span> : null}
        </span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => { setOpen(false); setQ(""); }} />
          <div className="absolute z-20 top-full mt-1 w-full bg-card border border-border rounded-xl shadow-xl overflow-hidden">
            <div className="p-2 border-b border-border">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input autoFocus value={q} onChange={e => setQ(e.target.value)}
                  placeholder={`Search ${group.name.toLowerCase()}...`}
                  className="w-full h-8 bg-muted rounded-lg pl-8 pr-3 text-xs outline-none focus:ring-1 focus:ring-primary/40" />
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {filtered.map(opt => {
                const unavailable = opt.inStock === false;
                return (
                  <button key={opt.value} disabled={unavailable}
                    onClick={() => { onChange(opt.value); setOpen(false); setQ(""); }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors border-b border-border/40 last:border-0
                      ${opt.value === value ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground"}
                      ${unavailable ? "opacity-40 cursor-not-allowed" : ""}`}>
                    {group.type === "color" && (
                      <span className="w-4 h-4 rounded-full border border-border shrink-0" style={{ backgroundColor: opt.hex || "#888" }} />
                    )}
                    <span className="flex-1 font-medium">{opt.label}</span>
                    {opt.priceOffset ? <span className="text-[11px] text-green-400 shrink-0">+KES {opt.priceOffset.toLocaleString()}</span> : null}
                    {unavailable && <span className="text-[10px] text-muted-foreground shrink-0">Out of stock</span>}
                    {opt.value === value && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
              {filtered.length === 0 && <p className="text-xs text-muted-foreground text-center py-3">No results</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CompareSearch({ allProducts, currentId, isComparing, toggleCompare, toast }: {
  allProducts: any[]; currentId: string;
  isComparing: (id: string) => boolean;
  toggleCompare: (p: any) => boolean;
  toast: (opts: any) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = query.trim().length > 0
    ? allProducts.filter(p => p.id !== currentId &&
        [p.name, p.brand, p.category].join(" ").toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  const compared = allProducts.filter(p => p.id !== currentId && isComparing(p.id));

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
        <GitCompare className="w-3.5 h-3.5" /> Compare With
      </p>
      {/* Selected compare items */}
      {compared.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {compared.map(p => (
            <div key={p.id} className="flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-lg px-2.5 py-1.5">
              <img src={p.image} alt="" className="w-5 h-5 rounded object-cover" />
              <span className="text-xs font-semibold text-primary truncate max-w-[120px]">{p.name}</span>
              <button onClick={() => toggleCompare(p)} className="text-primary/60 hover:text-red-400 transition-colors">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search product to compare..."
          className="w-full h-10 bg-muted border border-border rounded-xl pl-9 pr-3 text-sm outline-none focus:border-primary/60 transition-all placeholder:text-muted-foreground/50"
        />
        {query && <button onClick={() => { setQuery(""); setOpen(false); }} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-3.5 h-3.5 text-muted-foreground" /></button>}
      </div>
      {/* Dropdown results */}
      {open && results.length > 0 && (
        <div className="border border-border rounded-xl overflow-hidden bg-card shadow-xl">
          {results.map(p => (
            <button key={p.id} onClick={() => {
              const ok = toggleCompare(p);
              if (!ok) toast({ title: "Max 2 products to compare", variant: "destructive" });
              setQuery(""); setOpen(false);
            }}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted transition-colors text-left border-b border-border/50 last:border-0">
              <img src={p.image} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-border" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate">{p.name}</p>
                <p className="text-[10px] text-muted-foreground">{p.brand} · {p.category}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs font-black text-primary">KES {p.price.toLocaleString()}</p>
                {isComparing(p.id) && <span className="text-[9px] text-green-400 font-bold">✓ Added</span>}
              </div>
            </button>
          ))}
        </div>
      )}
      {open && query.trim().length > 1 && results.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-2">No products found</p>
      )}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const { compareList, toggleCompare, clearCompare, isComparing } = useCompare();

  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const product = allProducts.find((p) => p.id === id);

  const related = product
    ? product.relatedProductIds?.length
      ? product.relatedProductIds.map((rid) => allProducts.find((p) => p.id === rid)).filter(Boolean).slice(0, 4) as typeof allProducts
      : allProducts.filter((p) => p.id !== id && p.category === product.category).slice(0, 4)
    : [];

  const images = product ? (product.images?.length ? product.images : [product.image]) : [];
  const currency = product?.currency || "KES";
  const discount = product?.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const [imgIndex, setImgIndex] = useState(0);
  const [tab, setTab] = useState<typeof TABS[number]>("Specs");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [added, setAdded] = useState(false);
  const [showReserve, setShowReserve] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);

  const toggleAccessory = (id: string) =>
    setSelectedAccessories(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  // Reset state when navigating to a different product
  useEffect(() => {
    setImgIndex(0);
    setSelectedVariants({});
    setSelectedAccessories([]);
    setTab("Specs");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  // Auto-slide images every 3.5s
  useEffect(() => {
    if (!product || images.length <= 1) return;
    const t = setInterval(() => setImgIndex(i => (i + 1) % images.length), 3500);
    return () => clearInterval(t);
  }, [product?.id, images.length]);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-muted-foreground mb-4">Product not found.</p>
          <Button onClick={() => navigate("/products")}>Back to Products</Button>
        </div>
      </div>
    );
  }

  const waLink = `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! I'm interested in *${product.name}* — ${currency} ${product.price.toLocaleString()}. Is it available?`)}`;

  const addToCart = () => {
    addItem({ id: product.id, name: product.name, price: product.price, originalPrice: product.originalPrice, image: product.image, category: product.category, isPreorder: product.preorder });
    notifyAdmin({ type: product.preorder ? "preorder" : "cart", productName: product.name, productImage: product.image, price: product.price });
    toast({ title: product.preorder ? "Pre-order reserved!" : "Added to cart ✓", description: product.name });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWishlist = () => {
    const was = isWishlisted(product.id);
    toggleWishlist({ id: product.id, name: product.name, price: product.price, originalPrice: product.originalPrice, image: product.image, category: product.category });
    toast({ title: was ? "Removed from wishlist" : "Saved to wishlist ♥", description: product.name });
  };

  const handleCompare = () => {
    const ok = toggleCompare(product);
    if (!ok) { toast({ title: "Max 2 products", variant: "destructive" }); return; }
    setCompareOpen(true);
  };

  // Price adjusted by selected storage variant + selected accessories
  const storageGroup = product.variants?.find(v => v.type === "storage");
  const selectedStorage = storageGroup?.options.find(o => o.value === selectedVariants["Storage"]);
  const accessoryTotal = selectedAccessories.reduce((sum, id) => {
    const acc = allProducts.find(p => p.id === id);
    return sum + (acc?.price ?? 0);
  }, 0);
  const displayPrice = product.price + (selectedStorage?.priceOffset ?? 0) + accessoryTotal;

  // Accessories
  const accessories = product.accessoryIds?.length
    ? product.accessoryIds.map(aid => allProducts.find(p => p.id === aid)).filter(Boolean) as typeof allProducts
    : allProducts.filter(p => p.category === "Accessories").slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-6 max-w-5xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 hover:text-foreground transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <span>/</span>
          <Link to="/products" className="hover:text-foreground transition-colors">Products</Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {/* ── LEFT: Image Gallery ── */}
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-muted aspect-square group">
              <AnimatePresence mode="wait">
                <motion.div key={imgIndex} className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <LazyImage src={images[imgIndex]} alt={product.name} priority className="w-full h-full" />
                </motion.div>
              </AnimatePresence>

              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {discount && <span className="bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-lg">-{discount}%</span>}
                {product.badge === "HOT" && <span className="bg-orange-500 text-white text-xs font-black px-2.5 py-1 rounded-lg">🔥 HOT</span>}
                {product.badge === "NEW" && <span className="bg-blue-500 text-white text-xs font-black px-2.5 py-1 rounded-lg">NEW</span>}
                {product.preorder && <span className="bg-purple-600 text-white text-xs font-black px-2.5 py-1 rounded-lg">PRE-ORDER</span>}
                {product.condition === "ex-used" && (
                  <span className="bg-amber-500 text-white text-xs font-black px-2.5 py-1 rounded-lg">
                    ♻ {product.conditionGrade ? `Grade ${product.conditionGrade}` : "Ex-Used"}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIndex((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setImgIndex((i) => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, i) => (
                      <button key={i} onClick={() => setImgIndex(i)}
                        className={`rounded-full transition-all ${i === imgIndex ? "w-5 h-2 bg-white" : "w-2 h-2 bg-white/50"}`} />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails — sliding dots only, no static row */}
            {images.length > 1 && (
              <div className="flex justify-center gap-1.5 pt-1">
                {images.map((_, i) => (
                  <button key={i} onClick={() => setImgIndex(i)}
                    className={`rounded-full transition-all ${i === imgIndex ? "w-5 h-2 bg-primary" : "w-2 h-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"}`} />
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT: Info ── */}
          <div className="space-y-4">
            {/* Title */}
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs font-bold text-primary uppercase tracking-widest">{product.brand}</span>
                <span className="text-muted-foreground text-xs">·</span>
                <span className="text-xs text-muted-foreground">{product.category}</span>
                {product.sku && <span className="text-xs text-muted-foreground ml-auto">SKU: {product.sku}</span>}
              </div>
              <h1 className="text-2xl font-black leading-tight">{product.name}</h1>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                ))}
              </div>
              <span className="text-sm font-bold">{product.rating}</span>
              <span className="text-xs text-muted-foreground">({product.reviews.toLocaleString()} reviews)</span>
            </div>

            {/* Price */}
            <div className="bg-muted/40 rounded-2xl p-4 border border-border/50">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl sm:text-3xl font-black">{currency} {displayPrice.toLocaleString()}</span>
                {product.originalPrice && <span className="text-base sm:text-lg text-muted-foreground line-through">{currency} {product.originalPrice.toLocaleString()}</span>}
              </div>
              {product.originalPrice && (
                <p className="text-sm text-green-400 font-semibold mt-0.5">
                  Save {currency} {(product.originalPrice - displayPrice).toLocaleString()} ({discount}% OFF)
                </p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${product.inStock ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-orange-500/20 text-orange-400 border border-orange-500/30"}`}>
                  {product.inStock ? "✓ In Stock" : "⏳ Pre-Order"}
                </span>
              </div>
            </div>

            {/* Description — single line, clean */}
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{product.description}</p>

            {/* Variants — Color / Storage as searchable dropdowns */}
            {product.variants?.map((group) => (
              <div key={group.name} className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{group.name}</p>
                <VariantSelect
                  group={group}
                  value={selectedVariants[group.name] || ""}
                  onChange={v => setSelectedVariants(p => ({ ...p, [group.name]: v }))}
                />
              </div>
            ))}

            {/* Accessories — point-form checklist */}
            {content.featureAccessories !== false && accessories.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Add Accessories</p>
                  {selectedAccessories.length > 0 && (
                    <span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {selectedAccessories.length} added · +{currency} {accessoryTotal.toLocaleString()}
                    </span>
                  )}
                </div>
                <ul className="space-y-1.5">
                  {accessories.map((acc) => {
                    const checked = selectedAccessories.includes(acc.id);
                    return (
                      <li key={acc.id}>
                        <label className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-all ${checked ? "border-primary/40 bg-primary/5" : "border-border hover:border-primary/25 hover:bg-muted/40"}`}>
                          <input type="checkbox" checked={checked} onChange={() => toggleAccessory(acc.id)} className="sr-only" />
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${checked ? "border-primary bg-primary" : "border-muted-foreground/40"}`}>
                            {checked && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
                          </div>
                          <span className="flex-1 text-sm font-medium">{acc.name}</span>
                          <span className={`text-xs font-bold shrink-0 ${checked ? "text-primary" : "text-muted-foreground"}`}>+{currency} {acc.price.toLocaleString()}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {product.condition === "ex-used" && (() => {
              const grade = product.conditionGrade as "A" | "B" | "C" | undefined;
              const info = grade ? GRADE_INFO[grade] : null;
              const Icon = info?.icon ?? Shield;
              return (
                <div className={`flex items-center gap-3 p-3 rounded-xl border ${info?.bg ?? "bg-amber-500/10 border-amber-500/20"}`}>
                  <Icon className={`w-4 h-4 shrink-0 ${info?.color ?? "text-amber-400"}`} />
                  <div className="min-w-0">
                    <p className={`text-xs font-bold ${info?.color ?? "text-amber-400"}`}>{info?.label ?? "Ex-Used Device"}</p>
                    {product.conditionNotes && <p className="text-[11px] text-muted-foreground truncate">"{product.conditionNotes}"</p>}
                  </div>
                </div>
              );
            })()}

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              {product.preorder ? (
                <Button onClick={() => setShowReserve(true)} className="flex-1 h-11 font-bold bg-purple-600 hover:bg-purple-700 text-white">
                  <ShoppingCart className="w-4 h-4 mr-2" /> Reserve Now
                </Button>
              ) : (
                <Button onClick={addToCart}
                  className={`flex-1 h-11 font-bold transition-all ${added ? "bg-green-500 hover:bg-green-500" : "bg-primary text-primary-foreground"}`}>
                  {added ? <><Check className="w-4 h-4 mr-2" />Added!</> : <><ShoppingCart className="w-4 h-4 mr-2" />Add to Cart</>}
                </Button>
              )}
              <button onClick={handleWishlist}
                className={`h-11 w-11 rounded-xl border flex items-center justify-center transition-colors ${isWishlisted(product.id) ? "bg-red-500/20 border-red-500/40 text-red-400" : "bg-muted border-border text-muted-foreground hover:bg-red-500/10 hover:text-red-400"}`}>
                <Heart className={`w-4 h-4 ${isWishlisted(product.id) ? "fill-red-400" : ""}`} />
              </button>
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                className="h-11 px-4 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 flex items-center gap-2 text-sm font-bold text-[#25D366] hover:bg-[#25D366]/20 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>

            {/* Compare — searchable product picker */}
            <CompareSearch allProducts={allProducts} currentId={product.id} isComparing={isComparing} toggleCompare={toggleCompare} toast={toast} />

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: content.trustBadge1Icon || "🚚", label: content.trustBadge1Label || "Express Shipping" },
                { icon: content.trustBadge2Icon || "🛡️", label: content.trustBadge2Label || "2-Year Warranty" },
                { icon: content.trustBadge3Icon || "📦", label: content.trustBadge3Label || "Easy Returns" },
              ].map(({ icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 bg-muted/30 rounded-xl py-2.5 border border-border/40">
                  <span className="text-lg">{icon}</span>
                  <span className="text-[10px] font-semibold text-center leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="mt-10">
          <div className="flex gap-1 border-b border-border mb-5">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-5 py-2.5 text-sm font-semibold transition-all border-b-2 -mb-px ${tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                {t}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>

              {tab === "Specs" && (
                <div className="rounded-2xl border border-border overflow-hidden">
                  {!(product.specs?.length) && <p className="text-center text-sm text-muted-foreground py-10">No specifications added yet.</p>}
                  {(product.specs ?? []).map((spec, i) => (
                    <div key={i} className={`flex gap-4 px-5 py-3 text-sm ${i % 2 === 0 ? "bg-muted/30" : "bg-background"}`}>
                      <span className="font-semibold text-muted-foreground w-40 shrink-0">{spec.label}</span>
                      <span className="flex-1">{spec.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {tab === "Features" && (
                <div className="space-y-3">
                  {product.description && (
                    <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
                  )}
                  {product.thingsToKnow?.length ? (
                    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
                      <h3 className="font-bold mb-2 text-xs uppercase tracking-wide text-primary">Things To Know</h3>
                      <ul className="space-y-1.5">
                        {product.thingsToKnow.map((t, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="text-primary font-bold shrink-0">→</span> {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {product.features?.length ? (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {product.features.map((f, i) => (
                        <div key={i} className="flex items-start gap-2 bg-muted/30 rounded-xl p-3 border border-border/40">
                          <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm">{f}</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-sm text-muted-foreground">No features listed.</p>}
                </div>
              )}

              {tab === "FAQs" && (
                <div className="space-y-2 max-w-2xl">
                  {!(product.faqs?.length) && <p className="text-center text-sm text-muted-foreground py-10">No FAQs added yet.</p>}
                  {(product.faqs ?? []).map((faq, i) => (
                    <div key={i} className="border border-border rounded-xl overflow-hidden">
                      <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-left hover:bg-muted/30 transition-colors">
                        {faq.q}
                        {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />}
                      </button>
                      {openFaq === i && (
                        <div className="px-5 pb-4 text-sm text-muted-foreground border-t border-border pt-3">{faq.a}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── ACCESSORIES ── */}
        {accessories.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-black mb-4">Recommended Accessories</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {accessories.map((p) => (
                <Link key={p.id} to={`/products/${p.id}`}
                  className="group bg-card border border-border rounded-xl overflow-hidden hover:border-primary/40 transition-colors flex flex-col">
                  <div className="relative h-32 overflow-hidden bg-muted shrink-0">
                    <LazyImage src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    {p.badge && <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-[9px] font-bold px-1.5 py-0.5 rounded">{p.badge}</span>}
                  </div>
                  <div className="p-2.5 flex flex-col gap-1 flex-1">
                    <p className="text-xs font-semibold line-clamp-2 group-hover:text-primary transition-colors leading-snug">{p.name}</p>
                    <p className="text-xs font-black mt-auto">{p.currency || "KES"} {p.price.toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── RELATED ── */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-black mb-4">You Might Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {related.map((p) => (
                <Link key={p.id} to={`/products/${p.id}`}
                  className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-colors">
                  <div className="relative h-36 overflow-hidden bg-muted">
                    <LazyImage src={p.image} alt={p.name} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
                    {p.badge && <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-[9px] font-bold px-1.5 py-0.5 rounded">{p.badge}</span>}
                    {p.condition === "ex-used" && <span className="absolute top-2 right-2 bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">♻</span>}
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold line-clamp-2 group-hover:text-primary transition-colors">{p.name}</p>
                    <p className="text-sm font-black mt-1">{p.currency || "KES"} {p.price.toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Compare slide-in panel */}
      <AnimatePresence>
        {compareOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCompareOpen(false)} />
            <motion.div
              className="fixed right-0 top-0 bottom-0 z-50 w-72 bg-card border-l border-border shadow-2xl flex flex-col"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
            >
              <div className="flex items-center justify-between px-4 py-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-primary" />
                  <span className="font-bold text-sm">Compare</span>
                </div>
                <button onClick={() => setCompareOpen(false)} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center hover:bg-muted/80">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <p className="text-xs text-muted-foreground">Select up to 2 products to compare side-by-side.</p>

                {/* Slots */}
                {[0, 1].map(slot => {
                  const p = compareList[slot];
                  return (
                    <div key={slot} className={`rounded-xl border p-3 ${p ? "border-primary/30 bg-primary/5" : "border-dashed border-border bg-muted/20"}`}>
                      {p ? (
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="w-12 h-12 rounded-lg object-cover border border-border" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold line-clamp-2 leading-tight">{p.name}</p>
                            <p className="text-xs text-primary font-bold mt-0.5">{p.currency || "KES"} {p.price.toLocaleString()}</p>
                            {p.condition === "ex-used" && <span className="text-[9px] text-amber-400 font-bold">♻ Ex-Used</span>}
                          </div>
                          <button onClick={() => toggleCompare(p)} className="shrink-0 text-muted-foreground hover:text-red-400 transition-colors">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <div className="w-12 h-12 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                            <span className="text-lg">+</span>
                          </div>
                          <p className="text-xs">Browse products and tap <GitCompare className="w-3 h-3 inline" /> to add</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="p-4 border-t border-border space-y-2">
                {compareList.length === 2 ? (
                  <CompareBar autoOpen />
                ) : (
                  <p className="text-xs text-center text-muted-foreground animate-pulse">
                    {compareList.length === 0 ? "Add 2 products to compare" : "Add 1 more product to compare"}
                  </p>
                )}
                {compareList.length > 0 && (
                  <button onClick={() => { clearCompare(); setCompareOpen(false); }}
                    className="w-full text-xs text-muted-foreground hover:text-foreground py-1 transition-colors">
                    Clear all
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReserve && product.preorder && (
          <PreOrderReserveModal product={product} onClose={() => setShowReserve(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
