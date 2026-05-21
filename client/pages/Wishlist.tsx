import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/context/AdminContext";
import Navbar from "@/components/Navbar";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function Wishlist() {
  const { items, toggle } = useWishlist();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { content } = useAdmin();

  const moveToCart = (item: typeof items[0]) => {
    addItem({ id: item.id, name: item.name, price: item.price, originalPrice: item.originalPrice, image: item.image, category: item.category });
    toggle(item);
    toast({ title: "Moved to cart ✓", description: item.name });
  };

  const waLink = (item: typeof items[0]) =>
    `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(`Hi! Interested in *${item.name}* — KES ${item.price.toLocaleString()}. Available?`)}`;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-red-500/15 flex items-center justify-center">
            <Heart className="w-4.5 h-4.5 text-red-400 fill-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black">{content.wishlistTitle || "Wishlist"}</h1>
            <p className="text-xs text-muted-foreground">{items.length} saved item{items.length !== 1 ? "s" : ""}</p>
          </div>
        </div>

        {items.length === 0 ? (
          <motion.div className="text-center py-24" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-5">
              <Heart className="w-9 h-9 text-red-400" />
            </div>
            <h2 className="text-xl font-bold mb-2">{content.wishlistEmptyTitle || "Nothing saved yet"}</h2>
            <p className="text-muted-foreground text-sm mb-6">{content.wishlistEmptyText || "Tap the heart icon on any product to save it here."}</p>
            <Link to="/products">
              <Button className="bg-primary text-primary-foreground glow-button">Browse Products</Button>
            </Link>
          </motion.div>
        ) : (
          <motion.div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3"
            variants={stagger} initial="hidden" animate="show">
            {items.map((item) => (
              <motion.div key={item.id} variants={fadeUp}
                className="bg-card border border-border rounded-2xl overflow-hidden group">
                <Link to={`/products/${item.id}`} className="block relative h-36 overflow-hidden bg-muted">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </Link>
                <div className="p-3 space-y-2">
                  <p className="text-[10px] text-primary font-semibold uppercase tracking-widest">{item.category}</p>
                  <Link to={`/products/${item.id}`}>
                    <h3 className="font-semibold text-sm line-clamp-2 hover:text-primary transition-colors">{item.name}</h3>
                  </Link>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-black text-sm">KES {item.price.toLocaleString()}</span>
                    {item.originalPrice && (
                      <span className="text-[10px] text-muted-foreground line-through">KES {item.originalPrice.toLocaleString()}</span>
                    )}
                  </div>
                  <div className="flex gap-1.5 pt-0.5">
                    <Button onClick={() => moveToCart(item)}
                      className="flex-1 h-8 text-xs font-semibold bg-primary text-primary-foreground glow-button">
                      <ShoppingCart className="w-3 h-3 mr-1" /> Add to Cart
                    </Button>
                    <a href={waLink(item)} target="_blank" rel="noopener noreferrer"
                      className="w-8 h-8 rounded-md bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center hover:bg-[#25D366]/20 transition-colors">
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    </a>
                    <button onClick={() => toggle(item)}
                      className="w-8 h-8 rounded-md bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-colors">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
