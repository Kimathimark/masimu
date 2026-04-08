import { useParams, useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { ShoppingCart, MessageCircle, Star, ArrowLeft, ChevronLeft, ChevronRight, Check, Truck, Shield, Package, ChevronDown, ChevronUp, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/context/WishlistContext";
import { allProducts as defaultProducts } from "@/lib/products";
import { useAdmin } from "@/context/AdminContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import Navbar from "@/components/Navbar";
import PreOrderReserveModal from "@/components/PreOrderReserveModal";

const TABS = ["Overview", "Specs", "FAQs"] as const;

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();

  const allProducts = content.products.length > 0 ? content.products : defaultProducts;
  const product = allProducts.find((p) => p.id === id);

  // Use admin-curated related products if set, otherwise fall back to same category
  const related = product
    ? product.relatedProductIds?.length
      ? product.relatedProductIds.map((rid) => allProducts.find((p) => p.id === rid)).filter(Boolean).slice(0, 4) as typeof allProducts
      : allProducts.filter((p) => p.id !== id && p.category === product.category).slice(0, 4)
    : [];

  const [imgIndex, setImgIndex] = useState(0);
  const [tab, setTab] = useState<typeof TABS[number]>("Overview");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [added, setAdded] = useState(false);
  const [showReserve, setShowReserve] = useState(false);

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

  const images = product.images?.length ? product.images : [product.image];
  const currency = product.currency || "KES";
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const addToCart = () => {
    addItem({ id: product.id, name: product.name, price: product.price, originalPrice: product.originalPrice, image: product.image, category: product.category, isPreorder: product.preorder });
    notifyAdmin({ type: product.preorder ? "preorder" : "cart", productName: product.name, productImage: product.image, price: product.price });
    toast({ title: product.preorder ? "Pre-order reserved!" : "Added to cart ✓", description: product.name });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWishlist = () => {
    const wasWishlisted = isWishlisted(product.id);
    toggleWishlist({ id: product.id, name: product.name, price: product.price, originalPrice: product.originalPrice, image: product.image, category: product.category });
    toast({ title: wasWishlisted ? "Removed from wishlist" : "Saved to wishlist ♥", description: product.name });
  };

  const waLink = `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! I'm interested in *${product.name}* — ${currency} ${product.price.toLocaleString()}. Is it available?`)}`;

  const handleWaClick = () => {
    toast({ title: "Opening WhatsApp...", description: `Enquiring about ${product.name}` });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-6 max-w-6xl">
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

        <div className="grid lg:grid-cols-2 gap-10">
          {/* ── LEFT: Image Gallery ── */}
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-muted aspect-square group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={imgIndex}
                  src={images[imgIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </AnimatePresence>

              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {discount && <span className="bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-lg">-{discount}%</span>}
                {product.badge === "HOT" && <span className="bg-orange-500 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-lg">🔥 HOT</span>}
                {product.badge === "NEW" && <span className="bg-blue-500 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-lg">NEW</span>}
                {product.preorder && <span className="bg-purple-600 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-lg">PRE-ORDER</span>}
              </div>

              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIndex((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setImgIndex((i) => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background">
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

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setImgIndex(i)}
                    className={`shrink-0 w-18 h-18 w-[72px] h-[72px] rounded-xl overflow-hidden border-2 transition-all ${i === imgIndex ? "border-primary scale-105" : "border-transparent opacity-60 hover:opacity-100"}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 mt-2">
              {[
                { icon: Truck, label: "Express Shipping" },
                { icon: Shield, label: "2-Year Warranty" },
                { icon: Package, label: "Easy Returns" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 bg-muted/40 rounded-xl py-3 border border-border/50">
                  <Icon className="w-4 h-4 text-primary" />
                  <span className="text-[10px] font-semibold text-center leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Info ── */}
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-primary uppercase tracking-widest">{product.brand}</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">{product.category}</span>
                {product.sku && <span className="text-xs text-muted-foreground ml-auto">SKU: {product.sku}</span>}
              </div>
              <h1 className="text-2xl md:text-3xl font-black leading-tight">{product.name}</h1>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                ))}
              </div>
              <span className="text-sm font-bold">{product.rating}</span>
              <span className="text-sm text-muted-foreground">{product.reviews.toLocaleString()} reviews</span>
            </div>

            {/* Price block */}
            <div className="bg-gradient-to-br from-muted/60 to-muted/20 rounded-2xl p-5 border border-border/50">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-4xl font-black tracking-tight">{currency} {product.price.toLocaleString()}</span>
                {product.originalPrice && (
                  <span className="text-xl text-muted-foreground line-through">{currency} {product.originalPrice.toLocaleString()}</span>
                )}
              </div>
              {product.originalPrice && (
                <p className="text-sm text-green-400 font-semibold mt-1">
                  You save {currency} {(product.originalPrice - product.price).toLocaleString()} ({discount}% OFF)
                </p>
              )}
              <div className="flex items-center gap-2 mt-3">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${product.inStock ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-orange-500/20 text-orange-400 border border-orange-500/30"}`}>
                  {product.inStock ? "✓ In Stock" : "⏳ Pre-Order"}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Key features */}
            {product.features?.length && (
              <ul className="space-y-2">
                {product.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* CTA */}
            <div className="flex gap-3 pt-1">
              {product.preorder ? (
                <Button onClick={() => setShowReserve(true)}
                  className="flex-1 h-12 font-bold text-sm bg-purple-600 hover:bg-purple-700 text-white">
                  <ShoppingCart className="w-4 h-4 mr-2" /> Reserve Now
                </Button>
              ) : (
                <Button onClick={addToCart}
                  className={`flex-1 h-12 font-bold text-sm transition-all ${added ? "bg-green-500 hover:bg-green-500" : "bg-primary text-primary-foreground"}`}>
                  {added ? <><Check className="w-4 h-4 mr-2" /> Added!</> : <><ShoppingCart className="w-4 h-4 mr-2" />Add to Cart</>}
                </Button>
              )}
              <button onClick={handleWishlist}
                className={`h-12 px-4 rounded-md border flex items-center gap-2 text-sm font-bold transition-colors ${isWishlisted(product.id) ? "bg-red-500/20 border-red-500/40 text-red-400" : "bg-muted border-border text-muted-foreground hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400"}`}>
                <Heart className={`w-4 h-4 ${isWishlisted(product.id) ? "fill-red-400" : ""}`} />
              </button>
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                onClick={handleWaClick}
                className="h-12 px-5 rounded-md bg-[#25D366]/10 border border-[#25D366]/30 flex items-center gap-2 text-sm font-bold text-[#25D366] hover:bg-[#25D366]/20 transition-colors">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="mt-12">
          <div className="flex gap-1 border-b border-border mb-6">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-5 py-2.5 text-sm font-semibold transition-all border-b-2 -mb-px ${tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                {t}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>

              {tab === "Overview" && (
                <div className="space-y-4">
                  {product.thingsToKnow?.length && (
                    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
                      <h3 className="font-bold mb-3 text-sm uppercase tracking-wide text-primary">Things To Know</h3>
                      <ul className="space-y-2">
                        {product.thingsToKnow.map((t, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="text-primary font-bold shrink-0">→</span> {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {product.features?.length && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {product.features.map((f, i) => (
                        <div key={i} className="flex items-start gap-3 bg-muted/30 rounded-xl p-4 border border-border/50">
                          <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm">{f}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "Specs" && (
                <div className="rounded-2xl border border-border overflow-hidden">
                  {(product.specs ?? []).length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-10">No specifications added yet.</p>
                  )}
                  {(product.specs ?? []).map((spec, i) => (
                    <div key={i} className={`flex gap-4 px-5 py-3.5 text-sm ${i % 2 === 0 ? "bg-muted/30" : "bg-background"}`}>
                      <span className="font-semibold text-muted-foreground w-44 shrink-0">{spec.label}</span>
                      <span className="flex-1">{spec.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {tab === "FAQs" && (
                <div className="space-y-2 max-w-2xl">
                  {(product.faqs ?? []).length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-10">No FAQs added yet.</p>
                  )}
                  {(product.faqs ?? []).map((faq, i) => (
                    <div key={i} className="border border-border rounded-xl overflow-hidden">
                      <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full flex items-center justify-between px-5 py-4 text-sm font-semibold text-left hover:bg-muted/30 transition-colors">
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

        {/* ── RELATED ── */}
        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-xl font-black mb-5">You Might Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => (
                <Link key={p.id} to={`/products/${p.id}`}
                  className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-colors">
                  <div className="relative h-40 overflow-hidden bg-muted">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    {p.badge && <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-[9px] font-bold px-1.5 py-0.5 rounded">{p.badge}</span>}
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold line-clamp-2 group-hover:text-primary transition-colors">{p.name}</p>
                    <p className="text-sm font-black mt-1">{p.currency || "KES"} {p.price.toLocaleString()}</p>
                    <span className="mt-2 inline-block w-full text-center text-[11px] font-bold py-1.5 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      View
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reserve modal for pre-order products */}
      <AnimatePresence>
        {showReserve && product.preorder && (
          <PreOrderReserveModal product={product} onClose={() => setShowReserve(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
