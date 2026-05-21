import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Zap, Tag, MessageCircle, Star, Timer, Heart, GitCompare, LayoutGrid, List } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import { allProducts as defaultProducts } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";
import LazyImage from "@/components/LazyImage";
import { CardVariants } from "@/components/CardVariants";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const fadeUp = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" as const } } };

export default function Deals() {
  const { addItem } = useCart();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const { toggleCompare, isComparing } = useCompare();
  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const deals = allProducts.filter((p) => p.originalPrice).sort((a, b) => {
    const da = a.originalPrice! - a.price;
    const db = b.originalPrice! - b.price;
    return db - da;
  });
  const { toast } = useToast();
  const [filter, setFilter] = useState("All");
  const [gridView, setGridView] = useState(true);

  const dealCategories = ["All", ...Array.from(new Set(deals.map((p) => p.category)))];
  const filtered = filter === "All" ? deals : deals.filter((p) => p.category === filter);

  const addToCart = (p: typeof allProducts[0]) => {
    addItem({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category });
    notifyAdmin({ type: "cart", productName: p.name, productImage: p.image, price: p.price });
    toast({ title: "Deal grabbed! 🔥", description: `${p.name} added to cart.` });
  };

  const waLink = (p: typeof allProducts[0]) =>
    `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! I want to buy *${p.name}* at the deal price KES ${p.price.toLocaleString()}. Is it available?`)}`;

  const handleWishlist = (p: typeof allProducts[0]) => {
    const wasWishlisted = isWishlisted(p.id);
    toggleWishlist({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category });
    toast({ title: wasWishlisted ? "Removed from wishlist" : "Saved to wishlist ♥", description: p.name });
  };

  const handleWaClick = (p: typeof allProducts[0]) => {
    toast({ title: "Opening WhatsApp...", description: `Enquiring about ${p.name}` });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 orange-glow opacity-60" />
        <div className="absolute top-0 left-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl float" />
        <motion.div className="container mx-auto px-4 text-center relative z-10"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <motion.div className="inline-flex items-center gap-2 border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-semibold px-3 py-1.5 rounded-full mb-6"
            animate={{ scale: [1, 1.03, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            <Zap className="w-3.5 h-3.5" /> {content.dealsBadgeText}
          </motion.div>
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black leading-tight mb-4">
            {content.dealsHeroTitle.map((line, i) => (
              <span key={i}>
                {i === content.dealsHeroTitle.length - 1
                  ? <span className="gradient-text">{line}</span>
                  : <>{line}{" "}</>}
              </span>
            ))}
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-6">{content.dealsHeroSubtitle}</p>
          <div className="inline-flex items-center gap-3 bg-card border border-border rounded-xl px-5 py-3">
            <Timer className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">{content.dealsCountdownLabel}</span>
            {content.dealsCountdown.map((v, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className="bg-primary/15 border border-primary/20 rounded-lg px-2.5 py-1 font-black text-primary text-lg">{v}</div>
                {i < 2 && <span className="text-primary font-black">:</span>}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="py-4 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 flex-wrap">
            {dealCategories.map((cat) => (
              <button key={cat} onClick={() => setFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${filter === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">{filtered.length} deals available</p>
            {/* Grid/List toggle — visible on mobile only */}
            {content.featureDealsViewToggle !== false && (
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1 md:hidden">
              <button onClick={() => setGridView(true)}
                className={`p-1.5 rounded-md transition-colors ${gridView ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}>
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setGridView(false)}
                className={`p-1.5 rounded-md transition-colors ${!gridView ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}>
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
            )}
          </div>
          <AnimatePresence mode="wait">
            {filtered.length === 0 ? (
              <motion.div key="empty" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Tag className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="font-semibold mb-1">No deals in this category</p>
                <p className="text-sm text-muted-foreground mb-4">Try a different filter.</p>
                <button onClick={() => setFilter("All")}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold bg-primary text-primary-foreground">
                  Show All Deals
                </button>
              </motion.div>
            ) : !gridView ? (
              /* ── LIST VIEW (mobile) ── */
              <motion.div key={`${filter}-list`} className="flex flex-col gap-3"
                variants={stagger} initial="hidden" animate="show" exit={{ opacity: 0 }}>
                {filtered.map((p) => {
                  const pct = Math.round(((p.originalPrice! - p.price) / p.originalPrice!) * 100);
                  const save = p.originalPrice! - p.price;
                  return (
                    <motion.div key={p.id} variants={fadeUp} className="group bg-card border border-border rounded-xl overflow-hidden card-hover flex items-stretch">
                      <Link to={`/products/${p.id}`} className="relative w-28 shrink-0 overflow-hidden bg-muted">
                        <LazyImage src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute top-2 left-2 bg-red-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                          <Tag className="w-2.5 h-2.5" />-{pct}%
                        </span>
                      </Link>
                      <div className="p-3 flex flex-col gap-1 flex-1 min-w-0">
                        <p className="text-[10px] text-primary font-semibold uppercase tracking-widest truncate">{p.category}</p>
                        <Link to={`/products/${p.id}`}><h3 className="font-semibold text-xs leading-snug line-clamp-2 hover:text-primary transition-colors">{p.name}</h3></Link>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => <Star key={i} className={`w-2 h-2 shrink-0 ${i < Math.floor(p.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
                        </div>
                        <div className="flex items-baseline gap-1.5 mt-auto">
                          <span className="text-sm font-black text-primary">KES {p.price.toLocaleString()}</span>
                          <span className="text-[10px] text-muted-foreground line-through">KES {p.originalPrice?.toLocaleString()}</span>
                          <span className="text-[9px] text-green-400 font-semibold">Save {save.toLocaleString()}</span>
                        </div>
                        <div className="flex gap-1 pt-1">
                          <Button onClick={() => addToCart(p)} className="flex-1 h-7 text-[10px] font-semibold bg-primary text-primary-foreground glow-button min-w-0">
                            <ShoppingCart className="w-2.5 h-2.5 mr-1 shrink-0" /><span className="truncate">Add</span>
                          </Button>
                          <Link to={`/products/${p.id}`}
                            className="h-7 px-2 shrink-0 rounded-md bg-muted border border-border flex items-center justify-center text-[10px] font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                            View
                          </Link>
                          <button onClick={() => handleWishlist(p)}
                            className={`w-7 h-7 shrink-0 rounded-md border flex items-center justify-center transition-colors ${isWishlisted(p.id) ? "bg-red-500/20 border-red-500/40" : "bg-muted border-border"}`}>
                            <Heart className={`w-3 h-3 ${isWishlisted(p.id) ? "fill-red-400 text-red-400" : "text-muted-foreground"}`} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              /* ── GRID VIEW ── */
              <motion.div key={`${filter}-grid`} className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
                variants={stagger} initial="hidden" animate="show" exit={{ opacity: 0 }}>
                {filtered.map((p) => {
                  const pct = Math.round(((p.originalPrice! - p.price) / p.originalPrice!) * 100);
                  return (
                    <motion.div key={p.id} variants={fadeUp} className="group bg-card border border-border rounded-xl overflow-hidden card-hover flex flex-col">
                      <Link to={`/products/${p.id}`} className="block relative h-40 overflow-hidden bg-muted shrink-0">
                        <LazyImage src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                          <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">-{pct}%</span>
                        </div>
                        <div className="absolute top-2 right-2 flex-col gap-1 hidden group-hover:flex md:flex md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                          <a href={waLink(p)} target="_blank" rel="noopener noreferrer" onClick={() => handleWaClick(p)}
                            className="w-6 h-6 rounded-md bg-[#25D366]/90 border border-[#25D366] flex items-center justify-center hover:bg-[#25D366] transition-colors">
                            <MessageCircle className="w-3 h-3 text-white" />
                          </a>
                          <button onClick={(e) => { e.preventDefault(); toggleCompare(p); }}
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
                          <span className="text-[9px] text-muted-foreground line-through ml-1.5">KES {p.originalPrice?.toLocaleString()}</span>
                        </div>
                        <div className="flex gap-1 pt-0.5">
                          <Button onClick={() => addToCart(p)} className="flex-1 h-7 text-[10px] font-semibold glow-button bg-primary text-primary-foreground min-w-0">
                            <ShoppingCart className="w-2.5 h-2.5 mr-1 shrink-0" /><span className="truncate">Add to Cart</span>
                          </Button>
                          <Link to={`/products/${p.id}`}
                            className="h-7 px-2 shrink-0 rounded-md bg-muted border border-border flex items-center justify-center text-[10px] font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                            View
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
