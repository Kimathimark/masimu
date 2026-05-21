import { useState } from "react";
import { useAdmin } from "@/context/AdminContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { LogOut, ShieldCheck, Settings, Home, Tag, Package, Truck, Link2, ShoppingBag, ExternalLink, Menu, X, ChevronRight, Bell, Video, Zap } from "lucide-react";
import { GeneralTab, HeroTab, DealsTab, PreordersTab, ShippingTab, FooterTab, ExUsedTab, PagesTab, PhoneVideosTab, FeaturesTab } from "@/components/AdminTabs";
import { ProductsTab, PreOrdersProductTab } from "@/components/AdminProducts";
import { NotificationsTab } from "@/components/AdminNotifications";
import { useNotifications } from "@/context/NotificationsContext";

/* ── Login ─────────────────────────────────────────────────────────────────── */
function AdminLogin() {
  const { adminLogin } = useAdmin();
  const { toast } = useToast();
  const [pw, setPw] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminLogin(pw)) toast({ title: "Wrong password", variant: "destructive" });
  };
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(hsl(38 91% 55%) 1px, transparent 1px), linear-gradient(90deg, hsl(38 91% 55%) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <div className="relative w-full max-w-[380px]">
        {/* Glow */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative bg-[#111118] border border-white/8 rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-4 shadow-lg" style={{ boxShadow: "0 0 32px hsl(38 91% 55% / 0.4)" }}>
              <ShieldCheck className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">Welcome back</h1>
            <p className="text-sm text-white/40 mt-1">Home of Electronics · Admin</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/50 uppercase tracking-widest">Password</label>
              <input type="password" placeholder="••••••••" value={pw} onChange={(e) => setPw(e.target.value)} required
                className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-sm outline-none focus:border-primary/60 focus:bg-white/8 transition-all placeholder:text-white/20" />
            </div>
            <button type="submit"
              className="w-full h-12 bg-primary text-black font-bold rounded-xl text-sm transition-all hover:bg-primary/90 hover:shadow-lg"
              style={{ boxShadow: "0 0 20px hsl(38 91% 55% / 0.3)" }}>
              Sign In
            </button>
          </form>
          <p className="text-center text-xs text-white/30 mt-5">
            Default password: <code className="text-primary/80 font-mono">admin123</code>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Nav config ─────────────────────────────────────────────────────────────── */
const NAV = [
  { id: "general",          label: "General",         icon: Settings,    desc: "Logo · WhatsApp · Ticker · Password" },
  { id: "features",         label: "Features",        icon: Zap,         desc: "Toggle animations, compare, wishlist & more" },
  { id: "home",             label: "Home Page",       icon: Home,        desc: "Hero · Banner · Newsletter" },
  { id: "deals",            label: "Deals",           icon: Tag,         desc: "Hero · Countdown · Filters" },
  { id: "preorders",        label: "Pre-Orders",      icon: Package,     desc: "Hero · Benefits · Labels" },
  { id: "preorderproducts", label: "Pre-Order Items", icon: Package,     desc: "Manage pre-order products" },
  { id: "exused",           label: "Ex-Used",         icon: ShoppingBag, desc: "Hero · Grade descriptions" },
  { id: "pages",            label: "Pages",           icon: Link2,       desc: "Products · Wishlist · Orders text" },
  { id: "shipping",         label: "Shipping",        icon: Truck,       desc: "Cart · Checkout · Delivery" },
  { id: "footer",           label: "Footer",          icon: Link2,       desc: "Links · Branding · Copyright" },
  { id: "products",         label: "Products",        icon: ShoppingBag, desc: "Add · Edit · Delete" },
  { id: "notifications",    label: "Notifications",   icon: Bell,        desc: "Cart adds · Pre-order reservations" },
  { id: "phonevideos",      label: "Phone Videos",    icon: Video,       desc: "Homepage video section · YouTube embeds" },
] as const;
type TabId = typeof NAV[number]["id"];

/* ── Main Admin ─────────────────────────────────────────────────────────────── */
export default function Admin() {
  const { isAdmin, adminLogout, content } = useAdmin();
  const { unreadCount } = useNotifications();
  const [tab, setTab] = useState<TabId>("general");
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isAdmin) return <AdminLogin />;

  const productCount = content.products.length || "Default";
  const active = NAV.find(n => n.id === tab)!;

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0" style={{ boxShadow: "0 0 16px hsl(38 91% 55% / 0.35)" }}>
            <ShieldCheck className="w-4.5 h-4.5 text-black" />
          </div>
          <div>
            <p className="text-sm font-black leading-none tracking-tight">Admin Panel</p>
            <p className="text-[10px] text-white/35 mt-0.5 font-medium">Home of Electronics</p>
          </div>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[9px] font-bold text-white/25 uppercase tracking-widest px-3 mb-2">Navigation</p>
        {NAV.map(({ id, label, icon: Icon, desc }) => {
          const isActive = tab === id;
          return (
            <button key={id} onClick={() => { setTab(id); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group relative ${
                isActive ? "bg-primary/15 text-primary" : "text-white/50 hover:text-white hover:bg-white/5"
              }`}>
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-full" />}
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : "text-white/30 group-hover:text-white/60"}`} />
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-semibold leading-none ${isActive ? "text-primary" : ""}`}>{label}</p>
                <p className="text-[10px] text-white/25 mt-0.5 truncate">{desc}</p>
              </div>
              {id === "notifications" && unreadCount() > 0 && (
                <span className="w-4 h-4 rounded-full bg-primary text-black text-[9px] font-black flex items-center justify-center shrink-0">
                  {unreadCount() > 9 ? "9+" : unreadCount()}
                </span>
              )}
              {isActive && id !== "notifications" && <ChevronRight className="w-3 h-3 text-primary/60 shrink-0" />}
            </button>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pb-4 pt-3 border-t border-white/6 space-y-1">
        <a href="/" target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-white/40 hover:text-primary hover:bg-primary/8 transition-all">
          <ExternalLink className="w-3.5 h-3.5" /> View Live Site
        </a>
        <button onClick={adminLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-white/40 hover:text-red-400 hover:bg-red-500/8 transition-all">
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex text-white">

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 shrink-0 border-r border-white/6 bg-[#0d0d14] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-56 bg-[#0d0d14] border-r border-white/6 flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
              <p className="text-sm font-black">Admin Panel</p>
              <button onClick={() => setMobileOpen(false)} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-40 bg-[#0a0a0f]/95 backdrop-blur border-b border-white/6 h-14 px-4 lg:px-6 flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            <Menu className="w-4 h-4" />
          </button>
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-white/30 text-xs font-medium hidden sm:block">Admin</span>
            <ChevronRight className="w-3 h-3 text-white/20 hidden sm:block" />
            <span className="text-sm font-bold truncate">{active.label}</span>
          </div>
          {/* Right */}
          <div className="flex items-center gap-2">
            <span className="hidden md:flex items-center gap-1.5 bg-white/5 border border-white/8 rounded-lg px-3 py-1.5 text-xs font-semibold text-white/50">
              <ShoppingBag className="w-3 h-3" /> {productCount} products
            </span>
            {unreadCount() > 0 && (
              <button onClick={() => setTab("notifications")}
                className="relative flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary rounded-lg px-3 py-1.5 text-xs font-bold hover:bg-primary/20 transition-colors">
                <Bell className="w-3 h-3" />
                <span>{unreadCount()} new</span>
              </button>
            )}
            <a href="/" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary rounded-lg px-3 py-1.5 text-xs font-bold hover:bg-primary/20 transition-colors">
              <ExternalLink className="w-3 h-3" /> Live Site
            </a>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-4 lg:px-8 py-7 max-w-3xl w-full mx-auto">
          {/* Page title */}
          <div className="mb-6">
            <h2 className="text-xl font-black tracking-tight">{active.label}</h2>
            <p className="text-xs text-white/35 mt-0.5">{active.desc}</p>
          </div>
          {tab === "general"            && <GeneralTab />}
          {tab === "features"           && <FeaturesTab />}
          {tab === "home"              && <HeroTab />}
          {tab === "deals"             && <DealsTab />}
          {tab === "preorders"         && <PreordersTab />}
          {tab === "preorderproducts"  && <PreOrdersProductTab />}
          {tab === "exused"            && <ExUsedTab />}
          {tab === "pages"             && <PagesTab />}
          {tab === "shipping"          && <ShippingTab />}
          {tab === "footer"            && <FooterTab />}
          {tab === "products"          && <ProductsTab />}
          {tab === "notifications"     && <NotificationsTab />}
          {tab === "phonevideos"       && <PhoneVideosTab />}
        </main>
      </div>
    </div>
  );
}
