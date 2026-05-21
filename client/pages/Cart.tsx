import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";

export default function Cart() {
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCart();
  const { content } = useAdmin();

  const subtotal = getTotal();
  const shipping = subtotal >= content.cartFreeShippingThreshold ? 0 : content.cartShippingFee;
  const total = subtotal + shipping;
  const freeShippingLeft = content.cartFreeShippingThreshold - subtotal;
  const progress = Math.min((subtotal / content.cartFreeShippingThreshold) * 100, 100);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
            <ShoppingCart className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black">{content.cartTitle || "Shopping Cart"}</h1>
            <p className="text-xs text-muted-foreground">{items.length} item{items.length !== 1 ? "s" : ""}</p>
          </div>
        </div>

        {items.length === 0 ? (
          <motion.div className="text-center py-24" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5">
              <ShoppingCart className="w-9 h-9 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">{content.cartEmptyTitle || "Your cart is empty"}</h2>
            <p className="text-muted-foreground text-sm mb-6">{content.cartEmptyText || "Browse our products and add something you love."}</p>
            <Link to="/products">
              <Button className="bg-primary text-primary-foreground glow-button px-8">Start Shopping</Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Items */}
            <div className="lg:col-span-2 space-y-3">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div key={item.id}
                    layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                    className="flex gap-3 p-3 sm:p-4 bg-card border border-border rounded-2xl hover:border-primary/20 transition-colors">
                    <Link to={`/products/${item.id}`} className="shrink-0">
                      <img src={item.image} alt={item.name} className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border border-border" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-primary font-semibold uppercase tracking-widest">{item.category}</p>
                      <Link to={`/products/${item.id}`}>
                        <h3 className="font-semibold text-xs sm:text-sm leading-snug line-clamp-2 hover:text-primary transition-colors mt-0.5">{item.name}</h3>
                      </Link>
                      {item.isPreorder && <span className="text-[9px] bg-purple-500/20 text-purple-400 font-bold px-1.5 py-0.5 rounded-full">PRE-ORDER</span>}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="font-black text-sm">KES {(item.price * item.quantity).toLocaleString()}</span>
                        {item.originalPrice && <span className="text-[10px] text-muted-foreground line-through">KES {(item.originalPrice * item.quantity).toLocaleString()}</span>}
                      </div>
                      {/* Quantity controls inline on xs */}
                      <div className="flex items-center gap-2 mt-2 sm:hidden">
                        <div className="flex items-center gap-1 bg-muted rounded-xl p-1">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 rounded-lg hover:bg-background flex items-center justify-center transition-colors">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 rounded-lg hover:bg-background flex items-center justify-center transition-colors">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button onClick={() => removeItem(item.id)} className="w-7 h-7 rounded-lg bg-muted hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="hidden sm:flex flex-col items-end justify-between shrink-0">
                      <button onClick={() => removeItem(item.id)} className="w-7 h-7 rounded-lg bg-muted hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center gap-1 bg-muted rounded-xl p-1">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 rounded-lg hover:bg-background flex items-center justify-center transition-colors">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 rounded-lg hover:bg-background flex items-center justify-center transition-colors">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button onClick={clearCart} className="text-xs text-muted-foreground hover:text-red-400 transition-colors pt-1">
                Clear cart
              </button>
            </div>

            {/* Summary */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1">
              <div className="bg-card border border-border rounded-2xl p-5 space-y-4 sticky top-24">
                <h2 className="font-black text-base">Order Summary</h2>

                {/* Free shipping progress */}
                <div className="space-y-1.5">
                  {shipping === 0 ? (
                    <p className="text-xs text-green-400 font-semibold">🎉 You've unlocked free shipping!</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">Add <span className="text-primary font-bold">KES {freeShippingLeft.toLocaleString()}</span> more for free shipping</p>
                  )}
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div className="h-full bg-primary rounded-full" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.6 }} />
                  </div>
                </div>

                <div className="space-y-2 py-3 border-y border-border text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>KES {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{shipping === 0 ? <span className="text-green-400 font-bold">FREE</span> : `KES ${shipping.toLocaleString()}`}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="font-bold">Total</span>
                  <span className="text-2xl font-black gradient-text">KES {total.toLocaleString()}</span>
                </div>

                <Link to="/checkout" className="block">
                  <Button className="w-full h-11 font-bold glow-button bg-primary text-primary-foreground">
                    Checkout <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <Link to="/products">
                  <Button variant="outline" className="w-full h-9 text-sm">Continue Shopping</Button>
                </Link>

                <div className="flex gap-2 justify-center pt-1">
                  <div className="px-2.5 py-1 bg-green-500/10 border border-green-500/20 rounded-lg text-xs font-bold text-green-400">M-Pesa</div>
                  <div className="px-2.5 py-1 bg-[#25D366]/10 border border-[#25D366]/20 rounded-lg text-xs font-bold text-[#25D366]">WhatsApp</div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
