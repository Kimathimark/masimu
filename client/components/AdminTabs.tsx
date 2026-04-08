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
    tickerMessages: [...content.tickerMessages],
    brands: [...content.brands],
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
        <SectionTitle>Contact</SectionTitle>
        <Field label="WhatsApp Number" hint="Include country code — e.g. 254712345678">
          <TInput value={local.whatsappNumber} onChange={(v) => setLocal(p => ({ ...p, whatsappNumber: v }))} placeholder="254700000000" />
        </Field>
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
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Hero Section</SectionTitle>
        <div className="space-y-4">
          <Field label="Badge Text"><TInput value={local.heroBadge} onChange={v => setLocal(p => ({ ...p, heroBadge: v }))} /></Field>
          <ListEditor label="Headline Lines" hint="Last line gets the gradient colour"
            items={local.heroHeadline} onChange={heroHeadline => setLocal(p => ({ ...p, heroHeadline }))} placeholder="e.g. Appliance" />
          <Field label="Subtitle"><TInput value={local.heroSubtitle} onChange={v => setLocal(p => ({ ...p, heroSubtitle: v }))} /></Field>
          <Field label="YouTube Video ID" hint="The part after ?v= — e.g. aUjBvuUdkhg">
            <TInput value={local.heroVideoId} onChange={v => setLocal(p => ({ ...p, heroVideoId: v }))} placeholder="aUjBvuUdkhg" />
            {local.heroVideoId && (
              <a href={`https://youtu.be/${local.heroVideoId}`} target="_blank" rel="noopener noreferrer"
                className="text-[11px] text-primary/70 hover:text-primary mt-1 inline-block">↗ Preview on YouTube</a>
            )}
          </Field>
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
