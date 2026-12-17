"use client";

import { createContext, useContext, useState } from "react";

type Ctx = { color: string | undefined; setColor: (c: string) => void };

const ProductColorContext = createContext<Ctx | null>(null);

/**
 * The colour picked on a product page, shared by the picker (which sets it) and the gallery
 * (which shows that colour's photos). Wraps both on the product page.
 */
export function ProductColorProvider({ initial, children }: { initial: string | undefined; children: React.ReactNode }) {
  const [color, setColor] = useState(initial);
  return <ProductColorContext.Provider value={{ color, setColor }}>{children}</ProductColorContext.Provider>;
}

export function useProductColor(): Ctx {
  const ctx = useContext(ProductColorContext);
  if (!ctx) throw new Error("useProductColor needs a ProductColorProvider");
  return ctx;
}
