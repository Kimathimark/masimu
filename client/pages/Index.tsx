import { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, ArrowRight, MessageCircle, Star, Zap, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import { allProducts as defaultProducts } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } } };

export default function Index() {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const products = content.products.length > 0 ? content.products : defaultProducts;
  const flashSale = products.filter((p) => p.originalPrice && p.badge === "SALE").slice(0, 4);
  const featured = products.slice(0, 6);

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
      <section className="relative overflow-hidden py-12">
        <div className="absolute inset-0 purple-glow" />
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center relative z-10">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
            <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              {content.heroBadge}
            </div>
            <h1 className="text-5xl md:text-6xl font-black leading-[1.05] tracking-tight">
              {content.heroHeadline.map((line, i) => (
                <span key={i}>
                  {i === content.heroHeadline.length - 1 ? <span className="gradient-text">{line}</span> : line}
                  <br />
                </span>
              ))}
            </h1>
            <p className="text-muted-foreground text-lg max-w-md">{content.heroSubtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/products">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 glow-button font-bold px-8">
                  Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/preorders">
                <Button size="lg" variant="outline" className="border-primary/30 font-bold px-8">Pre-Orders</Button>
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-md px-2.5 py-1">
                <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center"><span className="text-[9px] font-black text-white">M</span></div>
                <span className="text-xs font-semibold text-green-400">M-Pesa</span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#25D366]/10 border border-[#25D366]/20 rounded-md px-2.5 py-1">
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                <span className="text-xs font-semibold text-[#25D366]">WhatsApp</span>
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-muted" style={{ paddingBottom: "56.25%" }}>
              <iframe className="absolute inset-0 w-full h-full"
                src={`https://www.youtube.com/embed/${content.heroVideoId}?autoplay=1&mute=1&loop=1&playlist=${content.heroVideoId}&controls=1&rel=0&modestbranding=1`}
                allow="autoplay; encrypted-media" allowFullScreen style={{ border: "none" }} />
            </div>
            <div className="flex gap-2">
              {content.heroStats.map(({ value, label }) => (
                <div key={label} className="bg-card border border-border rounded-xl px-4 py-2.5 text-center">
                  <p className="text-base font-black gradient-text whitespace-nowrap">{value}</p>
                  <p className="text-[10px] text-muted-foreground whitespace-nowrap">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* AD BANNER */}
      <section className="py-4">
        <div className="container mx-auto px-4">
          <div className="ad-banner rounded-2xl overflow-hidden relative h-20 flex items-center px-6">
            <div className="absolute inset-0 orange-glow opacity-60" />
            <div className="relative z-10 flex items-center justify-between w-full">
              <div>
                <p className="text-[10px] text-primary font-semibold uppercase tracking-widest">{content.bannerLabel}</p>
                <p className="font-display text-xl font-black">
                  {content.bannerHeadline.includes("OFF") ? (
                    <>{content.bannerHeadline.split("OFF")[0]}<span className="gradient-text">OFF</span>{content.bannerHeadline.split("OFF")[1]}</>
                  ) : content.bannerHeadline}
                </p>
              </div>
              <Link to="/deals">
                <Button className="bg-primary text-primary-foreground glow-button font-semibold shrink-0 h-8 text-sm">
                  {content.bannerCta} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BRANDS */}
      <section className="py-6 border-y border-border overflow-hidden">
        <div className="container mx-auto px-4">
          <p className="text-xs text-muted-foreground uppercase tracking-widest text-center mb-4 font-semibold">Top Brands</p>
          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            {content.brands.map((b) => (
              <div key={b} className="shrink-0 px-4 py-2 bg-muted rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer whitespace-nowrap">{b}</div>
            ))}
          </div>
        </div>
      </section>

      {/* FLASH SALE */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-red-500/20 flex items-center justify-center"><Zap className="w-3.5 h-3.5 text-red-400" /></div>
              <h2 className="font-display text-xl font-black">{content.flashSaleTitle}</h2>
            </div>
            <Link to="/deals" className="text-sm text-primary hover:underline flex items-center gap-1 font-semibold">View all <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-3" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {flashSale.map((p) => {
              const pct = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
              return (
                <motion.div key={p.id} variants={fadeUp} className="bg-card border border-border rounded-xl overflow-hidden card-hover group">
                  <Link to={`/products/${p.id}`} className="block relative h-40 overflow-hidden bg-muted">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded">-{pct}%</span>
                  </Link>
                  <div className="p-3">
                    <Link to={`/products/${p.id}`}><p className="text-xs font-semibold line-clamp-1 hover:text-primary transition-colors">{p.name}</p></Link>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="font-display text-sm font-black text-primary">KES {p.price.toLocaleString()}</span>
                      <span className="text-[10px] text-muted-foreground line-through">KES {p.originalPrice?.toLocaleString()}</span>
                    </div>
                    <div className="flex gap-1.5 mt-2">
                      <Button onClick={() => addToCart(p)} size="sm" className="flex-1 h-7 text-xs bg-primary text-primary-foreground glow-button">
                        <ShoppingCart className="w-3 h-3 mr-1" /> Add
                      </Button>
                      <button onClick={() => handleWishlist(p)}
                        className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors ${isWishlisted(p.id) ? "bg-red-500/20 border-red-500/40" : "bg-muted border-border hover:bg-red-500/10 hover:border-red-500/30"}`}>
                        <Heart className={`w-3 h-3 ${isWishlisted(p.id) ? "fill-red-400 text-red-400" : "text-muted-foreground"}`} />
                      </button>
                      <a href={waLink(p)} target="_blank" rel="noopener noreferrer" onClick={() => handleWaClick(p)}
                        className="w-7 h-7 rounded-md bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center hover:bg-[#25D366]/20 transition-colors">
                        <MessageCircle className="w-3 h-3 text-[#25D366]" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="py-10 bg-card/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-2xl font-black">{content.featuredTitle}</h2>
            <Link to="/products" className="text-sm text-primary hover:underline flex items-center gap-1 font-semibold">All <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          <motion.div className="grid grid-cols-2 md:grid-cols-3 gap-4" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {featured.map((p) => (
              <motion.div key={p.id} variants={fadeUp} className="group bg-card border border-border rounded-2xl overflow-hidden card-hover">
                <Link to={`/products/${p.id}`} className="block relative h-48 overflow-hidden bg-muted">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {p.preorder && <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">PRE-ORDER</span>}
                    {p.badge === "NEW" && <span className="bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">NEW</span>}
                    {p.badge === "HOT" && <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">HOT</span>}
                    {p.originalPrice && p.badge === "SALE" && <span className="bg-primary text-primary-foreground text-[9px] font-bold px-1.5 py-0.5 rounded">-{Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}%</span>}
                  </div>
                </Link>
                <div className="p-3 space-y-2">
                  <p className="text-[10px] text-primary font-semibold uppercase tracking-widest">{p.category}</p>
                  <Link to={`/products/${p.id}`}><h3 className="font-semibold text-sm leading-snug line-clamp-2 hover:text-primary transition-colors">{p.name}</h3></Link>
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => <Star key={i} className={`w-2.5 h-2.5 ${i < Math.floor(p.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
                    <span className="text-[10px] text-muted-foreground ml-1">({p.reviews.toLocaleString()})</span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-base font-black">KES {p.price.toLocaleString()}</span>
                    {p.originalPrice && <span className="text-xs text-muted-foreground line-through">KES {p.originalPrice.toLocaleString()}</span>}
                  </div>
                  {p.originalPrice && <p className="text-[10px] text-green-400 font-semibold">Save KES {(p.originalPrice - p.price).toLocaleString()}</p>}
                  <div className="flex gap-1.5 pt-0.5">
                    <Button onClick={() => addToCart(p)} className={`flex-1 h-8 text-xs font-semibold glow-button ${p.preorder ? "bg-purple-600 hover:bg-purple-700 text-white" : "bg-primary text-primary-foreground"}`}>
                      <ShoppingCart className="w-3 h-3 mr-1" />{p.preorder ? "Pre-Order" : "Add to Cart"}
                    </Button>
                    <button onClick={() => handleWishlist(p)}
                      className={`w-8 h-8 rounded-md border flex items-center justify-center transition-colors ${isWishlisted(p.id) ? "bg-red-500/20 border-red-500/40" : "bg-muted border-border hover:bg-red-500/10 hover:border-red-500/30"}`}>
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted(p.id) ? "fill-red-400 text-red-400" : "text-muted-foreground"}`} />
                    </button>
                    <a href={waLink(p)} target="_blank" rel="noopener noreferrer" onClick={() => handleWaClick(p)}
                      className="w-8 h-8 rounded-md bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center hover:bg-[#25D366]/20 transition-colors">
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-lg text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="space-y-4">
            <h2 className="font-display text-2xl font-black">{content.newsletterTitle}</h2>
            <p className="text-muted-foreground text-sm">{content.newsletterSubtitle}</p>
            {!subscribed ? (
              <form onSubmit={(e) => { e.preventDefault(); setSubscribed(true); toast({ title: "You're in! 🎉" }); }} className="flex gap-2">
                <Input type="email" placeholder="your@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 bg-muted border-0" />
                <Button type="submit" className="bg-primary text-primary-foreground glow-button shrink-0 font-semibold">Notify Me</Button>
              </form>
            ) : (
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-primary/10 border border-primary/20 rounded-xl py-4 text-primary font-semibold">✓ You're on the list!</motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2 md:col-span-1">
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
