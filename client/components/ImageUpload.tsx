import { useRef } from "react";
import { Upload, X } from "lucide-react";

interface Props {
  value: string;
  onChange: (url: string) => void;
  className?: string;
  size?: "sm" | "md";
}

export default function ImageUpload({ value, onChange, className = "", size = "md" }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => onChange(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) handleFile(file);
  };

  const preview = size === "sm" ? "w-9 h-9" : "w-16 h-16";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* URL input */}
      <input
        type="text"
        value={value.startsWith("data:") ? "" : value}
        placeholder={value.startsWith("data:") ? "Uploaded ✓" : "https://... or upload →"}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 h-9 bg-white/5 border border-white/10 rounded-xl px-3 text-xs outline-none focus:border-primary/50 transition-all placeholder:text-white/20"
      />

      {/* Upload button */}
      <button
        type="button"
        onClick={() => ref.current?.click()}
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        title="Upload image from device"
        className="h-9 px-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-1.5 text-xs font-semibold text-white/50 hover:text-primary hover:border-primary/40 transition-all shrink-0"
      >
        <Upload className="w-3.5 h-3.5" /> Upload
      </button>

      {/* Preview */}
      {value && (
        <div className="relative shrink-0">
          <img src={value} alt="" className={`${preview} rounded-xl object-cover border border-white/10`} />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center"
          >
            <X className="w-2.5 h-2.5 text-white" />
          </button>
        </div>
      )}

      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={onInput} />
    </div>
  );
}
