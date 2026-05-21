import { useState } from "react";
import { useAdmin, defaultProducts } from "@/context/AdminContext";
import { useToast } from "@/hooks/use-toast";
import { Save, Plus, Trash2, ChevronDown, ChevronUp, Search, Package, Eye, Star, Check, Truck, Shield, X, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Product } from "@/lib/products";
import { Field, Card } from "@/components/AdminHelpers";
import ImageUpload from "@/components/ImageUpload";

const inp = "w-full h-9 bg-white/5 border border-white/10 rounded-xl px-3 text-sm outline-none focus:border-primary/50 transition-all placeholder:text-white/20";
const BADGE_OPTIONS = ["", "SALE", "NEW", "PRE-ORDER", "HOT"] as const;
const CATEGORIES = ["Phones","Tablets","Laptops","Audio","Monitors","Gaming","Cameras","Wearables","Accessories"];

function newProduct(): Product {
  return { id: `prod_${Date.now()}`, name: "", brand: "", price: 0, image: "", rating: 4.5, reviews: 0, preorder: false, category: "Phones", inStock: true, description: "" };
}

function StringList({ label, values, onChange, placeholder }: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <div className="col-span-2 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-white/70">{label}</span>
        <button onClick={() => onChange([...values, ""])}
          className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>
      {values.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input value={v} placeholder={placeholder} onChange={e => { const u = [...values]; u[i] = e.target.value; onChange(u); }}
            className="flex-1 h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs outline-none focus:border-primary/40 transition-all placeholder:text-white/20" />
          <button onClick={() => onChange(values.filter((_, j) => j !== i))}
            className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      ))}
      {values.length === 0 && <p className="text-[11px] text-white/25 italic">None yet.</p>}
    </div>
  );
}

function ProductRow({ product, onChange, onDelete, allProductsForLookup }: { product: Product; onChange: (p: Product) => void; onDelete: () => void; allProductsForLookup: Product[] }) {
  const [open, setOpen] = useState(false);
  const set = (k: keyof Product, v: unknown) => onChange({ ...product, [k]: v });
  const pct = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null;

  return (
    <div className={`bg-[#111118] border rounded-2xl overflow-hidden transition-all ${open ? "border-primary/30" : "border-white/8"}`}>
      {/* Row header */}
      <div className="flex items-center gap-3 p-3.5 cursor-pointer select-none hover:bg-white/3 transition-colors" onClick={() => setOpen(!open)}>
        {product.image
          ? <img src={product.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10" />
          : <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/8 shrink-0 flex items-center justify-center"><Package className="w-4 h-4 text-white/20" /></div>
        }
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{product.name || <span className="text-white/30 italic">Unnamed product</span>}</p>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="text-[11px] text-white/35">{product.brand || "—"} · {product.category}</span>
            {/* Price with Syne font */}
            <span className="font-display text-xs font-black text-primary">KES {product.price.toLocaleString()}</span>
            {pct !== null && <span className="text-[10px] bg-red-500/15 text-red-400 px-1.5 py-0.5 rounded-full font-bold">-{pct}%</span>}
            {product.preorder && <span className="text-[10px] bg-purple-500/15 text-purple-400 px-1.5 py-0.5 rounded-full font-bold">PRE-ORDER</span>}
            {product.condition === "ex-used" && <span className="text-[10px] bg-amber-500/15 text-amber-400 px-1.5 py-0.5 rounded-full font-bold">♻ {product.conditionGrade ? `Grade ${product.conditionGrade}` : "EX-USED"}</span>}
          </div>
        </div>
        <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${product.inStock ? "bg-green-500/15 text-green-400" : "bg-orange-500/15 text-orange-400"}`}>
          {product.inStock ? "In Stock" : "Out of Stock"}
        </span>
        <button onClick={e => { e.stopPropagation(); onDelete(); }}
          className="w-8 h-8 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 hover:border-red-500/30 transition-all shrink-0">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
        {open ? <ChevronUp className="w-4 h-4 text-white/30 shrink-0" /> : <ChevronDown className="w-4 h-4 text-white/30 shrink-0" />}
      </div>

      {/* Expanded form */}
      {open && (
        <div className="border-t border-white/6 bg-white/[0.02] p-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Product Name">
              <input value={product.name} onChange={e => set("name", e.target.value)} className={inp} />
            </Field>
            <Field label="Brand">
              <input value={product.brand} onChange={e => set("brand", e.target.value)} className={inp} />
            </Field>
            <Field label="Sale Price (KES)">
              <input type="number" value={product.price} onChange={e => set("price", Number(e.target.value))} className={`${inp} font-display font-black text-primary`} />
            </Field>
            <Field label="Original Price (KES)">
              <input type="number" value={product.originalPrice ?? ""} placeholder="Leave blank if no discount"
                onChange={e => set("originalPrice", e.target.value ? Number(e.target.value) : undefined)}
                className={`${inp} font-display font-black`} />
            </Field>

            {/* Discount preview */}
            {pct !== null && (
              <div className="col-span-2 bg-green-500/8 border border-green-500/15 rounded-xl px-4 py-2.5 flex items-center gap-4">
                <span className="font-display font-black text-green-400">{pct}% OFF</span>
                <span className="text-xs text-white/40">Customer saves KES {(product.originalPrice! - product.price).toLocaleString()}</span>
              </div>
            )}

            <Field label="Category">
              <select value={product.category} onChange={e => set("category", e.target.value)}
                className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-3 text-sm outline-none focus:border-primary/50 transition-all text-white">
                {CATEGORIES.map(c => <option key={c} className="bg-[#111118]">{c}</option>)}
              </select>
            </Field>
            <Field label="Subcategory">
              <input value={product.subcategory ?? ""} onChange={e => set("subcategory", e.target.value)} placeholder="e.g. Samsung" className={inp} />
            </Field>
            <Field label="Badge">
              <select value={product.badge ?? ""} onChange={e => set("badge", e.target.value || undefined)}
                className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-3 text-sm outline-none focus:border-primary/50 transition-all text-white">
                {BADGE_OPTIONS.map(b => <option key={b} value={b} className="bg-[#111118]">{b || "None"}</option>)}
              </select>
            </Field>
            <Field label="SKU">
              <input value={product.sku ?? ""} placeholder="e.g. SGS25U" onChange={e => set("sku", e.target.value || undefined)} className={inp} />
            </Field>
            <Field label="Rating (0–5)">
              <input type="number" step="0.1" min="0" max="5" value={product.rating} onChange={e => set("rating", Number(e.target.value))} className={inp} />
            </Field>
            <Field label="Reviews Count">
              <input type="number" value={product.reviews} onChange={e => set("reviews", Number(e.target.value))} className={inp} />
            </Field>
            <Field label="Currency">
              <input value={product.currency ?? ""} placeholder="KES" onChange={e => set("currency", e.target.value || undefined)} className={inp} />
            </Field>

            {/* Checkboxes */}
            <div className="col-span-2 flex gap-6 flex-wrap">
              {[
                { label: "In Stock", key: "inStock", val: product.inStock },
                { label: "Pre-Order Item", key: "preorder", val: product.preorder },
              ].map(({ label, key, val }) => (
                <label key={key} className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
                  <div onClick={() => set(key as keyof Product, !val)}
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer ${val ? "bg-primary border-primary" : "border-white/20 bg-white/5"}`}>
                    {val && <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <span className="text-white/70">{label}</span>
                </label>
              ))}
            </div>

            {/* Ex-Used Condition */}
            <div className="col-span-2 space-y-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
                <div onClick={() => set("condition", product.condition === "ex-used" ? undefined : "ex-used")}
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer ${product.condition === "ex-used" ? "bg-amber-500 border-amber-500" : "border-white/20 bg-white/5"}`}>
                  {product.condition === "ex-used" && <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                </div>
                <span className="text-amber-400 font-semibold">♻ Ex-Used / Refurbished</span>
              </label>
              {product.condition === "ex-used" && (
                <>
                  <Field label="Condition Grade">
                    <select value={product.conditionGrade ?? ""} onChange={e => set("conditionGrade", e.target.value || undefined)}
                      className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-3 text-sm outline-none focus:border-primary/50 transition-all text-white">
                      <option value="" className="bg-[#111118]">No grade</option>
                      <option value="A" className="bg-[#111118]">Grade A — Like New</option>
                      <option value="B" className="bg-[#111118]">Grade B — Good</option>
                      <option value="C" className="bg-[#111118]">Grade C — Fair</option>
                    </select>
                  </Field>
                  <Field label="Condition Notes (optional)">
                    <input value={product.conditionNotes ?? ""} placeholder="e.g. Light scratches on back" onChange={e => set("conditionNotes", e.target.value || undefined)} className={inp} />
                  </Field>
                </>
              )}
            </div>

            {/* Description */}
            <div className="col-span-2">
              <Field label="Description">
                <textarea value={product.description} onChange={e => set("description", e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary/50 transition-all resize-none h-20 placeholder:text-white/20" />
              </Field>
            </div>

            {/* Main image */}
            <div className="col-span-2">
              <Field label="Main Image">
                <ImageUpload value={product.image} onChange={v => set("image", v)} />
              </Field>
            </div>

            {/* Additional images */}
            <div className="col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/70">Additional Images</span>
                <button onClick={() => set("images", [...(product.images ?? []), ""])}
                  className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              {(product.images ?? []).map((img, ii) => (
                <ImageUpload key={ii} value={img} size="sm"
                  onChange={v => { const u = [...(product.images ?? [])]; u[ii] = v; set("images", u); }}
                  className="pr-8 relative"
                />
              ))}
              {!(product.images?.length) && <p className="text-[11px] text-white/25 italic">No extra images.</p>}
            </div>

            {/* Variants — Color / Storage / Accessories */}
            <div className="col-span-2 space-y-3 p-3 rounded-xl bg-white/3 border border-white/8">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-white/70">Variants</span>
                  <p className="text-[10px] text-white/30 mt-0.5">Add color, storage, or accessory options customers can select</p>
                </div>
                <button onClick={() => set("variants", [...(product.variants ?? []), { name: "Color", type: "color" as const, options: [] }])}
                  className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
                  <Plus className="w-3 h-3" /> Add Group
                </button>
              </div>
              {(product.variants ?? []).map((group, gi) => (
                <div key={gi} className="bg-white/3 border border-white/8 rounded-xl p-3 space-y-2">
                  <div className="flex gap-2 items-center">
                    <input value={group.name} placeholder="Group name (e.g. Color)"
                      onChange={e => { const u = [...(product.variants ?? [])]; u[gi] = { ...u[gi], name: e.target.value }; set("variants", u); }}
                      className="flex-1 h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs outline-none focus:border-primary/40 placeholder:text-white/20" />
                    <select value={group.type}
                      onChange={e => { const u = [...(product.variants ?? [])]; u[gi] = { ...u[gi], type: e.target.value as any }; set("variants", u); }}
                      className="h-8 bg-white/5 border border-white/8 rounded-lg px-2 text-xs outline-none focus:border-primary/40 text-white">
                      <option value="color" className="bg-[#111118]">Color</option>
                      <option value="storage" className="bg-[#111118]">Storage</option>
                      <option value="accessory" className="bg-[#111118]">Accessory</option>
                      <option value="other" className="bg-[#111118]">Other</option>
                    </select>
                    <button onClick={() => set("variants", (product.variants ?? []).filter((_, j) => j !== gi))}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  {/* Options */}
                  <div className="space-y-1.5 pl-1">
                    {group.options.map((opt, oi) => (
                      <div key={oi} className="flex gap-1.5 items-center">
                        <input value={opt.label} placeholder="Label" onChange={e => { const u = [...(product.variants ?? [])]; u[gi].options[oi] = { ...u[gi].options[oi], label: e.target.value }; set("variants", u); }}
                          className="flex-1 h-7 bg-white/5 border border-white/8 rounded-lg px-2 text-xs outline-none focus:border-primary/40 placeholder:text-white/20" />
                        <input value={opt.value} placeholder="value" onChange={e => { const u = [...(product.variants ?? [])]; u[gi].options[oi] = { ...u[gi].options[oi], value: e.target.value }; set("variants", u); }}
                          className="w-20 h-7 bg-white/5 border border-white/8 rounded-lg px-2 text-xs outline-none focus:border-primary/40 placeholder:text-white/20" />
                        {group.type === "color" && (
                          <input type="color" value={opt.hex || "#888888"} onChange={e => { const u = [...(product.variants ?? [])]; u[gi].options[oi] = { ...u[gi].options[oi], hex: e.target.value }; set("variants", u); }}
                            className="w-7 h-7 rounded-lg border border-white/8 bg-transparent cursor-pointer p-0.5" />
                        )}
                        {group.type === "storage" && (
                          <input type="number" value={opt.priceOffset ?? 0} placeholder="+price" onChange={e => { const u = [...(product.variants ?? [])]; u[gi].options[oi] = { ...u[gi].options[oi], priceOffset: Number(e.target.value) }; set("variants", u); }}
                            className="w-20 h-7 bg-white/5 border border-white/8 rounded-lg px-2 text-xs outline-none focus:border-primary/40 placeholder:text-white/20" />
                        )}
                        <button onClick={() => { const u = [...(product.variants ?? [])]; u[gi].options = u[gi].options.filter((_, j) => j !== oi); set("variants", u); }}
                          className="w-7 h-7 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => { const u = [...(product.variants ?? [])]; u[gi].options = [...u[gi].options, { label: "", value: "", inStock: true }]; set("variants", u); }}
                      className="flex items-center gap-1 text-[11px] text-primary/60 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
                      <Plus className="w-3 h-3" /> Add Option
                    </button>
                  </div>
                </div>
              ))}
              {!(product.variants?.length) && <p className="text-[11px] text-white/25 italic">No variants yet.</p>}
            </div>

            {/* Accessory IDs */}
            <div className="col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-white/70">Accessory Products</span>
                  <p className="text-[10px] text-white/30 mt-0.5">Product IDs shown as "Recommended Accessories" on this product's page</p>
                </div>
                <button onClick={() => set("accessoryIds", [...(product.accessoryIds ?? []), ""])}
                  className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              {(product.accessoryIds ?? []).map((aid, ai) => {
                const found = allProductsForLookup.find(p => p.id === aid);
                return (
                  <div key={ai} className="flex gap-2 items-center">
                    <input value={aid} placeholder="Product ID (e.g. ac1)"
                      onChange={e => { const u = [...(product.accessoryIds ?? [])]; u[ai] = e.target.value; set("accessoryIds", u); }}
                      className="flex-1 h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs font-mono outline-none focus:border-primary/40 placeholder:text-white/20" />
                    {found ? <span className="text-[10px] text-green-400 font-semibold truncate max-w-[120px]">{found.name}</span>
                      : aid ? <span className="text-[10px] text-red-400">Not found</span> : null}
                    <button onClick={() => set("accessoryIds", (product.accessoryIds ?? []).filter((_, j) => j !== ai))}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
              {!(product.accessoryIds?.length) && <p className="text-[11px] text-white/25 italic">Auto-shows Accessories category products.</p>}
            </div>

            {/* Specs */}
            <div className="col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/70">Specifications</span>
                <button onClick={() => set("specs", [...(product.specs ?? []), { label: "", value: "" }])}
                  className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
                  <Plus className="w-3 h-3" /> Add Row
                </button>
              </div>
              {(product.specs ?? []).map((spec, si) => (
                <div key={si} className="flex gap-2 items-center">
                  <input value={spec.label} placeholder="Label" onChange={e => { const u = [...(product.specs ?? [])]; u[si] = { ...u[si], label: e.target.value }; set("specs", u); }}
                    className="h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs outline-none focus:border-primary/40 transition-all w-36 shrink-0 placeholder:text-white/20" />
                  <input value={spec.value} placeholder="Value" onChange={e => { const u = [...(product.specs ?? [])]; u[si] = { ...u[si], value: e.target.value }; set("specs", u); }}
                    className="h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs outline-none focus:border-primary/40 transition-all flex-1 placeholder:text-white/20" />
                  <button onClick={() => set("specs", (product.specs ?? []).filter((_, j) => j !== si))}
                    className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {!(product.specs?.length) && <p className="text-[11px] text-white/25 italic">No specs yet.</p>}
            </div>

            {/* FAQs */}
            <div className="col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/70">FAQs</span>
                <button onClick={() => set("faqs", [...(product.faqs ?? []), { q: "", a: "" }])}
                  className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
                  <Plus className="w-3 h-3" /> Add FAQ
                </button>
              </div>
              {(product.faqs ?? []).map((faq, fi) => (
                <div key={fi} className="flex gap-2 items-start">
                  <div className="flex-1 space-y-1.5">
                    <input value={faq.q} placeholder="Question" onChange={e => { const u = [...(product.faqs ?? [])]; u[fi] = { ...u[fi], q: e.target.value }; set("faqs", u); }}
                      className="w-full h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs outline-none focus:border-primary/40 transition-all placeholder:text-white/20" />
                    <input value={faq.a} placeholder="Answer" onChange={e => { const u = [...(product.faqs ?? [])]; u[fi] = { ...u[fi], a: e.target.value }; set("faqs", u); }}
                      className="w-full h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs outline-none focus:border-primary/40 transition-all placeholder:text-white/20" />
                  </div>
                  <button onClick={() => set("faqs", (product.faqs ?? []).filter((_, j) => j !== fi))}
                    className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0 mt-0.5">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {!(product.faqs?.length) && <p className="text-[11px] text-white/25 italic">No FAQs yet.</p>}
            </div>

            <StringList label="Key Features" values={product.features ?? []} onChange={v => set("features", v)} placeholder="e.g. 200MP camera system" />
            <StringList label="Things To Know" values={product.thingsToKnow ?? []} onChange={v => set("thingsToKnow", v)} placeholder="e.g. Global version with GMS" />

            {/* Related Products */}
            <div className="col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-white/70">Related Products</span>
                  <p className="text-[10px] text-white/30 mt-0.5">Shown in "You Might Also Like". Enter product IDs (e.g. p1, a2). Leave empty to auto-suggest by category.</p>
                </div>
                <button onClick={() => set("relatedProductIds", [...(product.relatedProductIds ?? []), ""])}
                  className="flex items-center gap-1 text-[11px] font-semibold text-primary/70 hover:text-primary px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors">
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              {(product.relatedProductIds ?? []).map((rid, ri) => {
                const found = allProductsForLookup.find(p => p.id === rid);
                return (
                  <div key={ri} className="flex gap-2 items-center">
                    <input value={rid} placeholder="Product ID (e.g. p1)"
                      onChange={e => { const u = [...(product.relatedProductIds ?? [])]; u[ri] = e.target.value; set("relatedProductIds", u); }}
                      className="flex-1 h-8 bg-white/5 border border-white/8 rounded-lg px-3 text-xs font-mono outline-none focus:border-primary/40 transition-all placeholder:text-white/20" />
                    {found
                      ? <span className="text-[10px] text-green-400 font-semibold truncate max-w-[120px]">{found.name}</span>
                      : rid ? <span className="text-[10px] text-red-400">Not found</span> : null}
                    <button onClick={() => set("relatedProductIds", (product.relatedProductIds ?? []).filter((_, j) => j !== ri))}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 transition-all shrink-0">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
              {!(product.relatedProductIds?.length) && <p className="text-[11px] text-white/25 italic">Auto-suggesting by category.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Product Preview Modal ── */
function ProductPreview({ product, onClose }: { product: Product; onClose: () => void }) {
  const [imgIdx, setImgIdx] = useState(0);
  const images = product.images?.length ? product.images : [product.image];
  const currency = product.currency || "KES";
  const discount = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null;
  const TABS = ["Overview", "Specs", "FAQs"] as const;
  const [tab, setTab] = useState<typeof TABS[number]>("Overview");

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#111118] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-[#111118]/95 backdrop-blur border-b border-white/8 px-5 py-3.5 flex items-center justify-between z-10">
          <div>
            <p className="text-[10px] text-primary font-semibold uppercase tracking-widest">{product.brand} · {product.category}{product.sku ? ` · SKU: ${product.sku}` : ""}</p>
            <p className="font-bold text-sm">{product.name}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Image gallery */}
          <div className="relative rounded-2xl overflow-hidden bg-white/5 aspect-video">
            <img src={images[imgIdx]} alt={product.name} className="w-full h-full object-contain" />
            {discount && <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded-lg">-{discount}%</span>}
            {product.preorder && <span className="absolute top-3 right-3 bg-purple-600 text-white text-xs font-bold px-2 py-0.5 rounded-lg">PRE-ORDER</span>}
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/70">
                  <ChevronLeft className="w-4 h-4 text-white" />
                </button>
                <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/70">
                  <ChevronRight className="w-4 h-4 text-white" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setImgIdx(i)}
                  className={`shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${i === imgIdx ? "border-primary" : "border-white/10 opacity-50 hover:opacity-80"}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Price + rating */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-black text-primary">{currency} {product.price.toLocaleString()}</span>
                {product.originalPrice && <span className="text-sm text-white/40 line-through">{currency} {product.originalPrice.toLocaleString()}</span>}
              </div>
              {product.originalPrice && <p className="text-xs text-green-400 font-semibold mt-0.5">Save {currency} {(product.originalPrice - product.price).toLocaleString()} ({discount}% OFF)</p>}
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 justify-end">
                {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? "fill-primary text-primary" : "text-white/20"}`} />)}
                <span className="text-xs text-white/50 ml-1">{product.rating} · {product.reviews.toLocaleString()} reviews</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block ${product.inStock ? "bg-green-500/15 text-green-400" : "bg-orange-500/15 text-orange-400"}`}>
                {product.inStock ? "✓ In Stock" : "⏳ Pre-Order"}
              </span>
            </div>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-2">
            {[{ icon: Truck, label: "Express Shipping" }, { icon: Shield, label: "2-Year Warranty" }, { icon: Package, label: "Easy Returns" }].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 bg-white/5 rounded-xl py-2.5 border border-white/8">
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-semibold text-center leading-tight text-white/60">{label}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          <p className="text-sm text-white/60 leading-relaxed">{product.description}</p>

          {/* Features */}
          {product.features?.length ? (
            <ul className="space-y-1.5">
              {product.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-white/80">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {/* Tabs */}
          <div className="flex gap-1 border-b border-white/8 mb-3">
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2 text-xs font-semibold border-b-2 -mb-px transition-all ${tab === t ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white/70"}`}>
                {t}
              </button>
            ))}
          </div>

          {tab === "Overview" && (
            <div className="space-y-3">
              {product.thingsToKnow?.length ? (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <p className="text-xs font-bold text-primary uppercase tracking-wide mb-2">Things To Know</p>
                  {product.thingsToKnow.map((t, i) => (
                    <p key={i} className="text-xs text-white/50 flex gap-2"><span className="text-primary">→</span>{t}</p>
                  ))}
                </div>
              ) : <p className="text-xs text-white/30 text-center py-4">No overview content.</p>}
            </div>
          )}
          {tab === "Specs" && (
            <div className="rounded-xl border border-white/8 overflow-hidden">
              {!(product.specs?.length) && <p className="text-center text-xs text-white/30 py-6">No specs added.</p>}
              {product.specs?.map((s, i) => (
                <div key={i} className={`flex gap-4 px-4 py-2.5 text-xs ${i % 2 === 0 ? "bg-white/3" : ""}`}>
                  <span className="text-white/40 w-36 shrink-0">{s.label}</span>
                  <span className="text-white/80">{s.value}</span>
                </div>
              ))}
            </div>
          )}
          {tab === "FAQs" && (
            <div className="space-y-2">
              {!(product.faqs?.length) && <p className="text-center text-xs text-white/30 py-6">No FAQs added.</p>}
              {product.faqs?.map((f, i) => (
                <div key={i} className="bg-white/3 border border-white/8 rounded-xl p-3">
                  <p className="text-xs font-semibold text-white/80 mb-1">{f.q}</p>
                  <p className="text-xs text-white/50">{f.a}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Pre-Orders Product Tab (admin nav shortcut) ── */
export function PreOrdersProductTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>(content.products.length > 0 ? content.products : defaultProducts);
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<Product | null>(null);

  const preorders = products.filter(p => p.preorder);
  const filtered = search.trim()
    ? preorders.filter(p => [p.name, p.brand, p.category].join(" ").toLowerCase().includes(search.toLowerCase()))
    : preorders;

  const save = () => { updateContent({ products }); toast({ title: `Saved ✓` }); };
  const update = (id: string, p: Product) => setProducts(prev => prev.map(x => x.id === id ? p : x));
  const remove = (id: string) => setProducts(prev => prev.filter(x => x.id !== id));
  const add = () => {
    const p = newProduct();
    p.preorder = true;
    p.inStock = false;
    p.badge = "PRE-ORDER";
    setProducts(prev => [p, ...prev]);
  };

  return (
    <div className="space-y-4">
      <div className="bg-purple-500/8 border border-purple-500/20 rounded-xl px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0">
          <Clock className="w-4 h-4 text-purple-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-purple-300">{preorders.length} Pre-Order Product{preorders.length !== 1 ? "s" : ""}</p>
          <p className="text-[10px] text-white/35">These are shown on the Pre-Orders page. Toggle "Pre-Order Item" on any product to add it here.</p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pre-orders..."
            className="w-full h-10 bg-white/5 border border-white/10 rounded-xl pl-9 pr-3 text-sm outline-none focus:border-primary/50 transition-all placeholder:text-white/20" />
        </div>
        <button onClick={add}
          className="flex items-center gap-1.5 h-10 px-4 bg-purple-600/20 border border-purple-500/30 rounded-xl text-xs font-bold text-purple-300 hover:bg-purple-600/30 transition-all shrink-0">
          <Plus className="w-3.5 h-3.5" /> Add Pre-Order
        </button>
        <button onClick={save}
          className="flex items-center gap-1.5 h-10 px-4 bg-primary text-black rounded-xl text-xs font-bold shrink-0 hover:bg-primary/90 transition-all"
          style={{ boxShadow: "0 0 16px hsl(38 91% 55% / 0.25)" }}>
          <Save className="w-3.5 h-3.5" /> Save All
        </button>
      </div>

      <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
        {filtered.map(p => (
          <div key={p.id} className="relative group/row">
            <ProductRow product={p} onChange={updated => update(p.id, updated)} onDelete={() => remove(p.id)} allProductsForLookup={products} />
            <button onClick={() => setPreview(p)}
              className="absolute top-3 right-14 z-10 opacity-0 group-hover/row:opacity-100 transition-opacity w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center hover:bg-primary/30"
              title="Preview">
              <Eye className="w-3.5 h-3.5 text-primary" />
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-white/25">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No pre-order products yet</p>
            <p className="text-xs mt-1 text-white/20">Add a product and check "Pre-Order Item"</p>
          </div>
        )}
      </div>

      {preview && <ProductPreview product={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}
export function ProductsTab() {
  const { content, updateContent } = useAdmin();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>(content.products.length > 0 ? content.products : defaultProducts);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "preorder" | "sale" | "outofstock">("all");
  const [preview, setPreview] = useState<Product | null>(null);

  const save = () => { updateContent({ products }); toast({ title: `${products.length} products saved ✓` }); };
  const update = (i: number, p: Product) => setProducts(prev => prev.map((x, j) => j === i ? p : x));
  const remove = (i: number) => setProducts(prev => prev.filter((_, j) => j !== i));
  const add = () => setProducts(prev => [newProduct(), ...prev]);

  const byFilter = products.filter(p => {
    if (filter === "preorder") return p.preorder;
    if (filter === "sale") return p.originalPrice && p.originalPrice > p.price;
    if (filter === "outofstock") return !p.inStock;
    return true;
  });

  const filtered = search.trim()
    ? byFilter.filter(p => [p.name, p.brand, p.category, p.subcategory ?? ""].join(" ").toLowerCase().includes(search.toLowerCase()))
    : byFilter;

  const stats = [
    { label: "Total",        value: products.length,                                                              color: "text-white" },
    { label: "On Sale",      value: products.filter(p => p.originalPrice && p.originalPrice > p.price).length,   color: "text-red-400" },
    { label: "Pre-Order",    value: products.filter(p => p.preorder).length,                                      color: "text-purple-400" },
    { label: "Out of Stock", value: products.filter(p => !p.inStock).length,                                      color: "text-orange-400" },
  ];

  const filterTabs: { id: typeof filter; label: string }[] = [
    { id: "all",        label: "All" },
    { id: "preorder",   label: "Pre-Orders" },
    { id: "sale",       label: "On Sale" },
    { id: "outofstock", label: "Out of Stock" },
  ];

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(({ label, value, color }) => (
          <div key={label} className="bg-[#111118] border border-white/8 rounded-2xl p-4 text-center">
            <p className={`font-display text-2xl font-black ${color}`}>{value}</p>
            <p className="text-[11px] text-white/35 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {filterTabs.map(({ id, label }) => (
          <button key={id} onClick={() => setFilter(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === id ? "bg-primary text-black" : "bg-white/5 text-white/50 hover:text-white border border-white/8"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, brand, category..."
            className="w-full h-10 bg-white/5 border border-white/10 rounded-xl pl-9 pr-3 text-sm outline-none focus:border-primary/50 transition-all placeholder:text-white/20" />
        </div>
        <button onClick={add}
          className="flex items-center gap-1.5 h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-white/70 hover:text-white hover:border-white/20 transition-all shrink-0">
          <Plus className="w-3.5 h-3.5" /> Add Product
        </button>
        <button onClick={save}
          className="flex items-center gap-1.5 h-10 px-4 bg-primary text-black rounded-xl text-xs font-bold shrink-0 hover:bg-primary/90 transition-all"
          style={{ boxShadow: "0 0 16px hsl(38 91% 55% / 0.25)" }}>
          <Save className="w-3.5 h-3.5" /> Save All
        </button>
      </div>

      {/* List */}
      <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
        {filtered.map(p => {
          const realIndex = products.indexOf(p);
          return (
            <div key={p.id} className="relative group/row">
              <ProductRow product={p} onChange={updated => update(realIndex, updated)} onDelete={() => remove(realIndex)} allProductsForLookup={products} />
              {/* Preview button — shown on hover */}
              <button
                onClick={() => setPreview(p)}
                className="absolute top-3 right-14 z-10 opacity-0 group-hover/row:opacity-100 transition-opacity w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center hover:bg-primary/30"
                title="Preview product">
                <Eye className="w-3.5 h-3.5 text-primary" />
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-white/25">
            <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No products found</p>
          </div>
        )}
      </div>

      {/* Preview modal */}
      {preview && <ProductPreview product={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}
