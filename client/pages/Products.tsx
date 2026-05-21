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
import { useCompare } from "@/context/CompareContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import { allProducts as defaultProducts, categories, categoryTree, PRODUCTS_PER_PAGE } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";
import LazyImage from "@/components/LazyImage";
import { CardVariants } from "@/components/CardVariants";
import type { Product } from "@/lib/products";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const fadeUp = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" as const } } };

export default function Products() {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const { toggleCompare, isComparing } = useCompare();
  const [searchParams] = useSearchParams();
  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSubcategory, setActiveSubcategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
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

  const handleCompare = (p: Product) => {
    const ok = toggleCompare(p);
    if (!ok) toast({ title: "Max 2 products to compare", variant: "destructive" });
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
          <h1 className="text-3xl font-black tracking-tight">{content.productsTitle || "All Products"}</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} products</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mb-4 w-full">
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
                <motion.div key={p.id} variants={fadeUp} className="group bg-card border border-border rounded-xl overflow-hidden card-hover flex flex-col">
                  <Link to={`/products/${p.id}`} className="block relative h-40 overflow-hidden bg-muted shrink-0">
                    <LazyImage src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {p.preorder && <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">PRE-ORDER</span>}
                      {p.badge === "NEW" && <span className="bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">NEW</span>}
                      {p.originalPrice && p.badge === "SALE" && <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">-{Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}%</span>}
                      {p.condition === "ex-used" && <span className="bg-amber-500/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">{p.conditionGrade ? `Grade ${p.conditionGrade}` : "Ex-Used"}</span>}
                    </div>
                    {/* Hover: WhatsApp + Compare — desktop only */}
                    <div className="absolute top-2 right-2 flex-col gap-1 hidden group-hover:flex md:flex md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                      <a href={waLink(p)} target="_blank" rel="noopener noreferrer" onClick={() => handleWaClick(p)}
                        className="w-6 h-6 rounded-md bg-[#25D366]/90 border border-[#25D366] flex items-center justify-center hover:bg-[#25D366] transition-colors">
                        <MessageCircle className="w-3 h-3 text-white" />
                      </a>
                      <button onClick={(e) => { e.preventDefault(); handleCompare(p); }}
                        className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${isComparing(p.id) ? "bg-primary border-primary text-primary-foreground" : "bg-background/80 border-border hover:bg-primary/20 text-muted-foreground"}`}>
                        <GitCompare className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => { e.preventDefault(); handleWishlist(p); }}
                        className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${isWishlisted(p.id) ? "bg-red-500/80 border-red-500 text-white" : "bg-background/80 border-border hover:bg-red-500/20 text-muted-foreground"}`}>
                        <Heart className={`w-3 h-3 ${isWishlisted(p.id) ? "fill-white" : ""}`} />
                      </button>
                    </div>
                  </Link>
                  <div className="p-2.5 flex flex-col gap-1.5 flex-1 min-h-0">
                    <p className="text-[10px] text-primary font-semibold uppercase tracking-widest truncate">{p.category}</p>
                    <Link to={`/products/${p.id}`}><h3 className="font-semibold text-xs leading-snug line-clamp-2 hover:text-primary transition-colors">{p.name}</h3></Link>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => <Star key={i} className={`w-2 h-2 shrink-0 ${i < Math.floor(p.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
                    </div>
                    <div className="mt-auto pt-1">
                      <span className="text-xs font-black">KES {p.price.toLocaleString()}</span>
                      {p.originalPrice && <span className="text-[9px] text-muted-foreground line-through ml-1.5">KES {p.originalPrice.toLocaleString()}</span>}
                    </div>
                    <div className="flex gap-1 pt-0.5">
                      <Button onClick={() => addToCart(p)}
                        className={`flex-1 h-7 text-[10px] font-semibold glow-button min-w-0 ${p.preorder ? "bg-purple-600 hover:bg-purple-700 text-white" : "bg-primary text-primary-foreground"}`}>
                        <ShoppingCart className="w-2.5 h-2.5 mr-1 shrink-0" /><span className="truncate">{p.preorder ? "Pre-Order" : "Add to Cart"}</span>
                      </Button>
                      <Link to={`/products/${p.id}`}
                        className="h-7 px-2 shrink-0 rounded-md bg-muted border border-border flex items-center justify-center text-[10px] font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                        View
                      </Link>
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
            className="fixed bottom-24 right-4 z-40 w-11 h-11 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center glow-button"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
