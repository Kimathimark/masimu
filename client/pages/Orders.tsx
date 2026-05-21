import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Package, MessageCircle, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrderHistory } from "@/context/OrderHistoryContext";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { useAdmin } from "@/context/AdminContext";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function Orders() {
  const { orders } = useOrderHistory();
  const { user, setShowAuthModal } = useAuth();
  const { content } = useAdmin();

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-24 text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5">
            <Package className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-xl font-bold mb-2">Sign in to view orders</h2>
          <p className="text-muted-foreground text-sm mb-6">Your order history is tied to your account.</p>
          <Button onClick={() => setShowAuthModal(true)} className="bg-primary text-primary-foreground glow-button px-8">
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
            <Package className="w-4.5 h-4.5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black">{content.ordersTitle || "Order History"}</h1>
            <p className="text-xs text-muted-foreground">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <motion.div className="text-center py-24" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="w-9 h-9 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">{content.ordersEmptyTitle || "No orders yet"}</h2>
            <p className="text-muted-foreground text-sm mb-6">{content.ordersEmptyText || "Your completed orders will appear here."}</p>
            <Link to="/products">
              <Button className="bg-primary text-primary-foreground glow-button">Start Shopping</Button>
            </Link>
          </motion.div>
        ) : (
          <motion.div className="space-y-4" variants={stagger} initial="hidden" animate="show">
            {orders.map((order) => (
              <motion.div key={order.orderId} variants={fadeUp}
                className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-border/60 bg-muted/20">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-primary">{order.orderId}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      order.status === "confirmed"
                        ? "bg-green-500/15 text-green-400 border border-green-500/25"
                        : "bg-orange-500/15 text-orange-400 border border-orange-500/25"
                    }`}>
                      {order.status === "confirmed" ? "✓ Confirmed" : "Pending"}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{new Date(order.date).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</p>
                    <p className="text-xs font-semibold flex items-center gap-1 justify-end mt-0.5">
                      {order.paymentMethod === "mpesa"
                        ? <><span className="w-3 h-3 rounded-full bg-green-600 inline-flex items-center justify-center text-[7px] font-black text-white">M</span> M-Pesa</>
                        : <><MessageCircle className="w-3 h-3 text-[#25D366]" /> WhatsApp</>}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3 space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover border border-border" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{item.name}</p>
                        <p className="text-[10px] text-muted-foreground">×{item.quantity}</p>
                      </div>
                      <span className="text-xs font-bold shrink-0">KES {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between px-5 py-3 border-t border-border/60 bg-muted/10">
                  <span className="text-xs text-muted-foreground">{order.items.reduce((s, i) => s + i.quantity, 0)} item{order.items.reduce((s, i) => s + i.quantity, 0) !== 1 ? "s" : ""}</span>
                  <span className="font-black text-sm text-primary">KES {order.total.toLocaleString()}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
