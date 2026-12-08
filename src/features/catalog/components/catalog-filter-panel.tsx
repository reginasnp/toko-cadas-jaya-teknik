"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import type { CatalogFilters } from "../schemas";
import type { CategoryWithCount } from "../types";

const STEP = 10_000;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5 border-t border-ink-200 pt-4 first-of-type:border-0 first-of-type:pt-0">
      <h3 className="text-sm font-bold text-ink-900">{title}</h3>
      {children}
    </section>
  );
}

function Radio({ checked, onClick, children }: { checked: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className="flex items-center gap-2.5 text-left text-sm font-medium text-ink-900 hover:text-brand-700"
    >
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
          checked ? "border-brand-600" : "border-[#B6C2CD]",
        )}
      >
        {checked ? <span className="size-2.5 rounded-full bg-brand-600" /> : null}
      </span>
      {children}
    </button>
  );
}

function Check({
  checked,
  onClick,
  label,
  count,
}: {
  checked: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onClick}
      className="flex items-center gap-2.5 text-left text-sm font-medium text-ink-900 hover:text-brand-700"
    >
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-[5px] border-2",
          checked ? "border-brand-600 bg-brand-600" : "border-[#B6C2CD] bg-white",
        )}
      >
        {checked ? <CheckIcon className="size-3.5 text-white" strokeWidth={3} /> : null}
      </span>
      <span className="flex-1">{label}</span>
      <span className="text-xs font-normal text-ink-500">{count}</span>
    </button>
  );
}

/**
 * Panel filter katalog untuk desktop. Setiap perubahan langsung diterapkan
 * lewat URL, sama seperti chip di mobile.
 */
export function CatalogFilterPanel({
  filters,
  categories,
  onChange,
  onReset,
}: {
  filters: CatalogFilters;
  categories: CategoryWithCount[];
  onChange: (changes: Partial<CatalogFilters>) => void;
  onReset: () => void;
}) {
  const trpc = useTRPC();
  const { data: bounds } = useSuspenseQuery(trpc.catalog.priceRange.queryOptions());
  const lo = Math.floor(bounds.min / STEP) * STEP;
  const hi = Math.max(Math.ceil(bounds.max / STEP) * STEP, lo + STEP);

  const committed = { min: filters.minPrice ?? lo, max: filters.maxPrice ?? hi };
  const [draft, setDraft] = useState(committed);
  const [seen, setSeen] = useState(committed);
  if (seen.min !== committed.min || seen.max !== committed.max) {
    setSeen(committed);
    setDraft(committed);
  }
  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const commitPrice = () =>
    onChange({
      minPrice: draft.min <= lo ? undefined : draft.min,
      maxPrice: draft.max >= hi ? undefined : draft.max,
    });

  return (
    <aside
      aria-label="Filter produk"
      className="sticky top-[176px] flex w-[264px] shrink-0 flex-col gap-4 self-start rounded-xl border border-ink-200 bg-white p-5"
    >
      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-lg font-bold text-ink-900">Filter</h2>
        <button type="button" onClick={onReset} className="text-[13px] font-bold text-brand-600 hover:underline">
          Reset
        </button>
      </div>

      <Section title="Kondisi">
        <div role="radiogroup" aria-label="Kondisi" className="flex flex-col gap-2.5">
          <Radio checked={!filters.condition} onClick={() => onChange({ condition: undefined })}>
            Semua
          </Radio>
          <Radio checked={filters.condition === "baru"} onClick={() => onChange({ condition: "baru" })}>
            Baru
          </Radio>
          <Radio checked={filters.condition === "bekas"} onClick={() => onChange({ condition: "bekas" })}>
            Bekas
          </Radio>
        </div>
      </Section>

      {categories.length > 0 ? (
        <Section title="Kategori">
          <div className="flex max-h-[300px] flex-col gap-2.5 overflow-y-auto">
            {categories.map((category) => (
              <Check
                key={category.id}
                label={category.name}
                count={category.productCount}
                checked={filters.categorySlug === category.slug}
                onClick={() =>
                  onChange({
                    categorySlug: filters.categorySlug === category.slug ? undefined : category.slug,
                  })
                }
              />
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="Rentang harga">
        <div className="flex items-center gap-1.5">
          <span className="flex h-[42px] flex-1 items-center rounded-lg border-[1.5px] border-ink-200 px-2.5 text-[13px] text-ink-900">
            {formatRupiah(draft.min)}
          </span>
          <span className="text-sm text-ink-500">–</span>
          <span className="flex h-[42px] flex-1 items-center rounded-lg border-[1.5px] border-ink-200 px-2.5 text-[13px] text-ink-900">
            {formatRupiah(draft.max)}
          </span>
        </div>
        <div className="relative mx-2 h-7">
          <span className="absolute inset-x-0 top-3 h-1 rounded-sm bg-ink-200" />
          <span
            className="absolute top-3 h-1 rounded-sm bg-brand-600"
            style={{ left: `${pct(draft.min)}%`, right: `${100 - pct(draft.max)}%` }}
          />
          <input
            type="range"
            aria-label="Harga minimum"
            className="cjt-range"
            min={lo}
            max={hi}
            step={STEP}
            value={draft.min}
            onChange={(e) => setDraft((d) => ({ ...d, min: Math.min(Number(e.target.value), d.max - STEP) }))}
            onPointerUp={commitPrice}
            onKeyUp={commitPrice}
          />
          <input
            type="range"
            aria-label="Harga maksimum"
            className="cjt-range"
            min={lo}
            max={hi}
            step={STEP}
            value={draft.max}
            onChange={(e) => setDraft((d) => ({ ...d, max: Math.max(Number(e.target.value), d.min + STEP) }))}
            onPointerUp={commitPrice}
            onKeyUp={commitPrice}
          />
        </div>
      </Section>

      <Section title="Ketersediaan">
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(filters.inStock)}
          onClick={() => onChange({ inStock: filters.inStock ? undefined : true })}
          className="flex items-center gap-2 text-left"
        >
          <span className="flex-1 text-sm font-medium text-ink-900">Hanya yang tersedia</span>
          <span
            className={cn(
              "relative h-[26px] w-11 rounded-full transition-colors",
              filters.inStock ? "bg-brand-600" : "bg-ink-300",
            )}
          >
            <span
              className={cn(
                "absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.3)] transition-all",
                filters.inStock ? "left-[21px]" : "left-[3px]",
              )}
            />
          </span>
        </button>
      </Section>
    </aside>
  );
}
