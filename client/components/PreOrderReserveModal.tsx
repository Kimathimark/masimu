import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Loader2, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/context/AdminContext";
import { notifyAdmin } from "@/lib/notifyAdmin";
import type { Product } from "@/lib/products";

interface Props {
  product: Product;
  onClose: () => void;
}

export default function PreOrderReserveModal({ product, onClose }: Props) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));

    // Add to cart
    addItem({ id: product.id, name: product.name, price: product.price, image: product.image, category: product.category, isPreorder: true });

    // Notify admin
    notifyAdmin({
      type: "preorder",
      productName: product.name,
      productImage: product.image,
      customerName: name || undefined,
      customerPhone: phone,
      price: product.price,
    });

    // Open WhatsApp with confirmation message
    const msg = `Hi! I'd like to pre-order *${product.name}* — KES ${product.price.toLocaleString()}.\n\nName: ${name || "Customer"}\nPhone: ${phone}\n\nPlease confirm my reservation and notify me when it ships. 🙏`;
    window.open(`https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank");

    setLoading(false);
    setDone(true);
    toast({ title: "Pre-order reserved! 🎉", description: `We'll notify ${phone} when ${product.name} ships.` });
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
        initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-600/20 flex items-center justify-center">
              <Phone className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <p className="text-sm font-bold">Reserve Your Unit</p>
              <p className="text-[10px] text-muted-foreground">We'll notify you when it ships</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center hover:bg-muted/80">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5">
              {/* Product summary */}
              <div className="flex gap-3 mb-5 p-3 bg-muted/40 rounded-xl border border-border/50">
                <img src={product.image} alt={product.name} className="w-14 h-14 rounded-xl object-cover border border-border shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold line-clamp-2 leading-snug">{product.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{product.brand} · {product.category}</p>
                  <p className="font-display font-black text-primary text-sm mt-1">KES {product.price.toLocaleString()}</p>
                </div>
              </div>

              <form onSubmit={handleReserve} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Your Name</label>
                  <Input placeholder="e.g. John Kamau" value={name} onChange={(e) => setName(e.target.value)} className="bg-muted border-0" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Phone / WhatsApp <span className="text-red-400">*</span></label>
                  <Input placeholder="e.g. 0712 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} required className="bg-muted border-0" />
                  <p className="text-[10px] text-muted-foreground mt-1">You'll receive a WhatsApp confirmation and shipping notification on this number.</p>
                </div>
                <Button type="submit" disabled={loading || !phone.trim()} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold h-11">
                  {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Reserving...</> : "Confirm Reservation via WhatsApp"}
                </Button>
              </form>
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 text-center space-y-4">
              <motion.div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto"
                animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.5 }}>
                <Check className="w-8 h-8 text-green-400" />
              </motion.div>
              <div>
                <p className="font-bold text-lg">You're reserved!</p>
                <p className="text-sm text-muted-foreground mt-1">
                  A WhatsApp confirmation has been sent. We'll notify <span className="text-primary font-semibold">{phone}</span> when <span className="font-semibold">{product.name}</span> is ready to ship.
                </p>
              </div>
              <Button onClick={onClose} className="w-full bg-primary text-primary-foreground">Done</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
