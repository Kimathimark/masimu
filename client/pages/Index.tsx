import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, ArrowRight, MessageCircle, Star, Zap, Heart, GitCompare } from "lucide-react";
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
import LazyIframe from "@/components/LazyIframe";


const PHONE_IMAGES = [
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80",
  "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&q=80",
  "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=300&q=80",
  "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=300&q=80",
  "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=300&q=80",
];

function HeroMedia({ content }: { content: import("@/context/AdminContext").SiteContent }) {
  const videos: import("@/context/AdminContext").HeroVideo[] = content.heroVideos?.length
    ? content.heroVideos
    : [{ type: content.heroMediaType || "youtube", url: content.heroMediaType === "youtube" ? content.heroVideoId : content.heroMediaUrl }];
  const [idx, setIdx] = useState(0);
  const cur = videos[idx];

  const wrapper = "relative rounded-2xl overflow-hidden bg-black ring-1 ring-primary/20 shadow-[0_0_40px_hsl(38_91%_55%/0.15)]";

  function renderMedia(v: import("@/context/AdminContext").HeroVideo) {
    if (v.type === "image" && v.url) {
      return <LazyImage src={v.url} alt="Hero" className="absolute inset-0 w-full h-full" />;
    }
    if (v.type === "tiktok" && v.url) {
      const embedSrc = v.url.includes("/video/")
        ? v.url.replace("www.tiktok.com", "www.tiktok.com/embed")
        : `https://www.tiktok.com/embed/v2/${v.url.split("/").filter(Boolean).pop()}`;
      return <LazyIframe src={embedSrc} title="TikTok video" allow="autoplay" className="absolute inset-0" />;
    }
    const videoId = v.url || "aUjBvuUdkhg";
    return (
      <LazyIframe
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=1&rel=0&modestbranding=1`}
        title="YouTube video"
        allow="autoplay; encrypted-media; fullscreen"
        className="absolute inset-0"
      />
    );
  }

  return (
    <div className={wrapper} style={{ paddingBottom: "56.25%" }}>
      <AnimatePresence mode="wait">
        <motion.div key={idx} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          {renderMedia(cur)}
        </motion.div>
      </AnimatePresence>
      {videos.length > 1 && (
        <>
          <button onClick={() => setIdx((idx - 1 + videos.length) % videos.length)}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center hover:bg-black/80 transition-colors text-sm">‹</button>
          <button onClick={() => setIdx((idx + 1) % videos.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center hover:bg-black/80 transition-colors text-sm">›</button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {videos.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all ${i === idx ? "bg-primary w-4" : "bg-white/40 w-1.5"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } };
const fadeUp = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" as const } } };

function ProductCard({ p, onAddToCart, onWishlist, onCompare, isWishlisted, isComparing, salePct, priority = false }: {
  p: any; onAddToCart: () => void; onWishlist: () => void; onCompare: () => void;
  isWishlisted: boolean; isComparing: boolean; salePct?: number; priority?: boolean;
}) {
  return (
    <motion.div variants={fadeUp} className="group bg-card border border-border rounded-xl overflow-hidden card-hover flex flex-col">
      <Link to={`/products/${p.id}`} className="block relative h-36 overflow-hidden bg-muted shrink-0">
        <LazyImage src={p.image} alt={p.name} priority={priority} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {salePct !== undefined && <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">-{salePct}%</span>}
          {p.preorder && <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">PRE-ORDER</span>}
          {p.badge === "NEW" && <span className="bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">NEW</span>}
          {p.badge === "HOT" && <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">HOT</span>}
        </div>
        {/* Hover overlay: heart + compare — desktop only */}
        <div className="absolute top-2 right-2 flex-col gap-1 hidden group-hover:flex md:flex md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
          <button onClick={(e) => { e.preventDefault(); onWishlist(); }}
            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${isWishlisted ? "bg-red-500/80 border-red-500 text-white" : "bg-background/80 border-border hover:bg-red-500/20 hover:border-red-500/40 text-muted-foreground"}`}
            onMouseDown={e => e.currentTarget.classList.add('heart-pop')}
            onAnimationEnd={e => e.currentTarget.classList.remove('heart-pop')}>
            <Heart className={`w-2.5 h-2.5 ${isWishlisted ? "fill-white" : ""}`} />
          </button>
          <button onClick={(e) => { e.preventDefault(); onCompare(); }}
            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${isComparing ? "bg-primary border-primary text-primary-foreground" : "bg-background/80 border-border hover:bg-primary/20 hover:border-primary/40 text-muted-foreground"}`}>
            <GitCompare className="w-2.5 h-2.5" />
          </button>
        </div>
      </Link>
      <div className="p-2 flex flex-col gap-1 flex-1 min-h-0">
        <Link to={`/products/${p.id}`}><h3 className="font-semibold text-xs leading-snug line-clamp-2 hover:text-primary transition-colors">{p.name}</h3></Link>
        <div className="flex items-center gap-0.5">
          {[...Array(5)].map((_, i) => <Star key={i} className={`w-2 h-2 shrink-0 ${i < Math.floor(p.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
        </div>
        <div className="mt-auto pt-1">
          <span className="text-xs font-black">KES {p.price.toLocaleString()}</span>
        </div>
        <div className="flex gap-1 pt-1">
          <Button onClick={onAddToCart}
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
  );
}



export default function Index() {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const { toggleCompare, isComparing } = useCompare();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const products = content.products.length > 0 ? content.products : defaultProducts;
  const flashSale = products.filter((p) => p.originalPrice && p.badge === "SALE").slice(0, 8);
  const featured = products.filter((p) => !p.preorder).slice(0, 8);

  const addToCart = (p: typeof products[0]) => {
    addItem({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category, isPreorder: p.preorder });
    notifyAdmin({ type: "cart", productName: p.name, productImage: p.image, price: p.price });
    toast({ title: p.preorder ? "Pre-order reserved!" : "Added to cart ✓", description: p.name });
  };

  const waLink = (p: typeof products[0]) =>
    `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! Interested in *${p.name}* — KES ${p.price.toLocaleString()}. Available?`)}`;

  const handleWishlist = (p: typeof products[0]) => {
    const was = isWishlisted(p.id);
    toggleWishlist({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category });
    toast({ title: was ? "Removed from wishlist" : "Saved to wishlist ♥", description: p.name });
  };

  const handleWaClick = (p: typeof products[0]) => {
    toast({ title: "Opening WhatsApp...", description: `Enquiring about ${p.name}` });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden py-16 md:py-20">
        {/* layered glows */}
        <div className="absolute inset-0 purple-glow" />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 lg:gap-10 items-center relative z-10">
          {/* LEFT — text */}
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: "easeOut" }} className="relative space-y-6">
            <div className="relative z-10 space-y-6 pl-2">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 text-primary text-xs font-bold px-4 py-2 rounded-full pulse-ring"
              >
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                {content.heroBadge}
              </motion.div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black leading-[1.05] tracking-tight">
                {content.heroHeadline.map((line, i) => (
                  <motion.span key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.1 }} className="block">
                    {i === content.heroHeadline.length - 1 ? <span className="gradient-text">{line}</span> : line}
                  </motion.span>
                ))}
              </h1>

              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-muted-foreground text-base max-w-sm leading-relaxed">
                {content.heroSubtitle}
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-wrap gap-3">
                <Link to="/products">
                  <Button size="lg" className="bg-primary text-primary-foreground glow-button font-bold px-8 text-sm">
                    Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to="/preorders">
                  <Button size="lg" variant="outline" className="border-primary/30 hover:border-primary/60 font-bold px-8 text-sm">Pre-Orders</Button>
                </Link>
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-1.5">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center"><span className="text-[9px] font-black text-white">M</span></div>
                  <span className="text-xs font-semibold text-green-400">M-Pesa</span>
                </div>
                <div className="flex items-center gap-1.5 bg-[#25D366]/10 border border-[#25D366]/20 rounded-lg px-3 py-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                  <span className="text-xs font-semibold text-[#25D366]">WhatsApp</span>
                </div>
              </motion.div>

              {/* Stats row removed — shown below video */}
            </div>
          </motion.div>

          {/* MIDDLE — animated phone strip (desktop only) */}
          <div className="hidden lg:flex flex-col items-center gap-3 w-24 self-stretch justify-center relative">
            {/* vertical line */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-primary/20 to-transparent" />
            {PHONE_IMAGES.map((src, i) => (
              <motion.div
                key={src}
                className="relative rounded-2xl overflow-hidden border border-primary/20 shadow-lg shadow-primary/10 w-16 shrink-0"
                style={{ height: 90 }}
                animate={{ y: [0, i % 2 === 0 ? -10 : 10, 0] }}
                transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              </motion.div>
            ))}
            {/* floating sparkles */}
            {[{ top: "15%", delay: 0 }, { top: "50%", delay: 0.8 }, { top: "80%", delay: 1.5 }].map(({ top, delay }, i) => (
              <motion.div key={i} className="absolute left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary/60"
                style={{ top }}
                animate={{ scale: [0, 1.5, 0], opacity: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay, ease: "easeInOut" }}
              />
            ))}
          </div>

          {/* RIGHT — video + stats below */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }} className="flex flex-col gap-4">
            <HeroMedia content={content} />
            {/* Stats below video */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="flex justify-center gap-6 pt-1">
              {content.heroStats.map(({ value, label }, i) => (
                <div key={label} className={`text-center ${i > 0 ? "border-l border-border pl-6" : ""}`}>
                  <p className="text-xl font-black gradient-text">{value}</p>
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BRANDS TICKER */}
      {content.featureTicker !== false && (
      <section className="py-5 border-y border-border/50 overflow-hidden bg-card/30">
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest text-center mb-3 font-semibold">Trusted Brands</p>
        <div className="relative overflow-hidden">
          <div className="ticker-track flex gap-6 w-max">
            {[...content.brands, ...content.brands].map((b, i) => (
              <span key={i} className="shrink-0 px-5 py-2 bg-muted/60 rounded-xl text-sm font-bold text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer whitespace-nowrap border border-border/40">
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* AD BANNER */}
      <section className="py-5">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="ad-banner shimmer rounded-2xl overflow-hidden relative min-h-[5rem] flex items-center px-5 sm:px-8"
          >
            <div className="absolute inset-0 orange-glow opacity-80" />
            <div className="relative z-10 flex items-center justify-between w-full gap-4">
              <div className="min-w-0">
                <p className="text-[10px] text-primary font-bold uppercase tracking-widest">{content.bannerLabel}</p>
                <p className="font-display text-lg sm:text-2xl font-black leading-tight mt-0.5">
                  {content.bannerHeadline.includes("OFF") ? (
                    <>{content.bannerHeadline.split("OFF")[0]}<span className="gradient-text">OFF</span>{content.bannerHeadline.split("OFF")[1]}</>
                  ) : content.bannerHeadline}
                </p>
              </div>
              <Link to="/deals" className="shrink-0">
                <Button className="bg-primary text-primary-foreground glow-button font-bold h-9 text-xs sm:text-sm px-5">
                  {content.bannerCta} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FLASH SALE */}
      {content.featureFlashSale !== false && flashSale.length > 0 && (
      <section className="py-6">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-red-500/20 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-red-400" />
              </div>
              <h2 className="font-display text-lg font-black">{content.flashSaleTitle}</h2>
              <span className="text-[10px] bg-red-500/20 text-red-400 font-bold px-2 py-0.5 rounded-full border border-red-500/20 animate-pulse">LIVE</span>
            </div>
            <Link to="/deals" className="text-xs text-primary hover:underline flex items-center gap-1 font-semibold">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <motion.div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {flashSale.map((p, idx) => {
              const pct = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
              return (
                <ProductCard key={p.id} p={p} salePct={pct} priority={idx < 4}
                  onAddToCart={() => addToCart(p)}
                  onWishlist={() => handleWishlist(p)}
                  onCompare={() => toggleCompare({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category, rating: p.rating, specs: p.specs, reviews: p.reviews, preorder: p.preorder, inStock: p.inStock, description: p.description, brand: p.brand })}
                  isWishlisted={isWishlisted(p.id)}
                  isComparing={isComparing(p.id)}
                />
              );
            })}
          </motion.div>
        </div>
      </section>
      )}

      {/* FEATURED */}
      {content.featureFeatured !== false && (
      <section className="py-4 bg-card/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-black">{content.featuredTitle}</h2>
            <Link to="/products" className="text-xs text-primary hover:underline flex items-center gap-1 font-semibold">All products <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <motion.div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {featured.map((p, idx) => (
              <ProductCard key={p.id} p={p} priority={idx < 4}
                salePct={p.originalPrice && p.badge === "SALE" ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : undefined}
                onAddToCart={() => addToCart(p)}
                onWishlist={() => handleWishlist(p)}
                onCompare={() => toggleCompare({ id: p.id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, category: p.category, rating: p.rating, specs: p.specs, reviews: p.reviews, preorder: p.preorder, inStock: p.inStock, description: p.description, brand: p.brand })}
                isWishlisted={isWishlisted(p.id)}
                isComparing={isComparing(p.id)}
              />
            ))}
          </motion.div>
        </div>
      </section>
      )}

      {/* NEWSLETTER */}
      {content.featureNewsletter !== false && (
      <section className="py-8">
        <div className="container mx-auto px-4 max-w-lg text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="space-y-4">
            <h2 className="font-display text-2xl font-black">{content.newsletterTitle}</h2>
            <p className="text-muted-foreground text-sm">{content.newsletterSubtitle}</p>
            {!subscribed ? (
              <form onSubmit={(e) => { e.preventDefault(); setSubscribed(true); toast({ title: "You're in! 🎉" }); }} className="flex flex-col sm:flex-row gap-2">
                <Input type="email" placeholder="your@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 bg-muted border-0" />
                <Button type="submit" className="bg-primary text-primary-foreground glow-button shrink-0 font-semibold">Notify Me</Button>
              </form>
            ) : (
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-primary/10 border border-primary/20 rounded-xl py-4 text-primary font-semibold">✓ You're on the list!</motion.div>
            )}
          </motion.div>
        </div>
      </section>
      )}

      {/* FOOTER */}
      <footer className="border-t border-border py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 xs:col-span-2 md:col-span-1">
              <img src={content.logoUrl || "/logo.jpg"} alt={content.footerBrand} className="w-12 h-12 rounded-xl mb-3" />
              <p className="font-display font-bold">{content.footerBrand}</p>
              <p className="text-xs text-primary font-semibold mb-2">{content.footerTagline}</p>
              <p className="text-xs text-muted-foreground">{content.footerEstablished}</p>
            </div>
            {content.footerSections.map(({ title, links }) => (
              <div key={title}>
                <h4 className="font-display font-semibold text-sm mb-3">{title}</h4>
                <ul className="space-y-2">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      {href.startsWith("http")
                        ? <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary transition-colors">{label}</a>
                        : <Link to={href} className="text-sm text-muted-foreground hover:text-primary transition-colors">{label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-6 text-center text-xs text-muted-foreground">{content.footerCopyright}</div>
        </div>
      </footer>
    </div>
  );
}
