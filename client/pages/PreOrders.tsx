import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Bell, MessageCircle, Star, Zap, Heart, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { allProducts as defaultProducts } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";
import PreOrderReserveModal from "@/components/PreOrderReserveModal";
import PreOrderDetailDrawer from "@/components/PreOrderDetailDrawer";
import type { Product } from "@/lib/products";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } } };

export default function PreOrders() {
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const preorders = allProducts.filter((p) => p.preorder);

  const [reserveProduct, setReserveProduct] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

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
        <motion.div className="container mx-auto px-6 text-center relative z-10"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <Clock className="w-3.5 h-3.5" /> {content.preorderBadge}
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-black leading-tight mb-4">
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
        <div className="container mx-auto px-6">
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
        <div className="container mx-auto px-6">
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
            <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
              {preorders.map((p) => (
                <motion.div key={p.id} variants={fadeUp}
                  className="group bg-card border border-border rounded-2xl overflow-hidden card-hover relative"
                  whileHover={{ y: -6 }}>
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ boxShadow: "inset 0 0 0 1px hsl(38 91% 55% / 0.4)" }} />
                  <div className="relative h-64 overflow-hidden bg-muted">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                    <motion.div className="absolute top-3 left-3 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5"
                      animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                      <Clock className="w-3 h-3" /> PRE-ORDER
                    </motion.div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] text-primary font-semibold uppercase tracking-widest">{p.category} · {p.brand}</p>
                      <h3 className="font-display font-black text-lg text-white leading-tight">{p.name}</h3>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(p.rating) ? "fill-primary text-primary" : "text-muted"}`} />)}
                      <span className="text-xs text-muted-foreground ml-1">({p.reviews} reviews)</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-xl font-black text-primary">KES {p.price.toLocaleString()}</span>
                      <span className="text-xs text-green-400 font-semibold bg-green-500/10 px-2 py-0.5 rounded-full">{content.preorderDiscountLabel}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setReserveProduct(p)}
                        className="flex-1 h-10 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Reserve Now
                      </button>
                      <button onClick={() => setDetailProduct(p)}
                        className="h-10 px-3 rounded-lg bg-muted border border-border flex items-center gap-1.5 text-xs font-bold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button onClick={() => handleWishlist(p)}
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${isWishlisted(p.id) ? "bg-red-500/20 border-red-500/40" : "bg-muted border-border hover:bg-red-500/10 hover:border-red-500/30"}`}>
                        <Heart className={`w-4 h-4 ${isWishlisted(p.id) ? "fill-red-400 text-red-400" : "text-muted-foreground"}`} />
                      </button>
                      <a href={waLink(p)} target="_blank" rel="noopener noreferrer" onClick={() => handleWaClick(p)}
                        className="w-10 h-10 rounded-lg bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center hover:bg-[#25D366]/20 transition-colors">
                        <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      </a>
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
      <AnimatePresence>
        {detailProduct && (
          <PreOrderDetailDrawer
            product={detailProduct}
            onClose={() => setDetailProduct(null)}
            onReserve={() => setReserveProduct(detailProduct)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
