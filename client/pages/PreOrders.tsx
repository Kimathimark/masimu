import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Bell, MessageCircle, Star, Zap, Heart, GitCompare } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";
import { allProducts as defaultProducts } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";
import LazyImage from "@/components/LazyImage";
import PreOrderReserveModal from "@/components/PreOrderReserveModal";
import { CardVariants } from "@/components/CardVariants";
import type { Product } from "@/lib/products";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } };
const fadeUp = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" as const } } };

export default function PreOrders() {
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const { toggleCompare, isComparing } = useCompare();
  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const preorders = allProducts.filter((p) => p.preorder);

  const [reserveProduct, setReserveProduct] = useState<Product | null>(null);

  const waLink = (p: Product) =>
    `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! I want to pre-order *${p.name}* — KES ${p.price.toLocaleString()}. Please confirm.`)}`;

  const handleWishlist = (p: Product) => {
    const was = isWishlisted(p.id);
    toggleWishlist({ id: p.id, name: p.name, price: p.price, image: p.image, category: p.category });
    toast({ title: was ? "Removed from wishlist" : "Saved to wishlist ♥", description: p.name });
  };

  const handleWaClick = (p: Product) =>
    toast({ title: "Opening WhatsApp...", description: `Enquiring about ${p.name}` });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 purple-glow" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/8 rounded-full blur-3xl float" />
        <motion.div className="container mx-auto px-4 text-center relative z-10"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <Clock className="w-3.5 h-3.5" /> {content.preorderBadge}
          </div>
          <h1 className="font-display text-3xl xs:text-4xl sm:text-5xl md:text-7xl font-black leading-tight mb-4">
            {content.preorderTitle.map((line, i) => (
              <span key={i}>
                {i === content.preorderTitle.length - 1
                  ? <span className="gradient-text">{line}</span>
                  : <>{line}<br /></>}
              </span>
            ))}
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">{content.preorderSubtitle}</p>
        </motion.div>
      </section>

      {/* Benefits */}
      <section className="py-8 border-y border-border">
        <div className="container mx-auto px-4">
          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-4"
            variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {content.preorderBenefits.map(({ title, desc }, idx) => {
              const icons = [Zap, Bell, Clock];
              const Icon = icons[idx % icons.length];
              return (
                <motion.div key={title} variants={fadeUp} className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl">
                  <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-display font-semibold text-sm">{title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Products */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-2xl font-black mb-8">{content.preorderSectionTitle}</h2>
          {preorders.length === 0 ? (
            <motion.div className="text-center py-20" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-7 h-7 text-purple-400" />
              </div>
              <p className="font-semibold mb-1">No pre-orders available right now</p>
              <p className="text-sm text-muted-foreground mb-5">Check back soon — new items drop regularly.</p>
              <Link to="/products">
                <Button className="bg-primary text-primary-foreground glow-button">Browse All Products</Button>
              </Link>
            </motion.div>
          ) : (
            <motion.div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
              variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
              {preorders.map((p) => (
                <motion.div key={p.id} variants={fadeUp} className="group bg-card border border-border rounded-xl overflow-hidden card-hover flex flex-col">
                  <Link to={`/products/${p.id}`} className="block relative h-40 overflow-hidden bg-muted shrink-0">
                    <LazyImage src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-2 left-2">
                      <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" /> PRE-ORDER
                      </span>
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
                    <p className="text-[10px] text-primary font-semibold uppercase tracking-widest truncate">{p.category} · {p.brand}</p>
                    <Link to={`/products/${p.id}`}><h3 className="font-semibold text-xs leading-snug line-clamp-2 hover:text-primary transition-colors">{p.name}</h3></Link>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => <Star key={i} className={`w-2 h-2 shrink-0 ${i < Math.floor(p.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
                    </div>
                    {p.variants?.length ? <CardVariants variants={p.variants} /> : null}
                    <div className="mt-auto pt-1">
                      <span className="text-xs font-black text-primary">KES {p.price.toLocaleString()}</span>
                      {p.originalPrice && <span className="text-[9px] text-muted-foreground line-through ml-1.5">KES {p.originalPrice.toLocaleString()}</span>}
                      <span className="text-[9px] text-green-400 font-semibold ml-1.5">{content.preorderDiscountLabel}</span>
                    </div>
                    <div className="flex gap-1 pt-0.5">
                      <button onClick={() => setReserveProduct(p)}
                        className="flex-1 h-7 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold transition-colors flex items-center justify-center gap-1 min-w-0">
                        <Clock className="w-2.5 h-2.5 shrink-0" /><span className="truncate">Reserve</span>
                      </button>
                      <Link to={`/products/${p.id}`}
                        className="h-7 px-2 shrink-0 rounded-md bg-muted border border-border flex items-center justify-center text-[10px] font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                        View
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Modals */}
      <AnimatePresence>
        {reserveProduct && (
          <PreOrderReserveModal
            product={reserveProduct}
            onClose={() => setReserveProduct(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
