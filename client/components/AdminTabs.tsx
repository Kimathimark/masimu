import { useState } from "react";
import { useAdmin } from "@/context/AdminContext";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2 } from "lucide-react";
import { Field, TInput, ListEditor, SaveButton, Card, SectionTitle } from "@/components/AdminHelpers";
import ImageUpload from "@/components/ImageUpload";

const inp = "w-full h-10 bg-white/5 border border-white/10 rounded-xl px-3.5 text-sm outline-none focus:border-primary/50 transition-all placeholder:text-white/20";

/* ── GENERAL ── */
export function GeneralTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    logoUrl: content.logoUrl,
    whatsappNumber: content.whatsappNumber,
    whatsappFloatingEnabled: content.whatsappFloatingEnabled ?? true,
    whatsappFloatingText: content.whatsappFloatingText || "Chat with us",
    adminPassword: content.adminPassword || "admin123",
    tickerMessages: [...content.tickerMessages],
    brands: [...content.brands],
    primaryColor: content.primaryColor || "",
    cartTitle: content.cartTitle || "Shopping Cart",
    cartEmptyTitle: content.cartEmptyTitle || "Your cart is empty",
    cartEmptyText: content.cartEmptyText || "Browse our products and add something you love.",
    trustBadge1Icon: content.trustBadge1Icon || "🚚",
    trustBadge1Label: content.trustBadge1Label || "Express Shipping",
    trustBadge2Icon: content.trustBadge2Icon || "🛡️",
    trustBadge2Label: content.trustBadge2Label || "2-Year Warranty",
    trustBadge3Icon: content.trustBadge3Icon || "📦",
    trustBadge3Label: content.trustBadge3Label || "Easy Returns",
    navLinks: content.navLinks?.length ? content.navLinks.map(l => ({ ...l })) : [
      { label: "Home", href: "/" },
      { label: "Shop", href: "/products" },
      { label: "Ex-Used", href: "/ex-used", badge: "♻" },
      { label: "Pre-Orders", href: "/preorders" },
      { label: "Deals", href: "/deals" },
    ],
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Site Logo</SectionTitle>
        <Field label="Logo Image" hint="Shown in navbar and footer. Upload or paste a URL.">
          <ImageUpload value={local.logoUrl} onChange={v => setLocal(p => ({ ...p, logoUrl: v }))} />
        </Field>
        {local.logoUrl && (
          <div className="mt-3 flex items-center gap-3 p-3 bg-white/3 rounded-xl border border-white/8">
            <img src={local.logoUrl} alt="Logo preview" className="w-12 h-12 rounded-xl object-cover border border-white/10" />
            <div>
              <p className="text-xs font-semibold text-white/70">Preview</p>
              <p className="text-[10px] text-white/30">This will appear in the navbar and footer</p>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <SectionTitle>Theme Color</SectionTitle>
        <Field label="Primary Color (HSL)" hint='Leave blank for default gold. Format: "38 91% 55%"'>
          <div className="flex gap-2 items-center">
            <TInput value={local.primaryColor} onChange={v => setLocal(p => ({ ...p, primaryColor: v }))} placeholder="38 91% 55% (default gold)" />
            {local.primaryColor && (
              <div className="w-9 h-9 rounded-xl border border-white/10 shrink-0"
                style={{ background: `hsl(${local.primaryColor})` }} />
            )}
          </div>
        </Field>
        <p className="text-[10px] text-white/30 mt-2">Examples: <code className="text-primary/70">217 91% 60%</code> (blue) · <code className="text-primary/70">142 71% 45%</code> (green) · <code className="text-primary/70">0 84% 60%</code> (red)</p>
      </Card>

      <Card>
        <SectionTitle>Navigation Links</SectionTitle>
        <p className="text-[10px] text-white/30 mb-3">Control which links appear in the navbar. Badge is optional (e.g. ♻ or NEW).</p>
        <div className="space-y-2">
          {local.navLinks.map((link, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input value={link.label} placeholder="Label" onChange={e => { const u = [...local.navLinks]; u[i] = { ...u[i], label: e.target.value }; setLocal(p => ({ ...p, navLinks: u })); }}
                className="w-24 h-8 bg-white/5 border border-white/8 rounded-lg px-2 text-xs outline-none focus:border-primary/40 placeholder:text-white/20" />
              <input value={link.href} placeholder="/path" onChange={e => { const u = [...local.navLinks]; u[i] = { ...u[i], href: e.target.value }; setLocal(p => ({ ...p, navLinks: u })); }}
                className="flex-1 h-8 bg-white/5 border border-white/8 rounded-lg px-2 text-xs outline-none focus:border-primary/40 placeholder:text-white/20" />
              <input value={link.badge || ""} placeholder="badge" onChange={e => { const u = [...local.navLinks]; u[i] = { ...u[i], badge: e.target.value || undefined }; setLocal(p => ({ ...p, navLinks: u })); }}
                className="w-16 h-8 bg-white/5 border border-white/8 rounded-lg px-2 text-xs outline-none focus:border-primary/40 placeholder:text-white/20" />
              <button onClick={() => setLocal(p => ({ ...p, navLinks: p.navLinks.filter((_, j) => j !== i) }))}
                className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
          <button onClick={() => setLocal(p => ({ ...p, navLinks: [...p.navLinks, { label: "", href: "/" }] }))}
            className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
            <Plus className="w-3 h-3" /> Add Link
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle>Trust Badges</SectionTitle>
        <p className="text-[10px] text-white/30 mb-3">Shown on every product detail page. Use emoji for icons.</p>
        {[
          { iconKey: "trustBadge1Icon" as const, labelKey: "trustBadge1Label" as const, num: 1 },
          { iconKey: "trustBadge2Icon" as const, labelKey: "trustBadge2Label" as const, num: 2 },
          { iconKey: "trustBadge3Icon" as const, labelKey: "trustBadge3Label" as const, num: 3 },
        ].map(({ iconKey, labelKey, num }) => (
          <div key={num} className="flex gap-2 items-center mb-2">
            <input value={local[iconKey]} onChange={e => setLocal(p => ({ ...p, [iconKey]: e.target.value }))}
              className="w-14 h-9 bg-white/5 border border-white/8 rounded-xl px-2 text-center text-lg outline-none focus:border-primary/40" />
            <input value={local[labelKey]} onChange={e => setLocal(p => ({ ...p, [labelKey]: e.target.value }))}
              className="flex-1 h-9 bg-white/5 border border-white/10 rounded-xl px-3 text-sm outline-none focus:border-primary/50 placeholder:text-white/20" />
          </div>
        ))}
      </Card>

      <Card>
        <SectionTitle>Cart Page</SectionTitle>
        <div className="space-y-3">
          <Field label="Page Title"><TInput value={local.cartTitle} onChange={v => setLocal(p => ({ ...p, cartTitle: v }))} /></Field>
          <Field label="Empty State Title"><TInput value={local.cartEmptyTitle} onChange={v => setLocal(p => ({ ...p, cartEmptyTitle: v }))} /></Field>
          <Field label="Empty State Text"><TInput value={local.cartEmptyText} onChange={v => setLocal(p => ({ ...p, cartEmptyText: v }))} /></Field>
        </div>
      </Card>

      <Card>
        <SectionTitle>Contact</SectionTitle>
        <Field label="WhatsApp Number" hint="Include country code — e.g. 254712345678">
          <TInput value={local.whatsappNumber} onChange={(v) => setLocal(p => ({ ...p, whatsappNumber: v }))} placeholder="254700000000" />
        </Field>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/8">
            <div>
              <p className="text-xs font-semibold text-white/70">Floating WhatsApp Button</p>
              <p className="text-[10px] text-white/30">Show a sticky chat button on all pages</p>
            </div>
            <button onClick={() => setLocal(p => ({ ...p, whatsappFloatingEnabled: !p.whatsappFloatingEnabled }))}
              className={`relative w-11 h-6 rounded-full transition-colors ${local.whatsappFloatingEnabled ? "bg-primary" : "bg-white/10"}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${local.whatsappFloatingEnabled ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
          {local.whatsappFloatingEnabled && (
            <Field label="Button Text">
              <TInput value={local.whatsappFloatingText} onChange={v => setLocal(p => ({ ...p, whatsappFloatingText: v }))} placeholder="Chat with us" />
            </Field>
          )}
        </div>
      </Card>
      <Card>
        <SectionTitle>Admin Password</SectionTitle>
        <Field label="Password" hint="Change your admin panel password">
          <TInput type="password" value={local.adminPassword} onChange={v => setLocal(p => ({ ...p, adminPassword: v }))} placeholder="admin123" />
        </Field>
        <p className="text-[10px] text-amber-400/70 mt-2">⚠️ You'll need to sign in again after changing this.</p>
      </Card>
      <Card>
        <SectionTitle>Promo Ticker</SectionTitle>
        <ListEditor label="Scrolling messages shown at the top of every page"
          items={local.tickerMessages} onChange={(tickerMessages) => setLocal(p => ({ ...p, tickerMessages }))}
          placeholder="e.g. 🚀 Free delivery on orders over KES 5,000" />
      </Card>
      <Card>
        <SectionTitle>Brands Bar</SectionTitle>
        <ListEditor label="Brand names shown on the homepage"
          items={local.brands} onChange={(brands) => setLocal(p => ({ ...p, brands }))}
          placeholder="e.g. Samsung" />
      </Card>
      <SaveButton onClick={save} label="Save General Settings" />
    </div>
  );
}

/* ── HOME PAGE ── */
export function HeroTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    heroBadge: content.heroBadge,
    heroHeadline: [...content.heroHeadline],
    heroSubtitle: content.heroSubtitle,
    heroVideoId: content.heroVideoId,
    heroMediaType: (content.heroMediaType || "youtube") as "youtube" | "tiktok" | "image",
    heroMediaUrl: content.heroMediaUrl || "",
    heroVideos: content.heroVideos?.length ? content.heroVideos.map(v => ({ ...v })) : [{ type: "youtube" as const, url: content.heroVideoId || "aUjBvuUdkhg" }],
    heroStats: content.heroStats.map(s => ({ ...s })),
    bannerLabel: content.bannerLabel,
    bannerHeadline: content.bannerHeadline,
    bannerCta: content.bannerCta,
    flashSaleTitle: content.flashSaleTitle,
    featuredTitle: content.featuredTitle,
    newsletterTitle: content.newsletterTitle,
    newsletterSubtitle: content.newsletterSubtitle,
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  const setStat = (i: number, k: "value" | "label", v: string) =>
    setLocal(p => ({ ...p, heroStats: p.heroStats.map((s, j) => j === i ? { ...s, [k]: v } : s) }));
  const setVideo = (i: number, k: "type" | "url", v: string) =>
    setLocal(p => ({ ...p, heroVideos: p.heroVideos.map((vid, j) => j === i ? { ...vid, [k]: v } : vid) }));
  const addVideo = () => setLocal(p => ({ ...p, heroVideos: [...p.heroVideos, { type: "youtube" as const, url: "" }] }));
  const removeVideo = (i: number) => setLocal(p => ({ ...p, heroVideos: p.heroVideos.filter((_, j) => j !== i) }));
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Hero Section</SectionTitle>
        <div className="space-y-4">
          <Field label="Badge Text"><TInput value={local.heroBadge} onChange={v => setLocal(p => ({ ...p, heroBadge: v }))} /></Field>
          <ListEditor label="Headline Lines" hint="Last line gets the gradient colour"
            items={local.heroHeadline} onChange={heroHeadline => setLocal(p => ({ ...p, heroHeadline }))} placeholder="e.g. Appliance" />
          <Field label="Subtitle"><TInput value={local.heroSubtitle} onChange={v => setLocal(p => ({ ...p, heroSubtitle: v }))} /></Field>

          {/* Multi-video manager */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-white/70">Hero Videos / Media</label>
              <button onClick={addVideo} className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-semibold">
                <Plus className="w-3 h-3" /> Add Video
              </button>
            </div>
            {local.heroVideos.map((vid, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-white/40 font-semibold">Video {i + 1}</span>
                  {local.heroVideos.length > 1 && (
                    <button onClick={() => removeVideo(i)} className="text-red-400 hover:text-red-300"><Trash2 className="w-3.5 h-3.5" /></button>
                  )}
                </div>
                <div className="flex gap-2">
                  {(["youtube", "tiktok", "image"] as const).map(t => (
                    <button key={t} onClick={() => setVideo(i, "type", t)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize transition-colors ${vid.type === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                      {t === "youtube" ? "▶ YouTube" : t === "tiktok" ? "♪ TikTok" : "🖼 Image"}
                    </button>
                  ))}
                </div>
                <input
                  value={vid.url}
                  onChange={e => setVideo(i, "url", e.target.value)}
                  placeholder={vid.type === "youtube" ? "YouTube video ID (e.g. aUjBvuUdkhg)" : vid.type === "tiktok" ? "TikTok URL (e.g. https://vt.tiktok.com/...)" : "Image URL"}
                  className={inp}
                />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-white/70">Stats Boxes</label>
            {local.heroStats.map((stat, i) => (
              <div key={i} className="flex gap-2">
                <input value={stat.value} onChange={e => setStat(i, "value", e.target.value)} placeholder="12K+" className={`${inp} w-24`} />
                <input value={stat.label} onChange={e => setStat(i, "label", e.target.value)} placeholder="Customers" className={`${inp} flex-1`} />
              </div>
            ))}
          </div>
        </div>
      </Card>
      <Card>
        <SectionTitle>Ad Banner</SectionTitle>
        <div className="space-y-4">
          <Field label="Small Label"><TInput value={local.bannerLabel} onChange={v => setLocal(p => ({ ...p, bannerLabel: v }))} /></Field>
          <Field label="Headline"><TInput value={local.bannerHeadline} onChange={v => setLocal(p => ({ ...p, bannerHeadline: v }))} /></Field>
          <Field label="Button Text"><TInput value={local.bannerCta} onChange={v => setLocal(p => ({ ...p, bannerCta: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Section Titles</SectionTitle>
        <div className="space-y-4">
          <Field label="Flash Sale"><TInput value={local.flashSaleTitle} onChange={v => setLocal(p => ({ ...p, flashSaleTitle: v }))} /></Field>
          <Field label="Featured Products"><TInput value={local.featuredTitle} onChange={v => setLocal(p => ({ ...p, featuredTitle: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Newsletter</SectionTitle>
        <div className="space-y-4">
          <Field label="Title"><TInput value={local.newsletterTitle} onChange={v => setLocal(p => ({ ...p, newsletterTitle: v }))} /></Field>
          <Field label="Subtitle"><TInput value={local.newsletterSubtitle} onChange={v => setLocal(p => ({ ...p, newsletterSubtitle: v }))} /></Field>
        </div>
      </Card>
      <SaveButton onClick={save} label="Save Home Page" />
    </div>
  );
}

/* ── DEALS ── */
export function DealsTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    dealsHeroTitle: [...content.dealsHeroTitle],
    dealsHeroSubtitle: content.dealsHeroSubtitle,
    dealsBadgeText: content.dealsBadgeText,
    dealsCountdownLabel: content.dealsCountdownLabel,
    dealsCountdown: [...content.dealsCountdown],
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  const setCountdown = (i: number, v: string) => { const a = [...local.dealsCountdown]; a[i] = v; setLocal(p => ({ ...p, dealsCountdown: a })); };
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Hero Section</SectionTitle>
        <div className="space-y-4">
          <Field label="Badge Text"><TInput value={local.dealsBadgeText} onChange={v => setLocal(p => ({ ...p, dealsBadgeText: v }))} /></Field>
          <ListEditor label="Title Lines" hint="Last line gets gradient" items={local.dealsHeroTitle} onChange={dealsHeroTitle => setLocal(p => ({ ...p, dealsHeroTitle }))} />
          <Field label="Subtitle"><TInput value={local.dealsHeroSubtitle} onChange={v => setLocal(p => ({ ...p, dealsHeroSubtitle: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Countdown Timer</SectionTitle>
        <div className="space-y-4">
          <Field label="Label"><TInput value={local.dealsCountdownLabel} onChange={v => setLocal(p => ({ ...p, dealsCountdownLabel: v }))} /></Field>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white/70">Timer Values (HH : MM : SS)</label>
            <div className="flex items-center gap-3">
              {local.dealsCountdown.map((v, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-center">
                    <input value={v} onChange={e => setCountdown(i, e.target.value)} maxLength={2}
                      className="w-16 h-12 bg-primary/10 border border-primary/25 rounded-xl text-center text-xl font-black text-primary outline-none focus:border-primary/60 transition-all font-mono" />
                    <p className="text-[9px] text-white/30 mt-1 uppercase tracking-wider">{["HRS","MIN","SEC"][i]}</p>
                  </div>
                  {i < 2 && <span className="text-primary font-black text-xl mb-4">:</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
      <SaveButton onClick={save} label="Save Deals Page" />
    </div>
  );
}

/* ── PRE-ORDERS ── */
export function PreordersTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    preorderBadge: content.preorderBadge,
    preorderTitle: [...content.preorderTitle],
    preorderSubtitle: content.preorderSubtitle,
    preorderBenefits: content.preorderBenefits.map(b => ({ ...b })),
    preorderSectionTitle: content.preorderSectionTitle,
    preorderDiscountLabel: content.preorderDiscountLabel,
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  const setBenefit = (i: number, k: "title" | "desc", v: string) =>
    setLocal(p => ({ ...p, preorderBenefits: p.preorderBenefits.map((b, j) => j === i ? { ...b, [k]: v } : b) }));
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Hero Section</SectionTitle>
        <div className="space-y-4">
          <Field label="Badge Text"><TInput value={local.preorderBadge} onChange={v => setLocal(p => ({ ...p, preorderBadge: v }))} /></Field>
          <ListEditor label="Title Lines" hint="Last line gets gradient" items={local.preorderTitle} onChange={preorderTitle => setLocal(p => ({ ...p, preorderTitle }))} />
          <Field label="Subtitle"><TInput value={local.preorderSubtitle} onChange={v => setLocal(p => ({ ...p, preorderSubtitle: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Benefits Strip</SectionTitle>
        <div className="space-y-3">
          {local.preorderBenefits.map((b, i) => (
            <div key={i} className="bg-white/3 border border-white/6 rounded-xl p-4 space-y-3">
              <p className="text-[10px] font-bold text-primary/70 uppercase tracking-widest">Benefit {i + 1}</p>
              <Field label="Title">
                <input value={b.title} onChange={e => setBenefit(i, "title", e.target.value)} className={inp} />
              </Field>
              <Field label="Description">
                <input value={b.desc} onChange={e => setBenefit(i, "desc", e.target.value)} className={inp} />
              </Field>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <SectionTitle>Products Section</SectionTitle>
        <div className="space-y-4">
          <Field label="Section Title"><TInput value={local.preorderSectionTitle} onChange={v => setLocal(p => ({ ...p, preorderSectionTitle: v }))} /></Field>
          <Field label="Discount Label" hint="Shown on each pre-order card">
            <TInput value={local.preorderDiscountLabel} onChange={v => setLocal(p => ({ ...p, preorderDiscountLabel: v }))} />
          </Field>
        </div>
      </Card>
      <SaveButton onClick={save} label="Save Pre-Orders Page" />
    </div>
  );
}

/* ── SHIPPING ── */
export function ShippingTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    productsTitle: content.productsTitle,
    productsSubtitle: content.productsSubtitle,
    cartFreeShippingThreshold: content.cartFreeShippingThreshold,
    cartShippingFee: content.cartShippingFee,
    cartFreeShippingLabel: content.cartFreeShippingLabel,
    checkoutWhatsappNumber: content.checkoutWhatsappNumber,
    checkoutShippingFreeThreshold: content.checkoutShippingFreeThreshold,
    checkoutShippingFee: content.checkoutShippingFee,
    checkoutDeliveryDays: content.checkoutDeliveryDays,
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Products Page</SectionTitle>
        <div className="space-y-4">
          <Field label="Page Title"><TInput value={local.productsTitle} onChange={v => setLocal(p => ({ ...p, productsTitle: v }))} /></Field>
          <Field label="Page Subtitle"><TInput value={local.productsSubtitle} onChange={v => setLocal(p => ({ ...p, productsSubtitle: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Cart Settings</SectionTitle>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Free Shipping Threshold (KES)">
              <TInput type="number" value={local.cartFreeShippingThreshold} onChange={v => setLocal(p => ({ ...p, cartFreeShippingThreshold: Number(v) }))} />
            </Field>
            <Field label="Shipping Fee (KES)">
              <TInput type="number" value={local.cartShippingFee} onChange={v => setLocal(p => ({ ...p, cartShippingFee: Number(v) }))} />
            </Field>
          </div>
          <Field label="Free Shipping Label">
            <TInput value={local.cartFreeShippingLabel} onChange={v => setLocal(p => ({ ...p, cartFreeShippingLabel: v }))} />
          </Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Checkout Settings</SectionTitle>
        <div className="space-y-4">
          <Field label="WhatsApp Number for Orders" hint="Orders are sent here">
            <TInput value={local.checkoutWhatsappNumber} onChange={v => setLocal(p => ({ ...p, checkoutWhatsappNumber: v }))} placeholder="254700000000" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Free Shipping Threshold (KES)">
              <TInput type="number" value={local.checkoutShippingFreeThreshold} onChange={v => setLocal(p => ({ ...p, checkoutShippingFreeThreshold: Number(v) }))} />
            </Field>
            <Field label="Shipping Fee (KES)">
              <TInput type="number" value={local.checkoutShippingFee} onChange={v => setLocal(p => ({ ...p, checkoutShippingFee: Number(v) }))} />
            </Field>
          </div>
          <Field label="Delivery Days" hint="Shown on order confirmation">
            <TInput value={local.checkoutDeliveryDays} onChange={v => setLocal(p => ({ ...p, checkoutDeliveryDays: v }))} placeholder="2–4 Business Days" />
          </Field>
        </div>
      </Card>
      <SaveButton onClick={save} label="Save Shipping & Checkout" />
    </div>
  );
}

/* ── FOOTER ── */
export function FooterTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    footerBrand: content.footerBrand,
    footerTagline: content.footerTagline,
    footerEstablished: content.footerEstablished,
    footerCopyright: content.footerCopyright,
    footerSections: content.footerSections.map(s => ({ ...s, links: s.links.map(l => ({ ...l })) })),
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  const setTitle = (si: number, v: string) =>
    setLocal(p => ({ ...p, footerSections: p.footerSections.map((s, i) => i === si ? { ...s, title: v } : s) }));
  const setLink = (si: number, li: number, k: "label" | "href", v: string) =>
    setLocal(p => ({ ...p, footerSections: p.footerSections.map((s, i) => i === si ? { ...s, links: s.links.map((l, j) => j === li ? { ...l, [k]: v } : l) } : s) }));
  const addLink = (si: number) =>
    setLocal(p => ({ ...p, footerSections: p.footerSections.map((s, i) => i === si ? { ...s, links: [...s.links, { label: "", href: "#" }] } : s) }));
  const removeLink = (si: number, li: number) =>
    setLocal(p => ({ ...p, footerSections: p.footerSections.map((s, i) => i === si ? { ...s, links: s.links.filter((_, j) => j !== li) } : s) }));
  const addSection = () => setLocal(p => ({ ...p, footerSections: [...p.footerSections, { title: "New Section", links: [] }] }));
  const removeSection = (si: number) => setLocal(p => ({ ...p, footerSections: p.footerSections.filter((_, i) => i !== si) }));
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Branding</SectionTitle>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Brand Name"><TInput value={local.footerBrand} onChange={v => setLocal(p => ({ ...p, footerBrand: v }))} /></Field>
            <Field label="Tagline"><TInput value={local.footerTagline} onChange={v => setLocal(p => ({ ...p, footerTagline: v }))} /></Field>
          </div>
          <Field label="Established Text"><TInput value={local.footerEstablished} onChange={v => setLocal(p => ({ ...p, footerEstablished: v }))} /></Field>
          <Field label="Copyright Text"><TInput value={local.footerCopyright} onChange={v => setLocal(p => ({ ...p, footerCopyright: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <div className="flex items-center justify-between mb-5">
          <SectionTitle>Link Columns</SectionTitle>
          <button onClick={addSection}
            className="flex items-center gap-1 text-[11px] font-semibold text-primary/80 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
            <Plus className="w-3 h-3" /> Add Column
          </button>
        </div>
        <div className="space-y-3">
          {local.footerSections.map((section, si) => (
            <div key={si} className="bg-white/3 border border-white/6 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <input value={section.title} onChange={e => setTitle(si, e.target.value)} placeholder="Column title"
                  className={`${inp} flex-1 font-semibold`} />
                <button onClick={() => removeSection(si)}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 hover:border-red-500/30 transition-all shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2">
                {section.links.map((link, li) => (
                  <div key={li} className="flex gap-2">
                    <input value={link.label} onChange={e => setLink(si, li, "label", e.target.value)} placeholder="Label"
                      className="h-8 bg-white/5 border border-white/8 rounded-lg px-2.5 text-xs outline-none focus:border-primary/40 transition-all w-28 placeholder:text-white/20" />
                    <input value={link.href} onChange={e => setLink(si, li, "href", e.target.value)} placeholder="/path or https://..."
                      className="h-8 bg-white/5 border border-white/8 rounded-lg px-2.5 text-xs outline-none focus:border-primary/40 transition-all flex-1 placeholder:text-white/20" />
                    <button onClick={() => removeLink(si, li)}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {section.links.length === 0 && <p className="text-xs text-white/25 italic">No links yet.</p>}
              </div>
              <button onClick={() => addLink(si)}
                className="flex items-center gap-1 text-[11px] font-semibold text-white/30 hover:text-primary transition-colors px-1">
                <Plus className="w-3 h-3" /> Add Link
              </button>
            </div>
          ))}
          {local.footerSections.length === 0 && <p className="text-sm text-white/25 text-center py-4">No columns yet.</p>}
        </div>
      </Card>
      <SaveButton onClick={save} label="Save Footer" />
    </div>
  );
}

/* ── EX-USED ── */
export function ExUsedTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    exUsedBadge: content.exUsedBadge || "Certified Ex-Used Devices",
    exUsedTitle: content.exUsedTitle || "Premium Phones, Unbeatable Prices.",
    exUsedSubtitle: content.exUsedSubtitle || "Every device is inspected, graded, and tested.",
    exUsedGradeALabel: content.exUsedGradeALabel || "Excellent",
    exUsedGradeADesc: content.exUsedGradeADesc || "Looks and works like new. Minimal to no signs of use.",
    exUsedGradeBLabel: content.exUsedGradeBLabel || "Good",
    exUsedGradeBDesc: content.exUsedGradeBDesc || "Light cosmetic wear. Fully functional. Battery health 80%+.",
    exUsedGradeCLabel: content.exUsedGradeCLabel || "Fair",
    exUsedGradeCDesc: content.exUsedGradeCDesc || "Visible wear. Fully functional. Best value pick.",
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Hero Section</SectionTitle>
        <div className="space-y-4">
          <Field label="Badge Text"><TInput value={local.exUsedBadge} onChange={v => setLocal(p => ({ ...p, exUsedBadge: v }))} /></Field>
          <Field label="Title"><TInput value={local.exUsedTitle} onChange={v => setLocal(p => ({ ...p, exUsedTitle: v }))} /></Field>
          <Field label="Subtitle"><TInput value={local.exUsedSubtitle} onChange={v => setLocal(p => ({ ...p, exUsedSubtitle: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Condition Labels</SectionTitle>
        <div className="space-y-4">
          {[
            { labelKey: "exUsedGradeALabel" as const, descKey: "exUsedGradeADesc" as const, condition: "Excellent", color: "text-emerald-400" },
            { labelKey: "exUsedGradeBLabel" as const, descKey: "exUsedGradeBDesc" as const, condition: "Good",      color: "text-sky-400" },
            { labelKey: "exUsedGradeCLabel" as const, descKey: "exUsedGradeCDesc" as const, condition: "Fair",      color: "text-amber-400" },
          ].map(({ labelKey, descKey, condition, color }) => (
            <div key={condition} className="bg-white/3 border border-white/6 rounded-xl p-4 space-y-3">
              <p className={`text-[10px] font-black uppercase tracking-widest ${color}`}>{condition}</p>
              <Field label="Label"><TInput value={local[labelKey]} onChange={v => setLocal(p => ({ ...p, [labelKey]: v }))} /></Field>
              <Field label="Description"><TInput value={local[descKey]} onChange={v => setLocal(p => ({ ...p, [descKey]: v }))} /></Field>
            </div>
          ))}
        </div>
      </Card>
      <SaveButton onClick={save} label="Save Ex-Used Page" />
    </div>
  );
}

/* ── PAGES (Wishlist / Orders / Products) ── */
export function PagesTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [local, setLocal] = useState({
    productsTitle: content.productsTitle,
    productsSubtitle: content.productsSubtitle,
    wishlistTitle: content.wishlistTitle || "Wishlist",
    wishlistEmptyTitle: content.wishlistEmptyTitle || "Nothing saved yet",
    wishlistEmptyText: content.wishlistEmptyText || "Tap the heart icon on any product to save it here.",
    ordersTitle: content.ordersTitle || "Order History",
    ordersEmptyTitle: content.ordersEmptyTitle || "No orders yet",
    ordersEmptyText: content.ordersEmptyText || "Your completed orders will appear here.",
  });
  const save = () => { updateContent(local); toast({ title: "Saved ✓" }); };
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Products Page</SectionTitle>
        <div className="space-y-4">
          <Field label="Page Title"><TInput value={local.productsTitle} onChange={v => setLocal(p => ({ ...p, productsTitle: v }))} /></Field>
          <Field label="Page Subtitle"><TInput value={local.productsSubtitle} onChange={v => setLocal(p => ({ ...p, productsSubtitle: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Wishlist Page</SectionTitle>
        <div className="space-y-4">
          <Field label="Page Title"><TInput value={local.wishlistTitle} onChange={v => setLocal(p => ({ ...p, wishlistTitle: v }))} /></Field>
          <Field label="Empty State Title"><TInput value={local.wishlistEmptyTitle} onChange={v => setLocal(p => ({ ...p, wishlistEmptyTitle: v }))} /></Field>
          <Field label="Empty State Text"><TInput value={local.wishlistEmptyText} onChange={v => setLocal(p => ({ ...p, wishlistEmptyText: v }))} /></Field>
        </div>
      </Card>
      <Card>
        <SectionTitle>Orders Page</SectionTitle>
        <div className="space-y-4">
          <Field label="Page Title"><TInput value={local.ordersTitle} onChange={v => setLocal(p => ({ ...p, ordersTitle: v }))} /></Field>
          <Field label="Empty State Title"><TInput value={local.ordersEmptyTitle} onChange={v => setLocal(p => ({ ...p, ordersEmptyTitle: v }))} /></Field>
          <Field label="Empty State Text"><TInput value={local.ordersEmptyText} onChange={v => setLocal(p => ({ ...p, ordersEmptyText: v }))} /></Field>
        </div>
      </Card>
      <SaveButton onClick={save} label="Save Pages" />
    </div>
  );
}

/* ── FEATURES ── */
export function FeaturesTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();

  const flags = [
    { key: "featureAnimations",          label: "Button & Card Animations",       desc: "Glows, hover lifts, shimmer effects sitewide" },
    { key: "featureTicker",              label: "Promo Ticker Bar",                desc: "Scrolling messages at the top of every page" },
    { key: "featureFlashSale",           label: "Flash Sale Section",              desc: "Show flash sale cards on the home page" },
    { key: "featureFeatured",            label: "Featured Products Section",       desc: "Show featured products on the home page" },
    { key: "featureCompare",             label: "Compare Feature",                 desc: "Compare button on all product cards" },
    { key: "featureWishlist",            label: "Wishlist Feature",                desc: "Heart/save button on all product cards" },
    { key: "featureWhatsAppCards",       label: "WhatsApp on Product Cards",       desc: "WhatsApp hover button on shop cards" },
    { key: "featureNewsletter",          label: "Newsletter Section",              desc: "Email signup section on home page" },
    { key: "featurePreorderBanner",      label: "Pre-Order Discount Label",        desc: "Pre-order discount label on cards" },
    { key: "featureAccessories",         label: "Accessories on Product Detail",   desc: "Show add-on accessories checklist on product page" },
    { key: "featureDealsViewToggle",     label: "Deals Grid/List Toggle",          desc: "Show grid/list view switcher on Deals page (mobile)" },
    { key: "featureExUsedConditionBadge", label: "Ex-Used Condition Badge",        desc: "Show Excellent/Good/Standard badge on ex-used cards" },
  ] as const;

  const toggle = (key: string) => {
    updateContent({ [key]: !content[key as keyof typeof content] } as any);
    toast({ title: "Updated ✓" });
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-white/35 mb-4">Toggle site features on or off instantly — changes apply live without saving.</p>
      {flags.map(({ key, label, desc }) => {
        const on = content[key as keyof typeof content] as boolean ?? true;
        return (
          <div key={key} className="flex items-center justify-between p-4 bg-[#111118] border border-white/8 rounded-2xl hover:border-white/12 transition-colors">
            <div className="min-w-0 flex-1 pr-4">
              <p className="text-sm font-semibold text-white/80">{label}</p>
              <p className="text-[11px] text-white/30 mt-0.5">{desc}</p>
            </div>
            <button onClick={() => toggle(key)}
              className={`relative w-12 h-6 rounded-full transition-all duration-300 shrink-0 ${on ? "bg-primary shadow-[0_0_12px_hsl(38_91%_55%/0.5)]" : "bg-white/10"}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300 ${on ? "translate-x-6" : "translate-x-0.5"}`} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ── PHONE VIDEOS ── */
export function PhoneVideosTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [videos, setVideos] = useState(() =>
    (content.phoneVideos || []).map(v => ({ ...v }))
  );

  const update = (id: string, key: string, val: string) =>
    setVideos(vs => vs.map(v => v.id === id ? { ...v, [key]: val } : v));

  const add = () =>
    setVideos(vs => [...vs, { id: Date.now().toString(), title: "", subtitle: "", tag: "🆕 New", youtubeId: "" }]);

  const remove = (id: string) => setVideos(vs => vs.filter(v => v.id !== id));

  const save = () => { updateContent({ phoneVideos: videos }); toast({ title: "Saved ✓" }); };

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Phone Videos Section</SectionTitle>
        <p className="text-[11px] text-white/35 mb-4">Each video appears as a card on the homepage. Use YouTube video IDs (e.g. <code className="text-primary/70">gM2N6-sOuOo</code>).</p>
        <div className="space-y-4">
          {videos.map((v) => (
            <div key={v.id} className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-bold text-white/60">Video Card</p>
                <button onClick={() => remove(v.id)} className="w-7 h-7 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              </div>
              <Field label="Phone Title"><TInput value={v.title} onChange={val => update(v.id, "title", val)} placeholder="e.g. Samsung Galaxy S24 Ultra" /></Field>
              <Field label="Subtitle / Specs"><TInput value={v.subtitle} onChange={val => update(v.id, "subtitle", val)} placeholder="e.g. 200MP · AI · Titanium" /></Field>
              <Field label="Tag Badge"><TInput value={v.tag} onChange={val => update(v.id, "tag", val)} placeholder="e.g. 🔥 Trending" /></Field>
              <Field label="YouTube Video ID" hint="The part after ?v= in the YouTube URL">
                <TInput value={v.youtubeId} onChange={val => update(v.id, "youtubeId", val)} placeholder="e.g. gM2N6-sOuOo" />
              </Field>
              {v.youtubeId && (
                <div className="mt-2 rounded-lg overflow-hidden aspect-video bg-black/40">
                  <iframe
                    src={`https://www.youtube.com/embed/${v.youtubeId}?controls=1&rel=0&modestbranding=1`}
                    className="w-full h-full"
                    allow="encrypted-media"
                    title={v.title}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <button onClick={add}
          className="mt-4 w-full h-10 border border-dashed border-white/15 rounded-xl text-xs font-semibold text-white/40 hover:border-primary/40 hover:text-primary transition-all flex items-center justify-center gap-2">
          <Plus className="w-3.5 h-3.5" /> Add Video
        </button>
      </Card>
      <SaveButton onClick={save} label="Save Videos" />
    </div>
  );
}
