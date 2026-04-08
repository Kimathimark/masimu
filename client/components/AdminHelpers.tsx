import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Save } from "lucide-react";

/* ── Card ── */
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-[#111118] border border-white/8 rounded-2xl p-5 ${className}`}>
      {children}
    </div>
  );
}

/* ── Section title ── */
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <div className="w-1 h-4 bg-primary rounded-full" />
      <h3 className="text-[11px] font-bold text-white/50 uppercase tracking-widest">{children}</h3>
    </div>
  );
}

/* ── Field ── */
export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-white/70">{label}</label>
      {hint && <p className="text-[11px] text-white/30 leading-relaxed">{hint}</p>}
      {children}
    </div>
  );
}

/* ── Text input ── */
export function TInput({ value, onChange, placeholder, type = "text" }: {
  value: string | number; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="w-full h-10 bg-white/5 border border-white/10 rounded-xl px-3.5 text-sm outline-none focus:border-primary/50 focus:bg-white/7 transition-all placeholder:text-white/20" />
  );
}

/* ── Textarea ── */
export function TTextarea({ value, onChange, placeholder, rows = 3 }: {
  value: string; onChange: (v: string) => void; placeholder?: string; rows?: number;
}) {
  return (
    <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-primary/50 focus:bg-white/7 transition-all resize-none placeholder:text-white/20" />
  );
}

/* ── List editor ── */
export function ListEditor({ label, hint, items, onChange, placeholder }: {
  label: string; hint?: string; items: string[]; onChange: (items: string[]) => void; placeholder?: string;
}) {
  const set = (i: number, v: string) => { const a = [...items]; a[i] = v; onChange(a); };
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs font-semibold text-white/70">{label}</label>
          {hint && <p className="text-[11px] text-white/30">{hint}</p>}
        </div>
        <button onClick={() => onChange([...items, ""])}
          className="flex items-center gap-1 text-[11px] font-semibold text-primary/80 hover:text-primary transition-colors px-2 py-1 rounded-lg hover:bg-primary/10">
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <input value={item} onChange={(e) => set(i, e.target.value)} placeholder={placeholder}
              className="flex-1 h-9 bg-white/5 border border-white/8 rounded-xl px-3 text-xs outline-none focus:border-primary/40 transition-all placeholder:text-white/20" />
            <button onClick={() => remove(i)}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/8 transition-all">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-white/25 italic py-1">No items yet.</p>}
      </div>
    </div>
  );
}

/* ── Save button ── */
export function SaveButton({ onClick, label = "Save Changes" }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick}
      className="w-full h-11 bg-primary text-black font-bold rounded-xl text-sm flex items-center justify-center gap-2 mt-2 transition-all hover:bg-primary/90"
      style={{ boxShadow: "0 0 20px hsl(38 91% 55% / 0.25)" }}>
      <Save className="w-4 h-4" /> {label}
    </button>
  );
}
