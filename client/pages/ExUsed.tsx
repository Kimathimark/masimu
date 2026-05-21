import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, MessageCircle, Star, GitCompare, Heart, Search, X, Shield, CheckCircle, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import { allProducts as defaultProducts } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";
import LazyImage from "@/components/LazyImage";
import CompareBar from "@/components/CompareBar";
import { CardVariants } from "@/components/CardVariants";

const CONDITION_MAP = {
  A: { label: "Excellent", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/25", bar: "bg-emerald-500", icon: CheckCircle, desc: "Looks and works like new. Minimal to no signs of use." },
  B: { label: "Good",      color: "text-sky-400",     bg: "bg-sky-500/10 border-sky-500/25",         bar: "bg-sky-500",     icon: Shield,       desc: "Light cosmetic wear. Fully functional. Battery 80%+." },
  C: { label: "Fair",      color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/25",     bar: "bg-amber-500",   icon: AlertCircle,  desc: "Visible wear. Fully functional. Best value pick." },
}; 

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } };
const fadeUp = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" as const } } };

export default function ExUsed() {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const { toggleCompare, isComparing } = useCompare();
  const [search, setSearch] = useState("");
  const [activeGrade, setActiveGrade] = useState<"All" | "A" | "B" | "C">("All");

  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const exUsed = useMemo(() => {
    let list = allProducts.filter(p => p.condition === "ex-used");
    if (activeGrade !== "All") list = list.filter(p => p.conditionGrade === activeGrade);
    if (search.trim()) list = list.filter(p =>
      [p.name, p.brand, p.category, p.description].join(" ").toLowerCase().includes(search.toLowerCase())
    );
    return list;
  }, [allProducts, activeGrade, search]);

  const addToCart = (p: typeof allProducts[0]) => {
    addItem({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category, isPreorder: false });
    notifyAdmin({ type: "cart", productName: p.name, productImage: p.image, price: p.price });
    toast({ title: "Added to cart ✓", description: p.name });
  };

  const waLink = (p: typeof allProducts[0]) =>
    `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! Interested in *${p.name}* (Ex-Used${p.conditionGrade ? ` Grade ${p.conditionGrade}` : ""}) — KES ${p.price.toLocaleString()}. Available?`)}`;

  const handleWishlist = (p: typeof allProducts[0]) => {
    const was = isWishlisted(p.id);
    toggleWishlist({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category });
    toast({ title: was ? "Removed from wishlist" : "Saved to wishlist ♥", description: p.name });
  };

  const handleCompare = (p: typeof allProducts[0]) => {
    const ok = toggleCompare(p);
    if (!ok) toast({ title: "Max 2 products", description: "Remove one to add another", variant: "destructive" });
    else if (!isComparing(p.id)) toast({ title: "Added to compare", description: p.name });
  };

  // Build condition info from content (admin-editable labels)
  const CONDITION_LIVE = {
    A: { ...CONDITION_MAP.A, label: content.exUsedGradeALabel || "Excellent", desc: content.exUsedGradeADesc || CONDITION_MAP.A.desc },
    B: { ...CONDITION_MAP.B, label: content.exUsedGradeBLabel || "Good",      desc: content.exUsedGradeBDesc || CONDITION_MAP.B.desc },
    C: { ...CONDITION_MAP.C, label: content.exUsedGradeCLabel || "Fair",      desc: content.exUsedGradeCDesc || CONDITION_MAP.C.desc },
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden py-14 border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-orange-500/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-amber-500/8 blur-3xl pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold px-4 py-2 rounded-full mb-4">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              {content.exUsedBadge || "Certified Ex-Used Devices"}
            </div>
            <h1 className="text-3xl xs:text-4xl sm:text-5xl font-black leading-tight mb-3">
              {content.exUsedTitle || "Premium Phones, Unbeatable Prices."}
            </h1>
            <p className="text-muted-foreground text-base max-w-md">
              {content.exUsedSubtitle || "Every device is inspected, graded, and tested."}
            </p>
            {/* Condition legend */}
            <div className="flex flex-wrap gap-3 mt-6">
              {(Object.entries(CONDITION_LIVE) as [string, typeof CONDITION_LIVE["A"]][]).map(([grade, info]) => {
                const Icon = info.icon;
                return (
                  <div key={grade} className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${info.bg}`}>
                    <Icon className={`w-3.5 h-3.5 ${info.color}`} />
                    <div>
                      <span className={`font-bold ${info.color}`}>{info.label}</span>
                      <span className="text-muted-foreground ml-1.5 hidden sm:inline">{info.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search ex-used devices..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-muted border-0" />
            {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-muted-foreground" /></button>}
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["All", "A", "B", "C"] as const).map(g => (
              <button key={g} onClick={() => setActiveGrade(g)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${activeGrade === g
                  ? g === "All" ? "bg-primary text-primary-foreground border-primary" : `${CONDITION_LIVE[g].bg} ${CONDITION_LIVE[g].color} border-current`
                  : "bg-muted text-muted-foreground border-border hover:text-foreground"}`}>
                {g === "All" ? "All Conditions" : CONDITION_LIVE[g].label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">{exUsed.length} ex-used device{exUsed.length !== 1 ? "s" : ""} available</p>

        <AnimatePresence mode="wait">
          {exUsed.length > 0 ? (
            <motion.div key={`${activeGrade}-${search}`}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
              variants={stagger} initial="hidden" animate="show" exit={{ opacity: 0 }}>
              {exUsed.map(p => {
                const grade = p.conditionGrade as "A" | "B" | "C" | undefined;
                return (
                  <motion.div key={p.id} variants={fadeUp} className="group bg-card border border-border rounded-xl overflow-hidden card-hover flex flex-col relative">
                    {grade && <div className={`absolute top-0 left-0 right-0 h-0.5 z-10 ${CONDITION_LIVE[grade].bar}`} />}
                    <Link to={`/products/${p.id}`} className="block relative h-40 overflow-hidden bg-muted shrink-0">
                      <LazyImage src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-2 left-2 flex flex-col gap-1">
                        <span className="bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded">EX-USED</span>
                        {content.featureExUsedConditionBadge !== false && grade && <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${CONDITION_LIVE[grade].bg} ${CONDITION_LIVE[grade].color}`}>{CONDITION_LIVE[grade].label}</span>}
                      </div>
                      {/* Hover: WhatsApp + Compare — desktop only */}
                      <div className="absolute top-2 right-2 flex-col gap-1 hidden group-hover:flex md:flex md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                        <a href={waLink(p)} target="_blank" rel="noopener noreferrer"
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
                      {p.variants?.length ? <CardVariants variants={p.variants} /> : null}
                      <div className="mt-auto pt-1">
                        <div className="flex gap-1 pt-0.5">
                          <Button onClick={() => addToCart(p)} className="flex-1 h-7 text-[10px] font-semibold glow-button bg-amber-500 hover:bg-amber-600 text-white border-0 min-w-0">
                            <ShoppingCart className="w-2.5 h-2.5 mr-1 shrink-0" /><span className="truncate">Add to Cart</span>
                          </Button>
                          <Link to={`/products/${p.id}`}
                            className="h-7 px-2 shrink-0 rounded-md bg-muted border border-border flex items-center justify-center text-[10px] font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                            View
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-amber-400" />
              </div>
              <p className="font-semibold mb-1">No ex-used devices found</p>
              <p className="text-muted-foreground text-sm mb-4">
                {search ? "Try a different search term" : "Check back soon — new stock added regularly"}
              </p>
              {search && <Button variant="outline" onClick={() => setSearch("")}>Clear search</Button>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <CompareBar />
    </div>
  );
}
