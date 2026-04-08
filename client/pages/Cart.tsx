import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { Trash2, Plus, Minus, ArrowLeft } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";

export default function Cart() {
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCart();
  const { content } = useAdmin();

  const subtotal = getTotal();
  const shipping = subtotal >= content.cartFreeShippingThreshold ? 0 : content.cartShippingFee;
  const total = subtotal + shipping;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Link to="/" className="text-xl font-bold text-foreground hover:text-primary transition">
            Home of Electronics
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-16">
        <div className="mb-8">
          <Link to="/products" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition mb-4">
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
          <h1 className="text-4xl font-bold text-foreground">Shopping Cart</h1>
        </div>

        {items.length === 0 ? (
          <motion.div
            className="text-center py-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Cart is Empty</h2>
            <p className="text-muted-foreground mb-8">Add some products to get started</p>
            <Link to="/products">
              <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                Start Shopping
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <motion.div
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    className="flex gap-4 p-4 bg-card rounded-xl border border-border hover-lift"
                    variants={itemVariants}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">{item.category}</p>
                      <p className="text-lg font-bold text-primary mt-2">KES {(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end gap-4">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 hover:bg-destructive/20 rounded-lg transition"
                      >
                        <Trash2 className="w-5 h-5 text-destructive" />
                      </button>
                      <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-background rounded transition"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-background rounded transition"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <motion.button
                onClick={clearCart}
                className="mt-8 text-destructive hover:text-destructive/80 transition text-sm font-semibold"
                whileHover={{ scale: 1.05 }}
              >
                Clear Cart
              </motion.button>
            </div>

            {/* Order Summary */}
            <motion.div
              className="lg:col-span-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="bg-card rounded-xl border border-border p-6 space-y-4 sticky top-24">
                <h2 className="text-xl font-bold text-foreground">Order Summary</h2>

                <div className="space-y-2 py-4 border-y border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">KES {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-foreground">
                      {shipping === 0 ? <span className="text-green-400 font-semibold">FREE</span> : `KES ${shipping.toLocaleString()}`}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4">
                  <span className="text-lg font-bold text-foreground">Total</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    KES {total.toLocaleString()}
                  </span>
                </div>

                <Link to="/checkout" className="w-full block">
                  <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 glow-button">
                    Proceed to Checkout
                  </Button>
                </Link>

                <Link to="/products">
                  <Button variant="outline" className="w-full">Continue Shopping</Button>
                </Link>

                <div className="pt-4 space-y-2">
                  <p className="text-xs text-muted-foreground text-center">
                    {content.cartFreeShippingLabel}
                  </p>
                  <div className="flex gap-2 justify-center">
                    <div className="px-2 py-1 bg-green-500/20 rounded text-xs font-semibold text-green-400">M-Pesa</div>
                    <div className="px-2 py-1 bg-[#25D366]/20 rounded text-xs font-semibold text-[#25D366]">WhatsApp</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
