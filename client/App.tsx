import "./global.css";
import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { AdminProvider } from "@/context/AdminContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { OrderHistoryProvider } from "@/context/OrderHistoryContext";
import { NotificationsProvider } from "@/context/NotificationsContext";
import { CompareProvider } from "@/context/CompareContext";
import AuthModal from "@/components/AuthModal";
import CompareBar from "@/components/CompareBar";
import { lazy, Suspense, useEffect } from "react";
import { useAdmin } from "@/context/AdminContext";
import { MessageCircle } from "lucide-react";

// Lazy-load every page — only the home page JS ships on first load
const Index       = lazy(() => import("./pages/Index"));
const Products    = lazy(() => import("./pages/Products"));
const PreOrders   = lazy(() => import("./pages/PreOrders"));
const Deals       = lazy(() => import("./pages/Deals"));
const Cart        = lazy(() => import("./pages/Cart"));
const Checkout    = lazy(() => import("./pages/Checkout"));
const Admin       = lazy(() => import("./pages/Admin"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Wishlist    = lazy(() => import("./pages/Wishlist"));
const Orders      = lazy(() => import("./pages/Orders"));
const ExUsed      = lazy(() => import("./pages/ExUsed"));
const NotFound    = lazy(() => import("./pages/NotFound"));

function PageSkeleton() {
  return (
    <div className="min-h-screen bg-background animate-pulse">
      <div className="h-16 bg-card border-b border-border" />
      <div className="container mx-auto px-4 py-8 space-y-4">
        <div className="h-8 w-48 bg-muted rounded-xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-52 bg-muted rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Floating WhatsApp button — reads number & text from admin content
function WhatsAppFloat() {
  const { content } = useAdmin();
  if (!content.whatsappFloatingEnabled) return null;
  const href = `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(content.whatsappFloatingText || "Hi!")}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-4 z-50 flex items-center gap-2 bg-[#25D366] text-white rounded-full shadow-lg px-4 py-3 font-semibold text-sm hover:bg-[#20b858] transition-colors"
      style={{ boxShadow: "0 4px 24px rgba(37,211,102,0.4)" }}>
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline max-w-[140px] truncate">{content.whatsappFloatingText || "Chat with us"}</span>
    </a>
  );
}

// Apply feature flags to <body>
function FeatureFlagApplier() {
  const { content } = useAdmin();
  useEffect(() => {
    document.body.classList.toggle("no-animations", content.featureAnimations === false);
    // Apply custom primary color if set
    if (content.primaryColor) {
      document.documentElement.style.setProperty("--primary", content.primaryColor);
    } else {
      document.documentElement.style.removeProperty("--primary");
    }
  }, [content.featureAnimations, content.primaryColor]);
  return null;
}

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AdminProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <CompareProvider>
              <OrderHistoryProvider>
                <NotificationsProvider>
                <TooltipProvider>
                  <Toaster />
                  <Sonner />
                  <AuthModal />
                  <BrowserRouter>
                    <FeatureFlagApplier />
                    <CompareBar />
                    <WhatsAppFloat />
                    <Suspense fallback={<PageSkeleton />}>
                      <Routes>
                        <Route path="/" element={<Index />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/preorders" element={<PreOrders />} />
                        <Route path="/deals" element={<Deals />} />
                        <Route path="/ex-used" element={<ExUsed />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/admin" element={<Admin />} />
                        <Route path="/products/:id" element={<ProductDetail />} />
                        <Route path="/wishlist" element={<Wishlist />} />
                        <Route path="/orders" element={<Orders />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </BrowserRouter>
                </TooltipProvider>
                </NotificationsProvider>
              </OrderHistoryProvider>
            </CompareProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </AdminProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
