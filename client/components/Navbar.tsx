import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Search, User, LogOut, ChevronDown, Menu, X, Heart, Package, GitCompare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useAdmin } from "@/context/AdminContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";


export default function Navbar() {
  const { getItemCount } = useCart();
  const { user, logout, setShowAuthModal } = useAuth();
  const { content } = useAdmin();
  const { count: wishlistCount } = useWishlist();
  const { compareList } = useCompare();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const cartCount = getItemCount();

  const navLinks = content.navLinks?.length ? content.navLinks : [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/products" },
    { label: "Ex-Used", href: "/ex-used", badge: "♻" },
    { label: "Pre-Orders", href: "/preorders" },
    { label: "Deals", href: "/deals" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setMobileOpen(false);
    }
  };

  return (
    <>
      {/* Promo ticker */}
      <div className="bg-primary text-primary-foreground text-xs py-1.5 overflow-hidden font-medium w-full">
        <div className="flex ticker-track whitespace-nowrap">
          {[...Array(2)].map((_, i) => (
            <span key={i} className="flex items-center gap-10 px-4">
              {content.tickerMessages.map((msg, j) => (
                <span key={j}>{msg}</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src={content.logoUrl || "/logo.jpg"} alt="Home of Electronics" className="w-10 h-10 rounded-xl object-cover" />
            <div className="hidden sm:block">
              <span className="font-black text-sm leading-tight block">Home of Electronics</span>
              <span className="text-[10px] text-primary font-semibold tracking-wider uppercase">Appliance Dealership at its Finest</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ label, href, badge }) => (
              <Link key={href} to={href}
                className={`relative px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                  location.pathname === href ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {label}
                {badge && <span className="text-[10px]">{badge}</span>}
                {href === "/ex-used" && location.pathname !== href && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                )}
              </Link>
            ))}
          </nav>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden lg:flex relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-9 h-9 bg-muted border-0 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Compare */}
            {compareList.length > 0 && (
              <div className="relative p-2 hover:bg-muted rounded-lg transition-colors">
                <GitCompare className="w-5 h-5 text-primary" />
                <motion.span key={compareList.length} initial={{ scale: 1.5 }} animate={{ scale: 1 }}
                  className="absolute top-0.5 right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[9px] rounded-full flex items-center justify-center font-bold">
                  {compareList.length}
                </motion.span>
              </div>
            )}

            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 hover:bg-muted rounded-lg transition-colors">
              <Heart className="w-5 h-5 text-muted-foreground" />
              {wishlistCount() > 0 && (
                <motion.span key={wishlistCount()} initial={{ scale: 1.5 }} animate={{ scale: 1 }}
                  className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                  {wishlistCount()}
                </motion.span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2 hover:bg-muted rounded-lg transition-colors">
              <ShoppingCart className="w-5 h-5 text-muted-foreground" />
              {cartCount > 0 && (
                <motion.span key={cartCount} initial={{ scale: 1.5 }} animate={{ scale: 1 }}
                  className="absolute top-0.5 right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[9px] rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </motion.span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 px-2 py-1.5 hover:bg-muted rounded-lg transition-colors">
                  <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">{user.name[0].toUpperCase()}</span>
                  </div>
                  <span className="hidden sm:block text-sm font-medium max-w-[80px] truncate">{user.name}</span>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div className="absolute right-0 top-full mt-1 w-44 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50"
                      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                      <div className="px-3 py-2 border-b border-border">
                        <p className="text-xs font-semibold truncate">{user.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                      </div>
                      <Link to="/orders" onClick={() => setUserMenuOpen(false)}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                        <Package className="w-4 h-4" /> Order History
                      </Link>
                      <Link to="/wishlist" onClick={() => setUserMenuOpen(false)}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                        <Heart className="w-4 h-4" /> Wishlist
                      </Link>
                      <button onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border-t border-border">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Button size="sm" onClick={() => setShowAuthModal(true)}
                className="hidden sm:flex bg-primary text-primary-foreground hover:bg-primary/90 glow-button gap-1.5">
                <User className="w-3.5 h-3.5" /> Sign In
              </Button>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div className="md:hidden border-t border-border bg-background"
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <div className="container mx-auto px-4 py-3 space-y-1">
                <form onSubmit={handleSearch} className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    className="pl-9 bg-muted border-0"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </form>
                {navLinks.map(({ label, href, badge }) => (
                  <Link key={href} to={href} onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === href ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}>
                    {label}
                    {badge && <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-bold">{badge} Ex-Used</span>}
                  </Link>
                ))}
                {!user && (
                  <Button onClick={() => { setShowAuthModal(true); setMobileOpen(false); }}
                    className="w-full mt-2 bg-primary text-primary-foreground glow-button">
                    Sign In / Sign Up
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
