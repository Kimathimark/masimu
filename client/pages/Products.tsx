import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Search, MessageCircle, Star, ChevronLeft, ChevronRight, X, GitCompare, SlidersHorizontal, Heart, ArrowUp } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import { allProducts as defaultProducts, categories, categoryTree, PRODUCTS_PER_PAGE } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";
import type { Product } from "@/lib/products";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } } };

function CompareModal({ products, onClose }: { products: Product[]; onClose: () => void }) {
  const [a, b] = products;
  const allLabels = Array.from(new Set([...(a.specs ?? []).map(s => s.label), ...(b.specs ?? []).map(s => s.label)]));
  const getSpec = (p: Product, label: string) => p.specs?.find(s => s.label === label)?.value ?? "—";
  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between">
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
          { label: "In Stock", va: a.inStock ? "✓ Yes" : "Pre-Order", vb: b.inStock ? "✓ Yes" : "Pre-Order" },
        ].map(({ label, va, vb }) => (
          <div key={label} className="grid grid-cols-3 gap-4 px-5 py-3 border-b border-border/50 even:bg-muted/20">
            <span className="text-xs font-semibold text-muted-foreground">{label}</span>
            <span className="text-xs text-center">{va}</span>
            <span className="text-xs text-center">{vb}</span>
          </div>
        ))}
        {allLabels.map((label, i) => (
          <div key={label} className={`grid grid-cols-3 gap-4 px-5 py-3 border-b border-border/50 ${i % 2 === 0 ? "bg-muted/20" : ""}`}>
            <span className="text-xs font-semibold text-muted-foreground">{label}</span>
            <span className="text-xs text-center">{getSpec(a, label)}</span>
            <span className="text-xs text-center">{getSpec(b, label)}</span>
          </div>
        ))}
        <div className="p-5 grid grid-cols-3 gap-4">
          <div />
          {[a, b].map(p => (
            <Link key={p.id} to={`/products/${p.id}`} onClick={onClose}
              className="block text-center py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity">
              View Details
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const [searchParams] = useSearchParams();
  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSubcategory, setActiveSubcategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Sync URL search param on mount
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setSearch(q);
  }, [searchParams]);

  // Back to top visibility
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleCompare = (p: Product) => {
    setCompareList(prev => {
      if (prev.find(x => x.id === p.id)) return prev.filter(x => x.id !== p.id);
      if (prev.length >= 2) { toast({ title: "Max 2 products to compare", variant: "destructive" }); return prev; }
      return [...prev, p];
    });
  };

  const subcategories = activeCategory !== "All" && categoryTree[activeCategory] ? categoryTree[activeCategory] : [];

  const addToCart = (p: typeof allProducts[0]) => {
    addItem({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category, isPreorder: p.preorder });
    notifyAdmin({ type: p.preorder ? "preorder" : "cart", productName: p.name, productImage: p.image, price: p.price });
    toast({ title: p.preorder ? "Pre-order reserved!" : "Added to cart ✓", description: p.name });
  };

  const waLink = (p: typeof allProducts[0]) =>
    `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! Interested in *${p.name}* — KES ${p.price.toLocaleString()}. Available?`)}`;

  const handleWishlist = (p: typeof allProducts[0]) => {
    const wasWishlisted = isWishlisted(p.id);
    toggleWishlist({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category });
    toast({ title: wasWishlisted ? "Removed from wishlist" : "Saved to wishlist ♥", description: p.name });
  };

  const handleWaClick = (p: typeof allProducts[0]) => {
    toast({ title: "Opening WhatsApp...", description: `Enquiring about ${p.name}` });
  };

  const filtered = useMemo(() => {
    let list = [...allProducts];
    if (activeCategory !== "All") list = list.filter((p) => p.category === activeCategory);
    if (activeSubcategory && activeSubcategory !== "All" && !activeSubcategory.startsWith("All "))
      list = list.filter((p) => p.subcategory === activeSubcategory || p.brand === activeSubcategory);
    if (search.trim()) list = list.filter((p) =>
      [p.name, p.brand, p.category, p.description, p.subcategory ?? ""].join(" ").toLowerCase().includes(search.toLowerCase())
    );
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (sortBy === "discount") list.sort((a, b) => {
      const da = a.originalPrice ? a.originalPrice - a.price : 0;
      const db = b.originalPrice ? b.originalPrice - b.price : 0;
      return db - da;
    });
    return list;
  }, [allProducts, activeCategory, activeSubcategory, search, sortBy]);

  const totalPages = Math.ceil(filtered.length / PRODUCTS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * PRODUCTS_PER_PAGE, page * PRODUCTS_PER_PAGE);
  const changePage = (n: number) => { setPage(n); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-black tracking-tight">All Products</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} products</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search products, brands, categories..." value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); setActiveCategory("All"); setActiveSubcategory("All"); }}
              className="pl-9 bg-muted border-0" />
            {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-muted-foreground" /></button>}
          </div>
          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
            <SelectTrigger className="w-44 bg-muted border-0"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-asc">Price: Low → High</SelectItem>
              <SelectItem value="price-desc">Price: High → Low</SelectItem>
              <SelectItem value="rating">Top Rated</SelectItem>
              <SelectItem value="discount">Biggest Discount</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 flex-wrap mb-3">
          {categories.map((cat) => (
            <button key={cat} onClick={() => { setActiveCategory(cat); setActiveSubcategory("All"); setPage(1); }}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${activeCategory === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {cat}
            </button>
          ))}
        </div>

        {subcategories.length > 0 && (
          <motion.div className="flex gap-2 flex-wrap mb-5" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            {subcategories.map((sub) => (
              <button key={sub} onClick={() => { setActiveSubcategory(sub); setPage(1); }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${activeSubcategory === sub ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:text-foreground hover:border-primary/40"}`}>
                {sub}
              </button>
            ))}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {paginated.length > 0 ? (
            <motion.div key={`${activeCategory}-${sortBy}-${page}-${search}`}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
              variants={stagger} initial="hidden" animate="show" exit={{ opacity: 0 }}>
              {paginated.map((p) => (
                <motion.div key={p.id} variants={fadeUp} className="group bg-card border border-border rounded-xl overflow-hidden card-hover">
                  <Link to={`/products/${p.id}`} className="block relative h-40 overflow-hidden bg-muted">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {p.preorder && <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">PRE-ORDER</span>}
                      {p.badge === "NEW" && <span className="bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">NEW</span>}
                      {p.originalPrice && p.badge === "SALE" && (
                        <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                          -{Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}%
                        </span>
                      )}
                    </div>
                    {!p.inStock && (
                      <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="bg-background border border-border text-[10px] font-semibold px-2 py-0.5 rounded-full">Pre-Order</span>
                      </div>
                    )}
                  </Link>
                  <div className="p-2.5 space-y-1.5">
                    <p className="text-[10px] text-primary font-semibold uppercase tracking-widest">{p.category}</p>
                    <Link to={`/products/${p.id}`}>
                      <h3 className="font-semibold text-xs leading-snug line-clamp-2 hover:text-primary transition-colors">{p.name}</h3>
                    </Link>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => <Star key={i} className={`w-2.5 h-2.5 ${i < Math.floor(p.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
                      <span className="text-[9px] text-muted-foreground ml-0.5">({p.reviews.toLocaleString()})</span>
                    </div>
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-black">KES {p.price.toLocaleString()}</span>
                        {p.originalPrice && <span className="text-[10px] text-muted-foreground line-through">KES {p.originalPrice.toLocaleString()}</span>}
                      </div>
                      {p.originalPrice && <p className="text-[10px] text-green-400 font-medium">Save KES {(p.originalPrice - p.price).toLocaleString()}</p>}
                    </div>
                    <div className="flex gap-1.5 pt-0.5">
                      <Button onClick={() => addToCart(p)}
                        className={`flex-1 h-7 text-[11px] font-semibold glow-button ${p.preorder ? "bg-purple-600 hover:bg-purple-700 text-white" : "bg-primary text-primary-foreground"}`}>
                        <ShoppingCart className="w-3 h-3 mr-1" />{p.preorder ? "Pre-Order" : "Add"}
                      </Button>
                      <Link to={`/products/${p.id}`}
                        className="h-7 px-2.5 rounded-md bg-muted border border-border flex items-center justify-center text-[11px] font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                        View
                      </Link>
                      <button onClick={() => toggleCompare(p)} title="Compare"
                        className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors ${compareList.find(x => x.id === p.id) ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border hover:bg-primary/10 hover:border-primary/40"}`}>
                        <GitCompare className="w-3 h-3" />
                      </button>
                      <button onClick={() => handleWishlist(p)}
                        className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors ${isWishlisted(p.id) ? "bg-red-500/20 border-red-500/40 text-red-400" : "bg-muted border-border hover:bg-red-500/10 hover:border-red-500/30"}`}>
                        <Heart className={`w-3 h-3 ${isWishlisted(p.id) ? "fill-red-400" : ""}`} />
                      </button>
                      <a href={waLink(p)} target="_blank" rel="noopener noreferrer"
                        onClick={() => handleWaClick(p)}
                        className="w-7 h-7 rounded-md bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center hover:bg-[#25D366]/20 transition-colors">
                        <MessageCircle className="w-3 h-3 text-[#25D366]" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <p className="text-muted-foreground mb-4">No products found.</p>
              <Button variant="outline" onClick={() => { setSearch(""); setActiveCategory("All"); }}>Clear filters</Button>
            </motion.div>
          )}
        </AnimatePresence>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <Button variant="outline" size="icon" onClick={() => changePage(page - 1)} disabled={page === 1}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => changePage(n)}
                className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all ${n === page ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                {n}
              </button>
            ))}
            <Button variant="outline" size="icon" onClick={() => changePage(page + 1)} disabled={page === totalPages}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
        <p className="text-center text-xs text-muted-foreground mt-3">
          Showing {Math.min((page - 1) * PRODUCTS_PER_PAGE + 1, filtered.length)}–{Math.min(page * PRODUCTS_PER_PAGE, filtered.length)} of {filtered.length}
        </p>
      </div>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-6 right-6 z-40 w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center glow-button"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-card border border-border rounded-2xl shadow-2xl px-5 py-3 flex items-center gap-4">
            <GitCompare className="w-4 h-4 text-primary shrink-0" />
            <div className="flex items-center gap-2">
              {compareList.map(p => (
                <div key={p.id} className="flex items-center gap-1.5 bg-muted rounded-lg px-2 py-1">
                  <img src={p.image} alt={p.name} className="w-6 h-6 rounded object-cover" />
                  <span className="text-xs font-semibold max-w-[80px] truncate">{p.name}</span>
                  <button onClick={() => toggleCompare(p)}><X className="w-3 h-3 text-muted-foreground hover:text-foreground" /></button>
                </div>
              ))}
              {compareList.length === 1 && <span className="text-xs text-muted-foreground">Pick 1 more</span>}
            </div>
            {compareList.length === 2 && (
              <Button size="sm" className="h-8 text-xs font-bold" onClick={() => setShowCompare(true)}>Compare</Button>
            )}
            <button onClick={() => setCompareList([])} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
          </motion.div>
        )}
      </AnimatePresence>

      {showCompare && compareList.length === 2 && (
        <CompareModal products={compareList} onClose={() => setShowCompare(false)} />
      )}
    </div>
  );
}
