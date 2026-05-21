import React, { createContext, useContext, useState, ReactNode } from "react";
import { Product, allProducts as defaultProducts } from "@/lib/products";

export interface HeroStat { value: string; label: string; }
export interface FooterLink { label: string; href: string; }
export interface FooterSection { title: string; links: FooterLink[]; }
export interface PreorderBenefit { title: string; desc: string; }
export interface HeroVideo { type: "youtube" | "tiktok" | "image"; url: string; }
export interface PhoneVideo { id: string; title: string; subtitle: string; tag: string; youtubeId: string; }

export interface SiteContent {
  // ── General ──
  logoUrl: string;
  whatsappNumber: string;
  whatsappFloatingEnabled: boolean;
  whatsappFloatingText: string;
  adminPassword: string;
  tickerMessages: string[];
  brands: string[];
  // ── Home ──
  heroBadge: string;
  heroHeadline: string[];
  heroSubtitle: string;
  heroVideoId: string;
  heroMediaType: "youtube" | "tiktok" | "image";
  heroMediaUrl: string;
  heroVideos: HeroVideo[];
  heroStats: HeroStat[];
  bannerLabel: string;
  bannerHeadline: string;
  bannerCta: string;
  flashSaleTitle: string;
  featuredTitle: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  // ── Deals ──
  dealsHeroTitle: string[];
  dealsHeroSubtitle: string;
  dealsBadgeText: string;
  dealsCountdownLabel: string;
  dealsCountdown: string[];
  // ── Pre-Orders ──
  preorderBadge: string;
  preorderTitle: string[];
  preorderSubtitle: string;
  preorderBenefits: PreorderBenefit[];
  preorderSectionTitle: string;
  preorderDiscountLabel: string;
  // ── Ex-Used ──
  exUsedBadge: string;
  exUsedTitle: string;
  exUsedSubtitle: string;
  exUsedGradeALabel: string;
  exUsedGradeADesc: string;
  exUsedGradeBLabel: string;
  exUsedGradeBDesc: string;
  exUsedGradeCLabel: string;
  exUsedGradeCDesc: string;
  // ── Products page ──
  productsTitle: string;
  productsSubtitle: string;
  // ── Cart ──
  cartFreeShippingThreshold: number;
  cartShippingFee: number;
  cartFreeShippingLabel: string;
  // ── Checkout ──
  checkoutWhatsappNumber: string;
  checkoutShippingFreeThreshold: number;
  checkoutShippingFee: number;
  checkoutDeliveryDays: string;
  // ── Wishlist ──
  wishlistTitle: string;
  wishlistEmptyTitle: string;
  wishlistEmptyText: string;
  // ── Orders ──
  ordersTitle: string;
  ordersEmptyTitle: string;
  ordersEmptyText: string;
  // ── Footer ──
  footerBrand: string;
  footerTagline: string;
  footerEstablished: string;
  footerSections: FooterSection[];
  footerCopyright: string;
  // ── Phone Videos ──
  phoneVideos: PhoneVideo[];
  // ── Products ──
  products: import("@/lib/products").Product[];
  // ── Feature Flags ──
  featureAnimations: boolean;
  featureCompare: boolean;
  featureWishlist: boolean;
  featureNewsletter: boolean;
  featureTicker: boolean;
  featureFlashSale: boolean;
  featureFeatured: boolean;
  featureWhatsAppCards: boolean;
  featurePreorderBanner: boolean;
  featureAccessories: boolean;
  featureDealsViewToggle: boolean;
  featureExUsedConditionBadge: boolean;
  // ── Trust Badges (product detail) ──
  trustBadge1Icon: string;
  trustBadge1Label: string;
  trustBadge2Icon: string;
  trustBadge2Label: string;
  trustBadge3Icon: string;
  trustBadge3Label: string;
  // ── Cart page ──
  cartTitle: string;
  cartEmptyTitle: string;
  cartEmptyText: string;
  // ── Site theme ──
  primaryColor: string;
  // ── Nav links ──
  navLinks: { label: string; href: string; badge?: string }[];
}

const defaultContent: SiteContent = {
  logoUrl: "/logo.jpg",
  whatsappNumber: "254700000000",
  whatsappFloatingEnabled: true,
  whatsappFloatingText: "Chat with us",
  adminPassword: "admin123",
  tickerMessages: [
    "🚀 Free delivery on orders over KES 5,000",
    "⚡ Flash Sale — Up to 30% OFF selected items",
    "📱 Pay with M-Pesa — instant STK push",
    "💬 WhatsApp support 24/7 — 0700 000 000",
    "🎁 Pre-order now and save 10% extra",
    "🏠 Home of Electronics — Est. 2018",
  ],
  brands: ["Samsung", "Apple", "Sony", "LG", "Xiaomi", "Tecno", "Infinix", "HP", "Dell", "JBL"],
  heroBadge: "Kenya's #1 Electronics Store · Est. 2018",
  heroHeadline: ["Appliance", "Dealership", "at its Finest."],
  heroSubtitle: "Premium gadgets, M-Pesa checkout, same-day Nairobi delivery.",
  heroVideoId: "aUjBvuUdkhg",
  heroMediaType: "youtube",
  heroMediaUrl: "",
  heroVideos: [
    { type: "youtube", url: "aUjBvuUdkhg" },
  ],
  heroStats: [
    { value: "12K+", label: "Customers" },
    { value: "500+", label: "Products" },
    { value: "4.9★", label: "Rating" },
  ],
  bannerLabel: "Limited Time",
  bannerHeadline: "Up to 30% OFF — Ends Sunday",
  bannerCta: "Grab Deal",
  flashSaleTitle: "Flash Sale",
  featuredTitle: "Featured Products",
  newsletterTitle: "Get Exclusive Deals",
  newsletterSubtitle: "Flash sales, pre-order alerts, and exclusive offers — straight to your inbox.",
  dealsHeroTitle: ["Today's", "Best Deals"],
  dealsHeroSubtitle: "Massive savings on premium electronics. Updated daily by our team.",
  dealsBadgeText: "Flash Deals — Limited Stock",
  dealsCountdownLabel: "Deals reset in:",
  dealsCountdown: ["08", "42", "17"],
  preorderBadge: "Reserve Before They Launch",
  preorderTitle: ["Pre-Order", "Upcoming Drops"],
  preorderSubtitle: "Be first in line. Reserve the latest unreleased devices and save 10% off launch price.",
  preorderBenefits: [
    { title: "10% Off Launch Price", desc: "Pre-order discount applied automatically" },
    { title: "Priority Notification", desc: "First to know when your device ships" },
    { title: "Guaranteed Stock", desc: "Your unit is reserved — no missing out" },
  ],
  preorderSectionTitle: "Available Pre-Orders",
  preorderDiscountLabel: "10% pre-order discount",
  exUsedBadge: "Certified Ex-Used Devices",
  exUsedTitle: "Premium Phones, Unbeatable Prices.",
  exUsedSubtitle: "Every device is inspected, graded, and tested. Save up to 60% vs new — backed by our quality guarantee.",
  exUsedGradeALabel: "Excellent",
  exUsedGradeADesc: "Looks and works like new. Minimal to no signs of use.",
  exUsedGradeBLabel: "Good",
  exUsedGradeBDesc: "Light cosmetic wear. Fully functional. Battery health 80%+.",
  exUsedGradeCLabel: "Fair",
  exUsedGradeCDesc: "Visible wear. Fully functional. Best value pick.",
  productsTitle: "All Products",
  productsSubtitle: "Browse our full catalogue of premium electronics.",
  cartFreeShippingThreshold: 5000,
  cartShippingFee: 200,
  cartFreeShippingLabel: "Free shipping on orders over KES 5,000",
  checkoutWhatsappNumber: "254700000000",
  checkoutShippingFreeThreshold: 5000,
  checkoutShippingFee: 200,
  checkoutDeliveryDays: "2–4 Business Days",
  wishlistTitle: "Wishlist",
  wishlistEmptyTitle: "Nothing saved yet",
  wishlistEmptyText: "Tap the heart icon on any product to save it here.",
  ordersTitle: "Order History",
  ordersEmptyTitle: "No orders yet",
  ordersEmptyText: "Your completed orders will appear here.",
  footerBrand: "Home of Electronics",
  footerTagline: "Appliance Dealership at its Finest",
  footerEstablished: "Est. 2018 · Nairobi, Kenya",
  footerSections: [
    { title: "Shop", links: [{ label: "All Products", href: "/products" }, { label: "Pre-Orders", href: "/preorders" }, { label: "Deals", href: "/deals" }] },
    { title: "Support", links: [{ label: "WhatsApp Us", href: "https://wa.me/254700000000" }, { label: "FAQs", href: "#" }, { label: "Returns", href: "#" }] },
    { title: "Legal", links: [{ label: "Privacy Policy", href: "#" }, { label: "Terms", href: "#" }] },
  ],
  footerCopyright: "© 2026 Home of Electronics Kenya. All rights reserved.",
  phoneVideos: [
    { id: "pv1", title: "Samsung Galaxy S24 Ultra", subtitle: "200MP Camera · AI Features · Titanium Build", tag: "🔥 Trending", youtubeId: "gM2N6-sOuOo" },
    { id: "pv2", title: "iPhone 15 Pro Max", subtitle: "Titanium Design · A17 Pro Chip · ProRes Video", tag: "⭐ Best Seller", youtubeId: "ZiP1l7jlIIA" },
    { id: "pv3", title: "Google Pixel 8 Pro", subtitle: "AI Photography · 7 Years Updates · Pure Android", tag: "🆕 New Drop", youtubeId: "by4SQFKgpAg" },
    { id: "pv4", title: "OnePlus 12", subtitle: "Hasselblad Camera · 100W Charging · Snapdragon 8 Gen 3", tag: "⚡ Flash Deal", youtubeId: "Rl5WBaRGBxo" },
  ],
  products: [],
  featureAnimations: true,
  featureCompare: true,
  featureWishlist: true,
  featureNewsletter: true,
  featureTicker: true,
  featureFlashSale: true,
  featureFeatured: true,
  featureWhatsAppCards: true,
  featurePreorderBanner: true,
  featureAccessories: true,
  featureDealsViewToggle: true,
  featureExUsedConditionBadge: true,
  trustBadge1Icon: "🚚",
  trustBadge1Label: "Express Shipping",
  trustBadge2Icon: "🛡️",
  trustBadge2Label: "2-Year Warranty",
  trustBadge3Icon: "📦",
  trustBadge3Label: "Easy Returns",
  cartTitle: "Shopping Cart",
  cartEmptyTitle: "Your cart is empty",
  cartEmptyText: "Browse our products and add something you love.",
  primaryColor: "",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/products" },
    { label: "Ex-Used", href: "/ex-used", badge: "♻" },
    { label: "Pre-Orders", href: "/preorders" },
    { label: "Deals", href: "/deals" },
  ],
};

interface AdminContextType {
  content: SiteContent;
  updateContent: (patch: Partial<SiteContent>) => void;
  isAdmin: boolean;
  adminLogin: (password: string) => boolean;
  adminLogout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const STORAGE_KEY = "hoe_site_content";
const ADMIN_SESSION_KEY = "hoe_admin_session";

function loadContent(): SiteContent {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...defaultContent, ...JSON.parse(stored) };
  } catch {}
  return defaultContent;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(loadContent);
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem(ADMIN_SESSION_KEY) === "true");

  const updateContent = (patch: Partial<SiteContent>) => {
    setContent((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  // Password is now read from content so admin can change it
  const adminLogin = (password: string) => {
    const correct = content.adminPassword || "admin123";
    if (password === correct) {
      setIsAdmin(true);
      localStorage.setItem(ADMIN_SESSION_KEY, "true");
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem(ADMIN_SESSION_KEY);
  };

  return (
    <AdminContext.Provider value={{ content, updateContent, isAdmin, adminLogin, adminLogout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}

export { defaultContent, defaultProducts };
