import React, { createContext, useContext, useState, ReactNode } from "react";
import { Product, allProducts as defaultProducts } from "@/lib/products";

export interface HeroStat { value: string; label: string; }
export interface FooterLink { label: string; href: string; }
export interface FooterSection { title: string; links: FooterLink[]; }
export interface PreorderBenefit { title: string; desc: string; }

export interface SiteContent {
  logoUrl: string;
  whatsappNumber: string;
  tickerMessages: string[];
  heroBadge: string;
  heroHeadline: string[];
  heroSubtitle: string;
  heroVideoId: string;
  heroStats: HeroStat[];
  bannerLabel: string;
  bannerHeadline: string;
  bannerCta: string;
  brands: string[];
  flashSaleTitle: string;
  featuredTitle: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  dealsHeroTitle: string[];
  dealsHeroSubtitle: string;
  dealsBadgeText: string;
  dealsCountdownLabel: string;
  dealsCountdown: string[];
  preorderBadge: string;
  preorderTitle: string[];
  preorderSubtitle: string;
  preorderBenefits: PreorderBenefit[];
  preorderSectionTitle: string;
  preorderDiscountLabel: string;
  productsTitle: string;
  productsSubtitle: string;
  cartFreeShippingThreshold: number;
  cartShippingFee: number;
  cartFreeShippingLabel: string;
  checkoutWhatsappNumber: string;
  checkoutShippingFreeThreshold: number;
  checkoutShippingFee: number;
  checkoutDeliveryDays: string;
  footerBrand: string;
  footerTagline: string;
  footerEstablished: string;
  footerSections: FooterSection[];
  footerCopyright: string;
  products: Product[];
}

const defaultContent: SiteContent = {
  logoUrl: "/logo.jpg",
  whatsappNumber: "254700000000",
  tickerMessages: [
    "🚀 Free delivery on orders over KES 5,000",
    "⚡ Flash Sale — Up to 30% OFF selected items",
    "📱 Pay with M-Pesa — instant STK push",
    "💬 WhatsApp support 24/7 — 0700 000 000",
    "🎁 Pre-order now and save 10% extra",
    "🏠 Home of Electronics — Est. 2018",
  ],
  heroBadge: "Kenya's #1 Electronics Store · Est. 2018",
  heroHeadline: ["Appliance", "Dealership", "at its Finest."],
  heroSubtitle: "Premium gadgets, M-Pesa checkout, same-day Nairobi delivery.",
  heroVideoId: "aUjBvuUdkhg",
  heroStats: [
    { value: "12K+", label: "Customers" },
    { value: "500+", label: "Products" },
    { value: "4.9★", label: "Rating" },
  ],
  bannerLabel: "Limited Time",
  bannerHeadline: "Up to 30% OFF — Ends Sunday",
  bannerCta: "Grab Deal",
  brands: ["Samsung", "Apple", "Sony", "LG", "Xiaomi", "Tecno", "Infinix", "HP", "Dell", "JBL"],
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
  productsTitle: "All Products",
  productsSubtitle: "Browse our full catalogue of premium electronics.",
  cartFreeShippingThreshold: 5000,
  cartShippingFee: 200,
  cartFreeShippingLabel: "Free shipping on orders over KES 5,000",
  checkoutWhatsappNumber: "254700000000",
  checkoutShippingFreeThreshold: 5000,
  checkoutShippingFee: 200,
  checkoutDeliveryDays: "2–4 Business Days",
  footerBrand: "Home of Electronics",
  footerTagline: "Appliance Dealership at its Finest",
  footerEstablished: "Est. 2018 · Nairobi, Kenya",
  footerSections: [
    { title: "Shop", links: [{ label: "All Products", href: "/products" }, { label: "Pre-Orders", href: "/preorders" }, { label: "Deals", href: "/deals" }] },
    { title: "Support", links: [{ label: "WhatsApp Us", href: "https://wa.me/254700000000" }, { label: "FAQs", href: "#" }, { label: "Returns", href: "#" }] },
    { title: "Legal", links: [{ label: "Privacy Policy", href: "#" }, { label: "Terms", href: "#" }] },
  ],
  footerCopyright: "© 2026 Home of Electronics Kenya. All rights reserved.",
  products: [],
};

interface AdminContextType {
  content: SiteContent;
  updateContent: (patch: Partial<SiteContent>) => void;
  isAdmin: boolean;
  adminLogin: (password: string) => boolean;
  adminLogout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const ADMIN_PASSWORD = "admin123";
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

  const adminLogin = (password: string) => {
    if (password === ADMIN_PASSWORD) {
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
