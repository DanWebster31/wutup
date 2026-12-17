"use client";

import { useMemo, useState, useTransition } from "react";
import { useCart } from "./cart/CartProvider";
import { useProductColor } from "./ProductColor";
import { formatMoney, inStock, priceRange, type Product, type Variant } from "@/lib/fourthwall-types";

const LOW_STOCK = 5;

type Option = { name: string; swatch?: string };

/** Distinct colors and sizes across the variants, in Fourthwall's order. */
function options(variants: Variant[]) {
  const colors = new Map<string, Option>();
  const sizes = new Map<string, Option>();
  for (const v of variants) {
    if (v.attributes.color?.name) colors.set(v.attributes.color.name, { name: v.attributes.color.name, swatch: v.attributes.color.swatch });
    if (v.attributes.size?.name) sizes.set(v.attributes.size.name, { name: v.attributes.size.name });
  }
  return { colors: [...colors.values()], sizes: [...sizes.values()] };
}

/**
 * Color swatches + size buttons (or one button per variant when Fourthwall gives neither),
 * the selected price, stock note and the Add to bag button. Sold-out choices stay visible but
 * crossed out. Add to bag puts the chosen variant in the cart and opens the drawer.
 */
export function VariantPicker({ product }: { product: Product }) {
  const { variants } = product;
  const { colors, sizes } = useMemo(() => options(variants), [variants]);
  const byNameOnly = !colors.length && !sizes.length && variants.length > 1;

  // Shared with the gallery, which shows the chosen colour's photos.
  const { color, setColor } = useProductColor();
  // Sizes start unpicked (so nobody buys the wrong one by accident) unless there's only one.
  const [size, setSize] = useState<string | undefined>(sizes.length === 1 ? sizes[0]!.name : undefined);
  const [variantId, setVariantId] = useState<string | undefined>(variants.length === 1 ? variants[0]!.id : undefined);

  const matching = (c = color, s = size) =>
    variants.find((v) => (!colors.length || v.attributes.color?.name === c) && (!sizes.length || v.attributes.size?.name === s));
  const selected = byNameOnly ? variants.find((v) => v.id === variantId) : variants.length === 1 ? variants[0] : matching();

  const soldOut = product.state.type === "SOLD_OUT" || !variants.some(inStock);
  const range = priceRange(product);
  const price = selected?.unitPrice ?? range?.from;
  const compareAt = selected?.compareAtPrice && selected.compareAtPrice.value > selected.unitPrice.value ? selected.compareAtPrice : null;
  const needs = byNameOnly ? "an option" : sizes.length && !size ? "a size" : colors.length && !color ? "a color" : null;
  const left = selected && selected.stock.type === "LIMITED" ? selected.stock.inStock : null;
  const canAdd = !soldOut && !!selected && inStock(selected);

  const { add } = useCart();
  const [adding, startAdding] = useTransition();
  const [error, setError] = useState<string | null>(null);
  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canAdd || !selected || adding) return;
    startAdding(async () => setError(await add(selected.id)));
  }

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      {price && (
        <p className="text-2xl font-semibold">
          {!selected && range?.varies && <span className="text-base font-normal text-ink-soft">From </span>}
          {formatMoney(price)}
          {compareAt && <s className="ml-2 text-lg font-normal text-ink-faint">{formatMoney(compareAt)}</s>}
        </p>
      )}

      {colors.length > 1 && (
        <fieldset>
          <legend className="label">
            Color: <span className="font-normal">{color ?? "pick one"}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const any = variants.some((v) => v.attributes.color?.name === c.name && inStock(v));
              return (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={color === c.name}
                  aria-label={`${c.name}${any ? "" : " (sold out)"}`}
                  title={c.name}
                  onClick={() => setColor(c.name)}
                  className={`h-11 w-11 rounded-full border-2 ring-offset-2 transition ${
                    color === c.name ? "border-ink ring-2 ring-ink" : "border-ink/15 hover:border-ink"
                  } ${any ? "" : "opacity-40"}`}
                  style={{ background: c.swatch || "#ddd" }}
                />
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 1 && (
        <fieldset>
          <legend className="label">
            Size{size ? `: ${size}` : ""}
          </legend>
          <div className="grid grid-cols-5 gap-2">
            {sizes.map((s) => {
              const v = matching(color, s.name);
              const available = !!v && inStock(v);
              return (
                <button
                  key={s.name}
                  type="button"
                  aria-pressed={size === s.name}
                  disabled={!available}
                  aria-label={`${s.name}${available ? "" : " (sold out)"}`}
                  onClick={() => setSize(s.name)}
                  className={`h-12 rounded-2xl border-2 font-display font-semibold transition ${
                    size === s.name ? "border-ink bg-ink text-white" : "border-ink/15 hover:border-ink"
                  } disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink/25 disabled:bg-paper disabled:text-ink-faint disabled:line-through disabled:hover:border-ink/25`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {byNameOnly && (
        <fieldset>
          <legend className="label">Options</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={variantId === v.id}
                disabled={!inStock(v)}
                onClick={() => setVariantId(v.id)}
                className={`rounded-2xl border-2 px-4 py-2.5 font-display font-semibold transition ${
                  variantId === v.id ? "border-ink bg-ink text-white" : "border-ink/15 hover:border-ink"
                } disabled:cursor-not-allowed disabled:text-ink-faint disabled:line-through`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <button
          type="submit"
          disabled={!canAdd}
          aria-disabled={adding}
          className="btn-primary w-full py-4 text-lg"
        >
          {adding ? "Adding…" : soldOut ? "Sold out" : selected && !inStock(selected) ? "That one's sold out" : needs ? `Pick ${needs}` : "Add to bag"}
        </button>
        {error && (
          <p role="alert" className="mt-2 rounded-2xl bg-pop-300/40 px-4 py-2 text-center text-sm">
            {error}
          </p>
        )}
        {left !== null && left > 0 && left <= LOW_STOCK && (
          <p role="status" className="mt-2 text-center text-sm font-semibold text-teal-700">
            Only {left} left
          </p>
        )}
      </div>
    </form>
  );
}
