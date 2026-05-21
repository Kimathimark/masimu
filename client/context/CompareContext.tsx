import React, { createContext, useContext, useState, ReactNode } from "react";
import type { Product } from "@/lib/products";

interface CompareContextType {
  compareList: Product[];
  toggleCompare: (p: Product) => boolean; // returns false if max reached
  clearCompare: () => void;
  isComparing: (id: string) => boolean;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareList, setCompareList] = useState<Product[]>([]);

  const toggleCompare = (p: Product): boolean => {
    // Read current state synchronously to decide before updating
    const prev = compareList;
    if (prev.find(x => x.id === p.id)) {
      setCompareList(prev.filter(x => x.id !== p.id));
      return true;
    }
    if (prev.length >= 2) return false;
    setCompareList([...prev, p]);
    return true;
  };

  const clearCompare = () => setCompareList([]);
  const isComparing = (id: string) => compareList.some(x => x.id === id);

  return (
    <CompareContext.Provider value={{ compareList, toggleCompare, clearCompare, isComparing }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within CompareProvider");
  return ctx;
}
