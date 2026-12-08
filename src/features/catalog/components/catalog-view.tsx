"use client";

import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDownUpIcon, ChevronDownIcon, ChevronRightIcon, RefreshCwIcon, SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MButton } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";
import { useScrollHidden } from "@/components/mobile/use-scroll-hidden";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useCatalogNavigation } from "../hooks/use-catalog-navigation";
import {
  CATALOG_PAGE_SIZE,
  hasActiveFilters,
  SORT_OPTIONS,
  toProductListInput,
  type CatalogFilters,
  type CatalogSort,
} from "../schemas";
import type { ProductSummary } from "../types";
import { CatalogFilterPanel } from "./catalog-filter-panel";
import { CatalogFilterSheet } from "./catalog-filter-sheet";
import { CatalogSearch } from "./catalog-search";
import { ProductCard } from "./product-card";
import { ProductCardSkeleton } from "./skeletons";

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-[34px] shrink-0 items-center rounded-[17px] border-[1.5px] px-3.5 text-[13px] font-bold whitespace-nowrap",
        active ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-900",
      )}
    >
      {children}
    </button>
  );
}

function emptyDescription(filters: CatalogFilters) {
  const parts: string[] = [];
  if (filters.condition) parts.push(`filter ${filters.condition === "baru" ? "Baru" : "Bekas"}`);
  if (filters.maxPrice !== undefined) parts.push(`harga di bawah ${formatRupiah(filters.maxPrice)}`);
  else if (filters.minPrice !== undefined) parts.push(`harga mulai ${formatRupiah(filters.minPrice)}`);
  if (filters.inStock) parts.push("stok tersedia");
  const target = filters.q ? `Tidak ada hasil untuk "${filters.q}"` : "Tidak ada hasil";
  const withFilters = parts.length > 0 ? ` dengan ${parts.join(" dan ")}` : "";
  return `${target}${withFilters}. Coba kata kunci lain atau longgarkan filter.`;
}

function MoreProducts({
  filters,
  firstPageCount,
  total,
}: {
  filters: CatalogFilters;
  firstPageCount: number;
  total: number;
}) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [items, setItems] = useState<ProductSummary[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const loaded = firstPageCount + items.length;
  const done = loaded >= total;

  useEffect(() => {
    const node = sentinel.current;
    if (!node || done) return;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || loading) return;
        setLoading(true);
        try {
          const next = await queryClient.fetchQuery(
            trpc.catalog.products.queryOptions({ ...toProductListInput(filters), page: page + 1 })
          );
          setItems((prev) => [...prev, ...next.items]);
          setPage(page + 1);
        } finally {
          setLoading(false);
        }
      },
      { rootMargin: "240px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [done, loading, page, filters, queryClient, trpc]);

  return (
    <>
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
      {done ? null : (
        <div ref={sentinel} className="col-span-2 grid grid-cols-2 gap-2.5 lg:col-span-4 lg:grid-cols-4 lg:gap-4">
          {loading ? (
            <>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton className="hidden lg:block" />
              <ProductCardSkeleton className="hidden lg:block" />
            </>
          ) : null}
        </div>
      )}
    </>
  );
}

function shortRupiah(value: number) {
  if (value >= 1_000_000) return `Rp${(value / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  if (value >= 1_000) return `Rp${Math.round(value / 1_000)} rb`;
  return formatRupiah(value);
}

function ActivePill({ onRemove, children }: { onRemove: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex items-center gap-1 rounded-md bg-brand-100 px-2 py-[3px] text-[11px] font-bold text-brand-700 hover:bg-brand-200"
    >
      {children}
      <XIcon className="size-3" strokeWidth={2.6} aria-label="Hapus" />
    </button>
  );
}

function Breadcrumb({ current }: { current?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 py-[18px] text-[13px] font-medium lg:flex">
      <Link href="/" className="text-brand-600 hover:underline">
        Beranda
      </Link>
      <ChevronRightIcon className="size-3.5 text-ink-400" />
      {current ? (
        <>
          <Link href="/produk" className="text-brand-600 hover:underline">
            Katalog
          </Link>
          <ChevronRightIcon className="size-3.5 text-ink-400" />
          <span className="text-ink-500">{current}</span>
        </>
      ) : (
        <span className="text-ink-500">Katalog</span>
      )}
    </nav>
  );
}

export function CatalogView({ filters }: { filters: CatalogFilters }) {
  const trpc = useTRPC();
  const { data: list } = useSuspenseQuery(
    trpc.catalog.products.queryOptions(toProductListInput(filters))
  );
  const { data: categories } = useSuspenseQuery(trpc.catalog.categories.queryOptions());
  const { update, reset, isPending } = useCatalogNavigation(filters);
  const [filterOpen, setFilterOpen] = useState(false);

  const filtered = hasActiveFilters(filters);
  const activeCount = [
    filters.categorySlug,
    filters.condition,
    filters.minPrice !== undefined || filters.maxPrice !== undefined ? "harga" : undefined,
    filters.inStock ? "stok" : undefined,
  ].filter(Boolean).length;
  const sortLabel = SORT_OPTIONS.find((o) => o.value === filters.sort)?.label ?? "Terbaru";
  const allActive = !filters.condition && !filters.categorySlug;
  const queryKey = JSON.stringify({ ...filters, page: 1 });
  const scrolledDown = useScrollHidden();
  const activeCategory = categories.find((c) => c.slug === filters.categorySlug);

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Katalog produk" backHref="/" className="lg:hidden" />
      <Breadcrumb current={activeCategory?.name ?? (filters.q ? `Hasil "${filters.q}"` : undefined)} />
      <div className="flex flex-1 flex-col lg:flex-row lg:gap-6">
      <div className="hidden lg:block">
        <CatalogFilterPanel filters={filters} categories={categories} onChange={(changes) => update(changes)} onReset={reset} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
      <div
        className={cn(
          "sticky top-14 z-10 flex flex-col gap-2.5 border-b border-ink-200 bg-white px-3 py-2.5 transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden",
          scrolledDown && "-translate-y-full",
        )}
      >
        <div className="flex items-center gap-2">
          <CatalogSearch value={filters.q ?? ""} onSearch={(q) => update({ q })} className="flex-1" />
          <button
            type="button"
            aria-label="Filter"
            onClick={() => setFilterOpen(true)}
            className="relative flex size-11 shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-brand-600 text-brand-600"
          >
            <SlidersHorizontalIcon className="size-[22px]" strokeWidth={2} />
            {activeCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 flex size-[18px] items-center justify-center rounded-full bg-accent-yellow text-[11px] font-bold text-ink-900">
                {activeCount}
              </span>
            ) : null}
          </button>
        </div>
        <div className="cjt-no-scrollbar flex gap-2 overflow-x-auto">
          <FilterChip active={allActive} onClick={() => update({ condition: undefined, categorySlug: undefined })}>
            Semua
          </FilterChip>
          <FilterChip
            active={filters.condition === "baru"}
            onClick={() => update({ condition: filters.condition === "baru" ? undefined : "baru" })}
          >
            Baru
          </FilterChip>
          <FilterChip
            active={filters.condition === "bekas"}
            onClick={() => update({ condition: filters.condition === "bekas" ? undefined : "bekas" })}
          >
            Bekas
          </FilterChip>
          {categories.map((category) => (
            <FilterChip
              key={category.id}
              active={filters.categorySlug === category.slug}
              onClick={() =>
                update({ categorySlug: filters.categorySlug === category.slug ? undefined : category.slug })
              }
            >
              {category.name}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 px-3 pt-2.5 lg:px-0 lg:pt-0">
        <p className="flex-1 text-[13px] font-medium text-ink-500 lg:text-sm" aria-live="polite">
          {list.total} produk ditemukan
        </p>
        <span className="hidden text-[13px] text-ink-500 lg:inline">Urutkan</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-1 text-[13px] font-bold text-brand-700 lg:h-10 lg:min-w-[160px] lg:justify-between lg:rounded-lg lg:border-[1.5px] lg:border-ink-200 lg:bg-white lg:px-3.5 lg:text-sm lg:text-ink-900"
            >
              <ArrowDownUpIcon className="size-4" />
              {sortLabel}
              <ChevronDownIcon className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup
              value={filters.sort}
              onValueChange={(value) => update({ sort: value as CatalogSort })}
            >
              {SORT_OPTIONS.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered ? (
        <div className="hidden flex-wrap gap-2 pt-3 lg:flex">
          {filters.q ? <ActivePill onRemove={() => update({ q: undefined })}>&quot;{filters.q}&quot;</ActivePill> : null}
          {filters.condition ? (
            <ActivePill onRemove={() => update({ condition: undefined })}>
              {filters.condition === "baru" ? "Baru" : "Bekas"}
            </ActivePill>
          ) : null}
          {activeCategory ? (
            <ActivePill onRemove={() => update({ categorySlug: undefined })}>{activeCategory.name}</ActivePill>
          ) : null}
          {filters.minPrice !== undefined || filters.maxPrice !== undefined ? (
            <ActivePill onRemove={() => update({ minPrice: undefined, maxPrice: undefined })}>
              {filters.minPrice !== undefined ? shortRupiah(filters.minPrice) : "Rp0"} –{" "}
              {filters.maxPrice !== undefined ? shortRupiah(filters.maxPrice) : "maks"}
            </ActivePill>
          ) : null}
          {filters.inStock ? (
            <ActivePill onRemove={() => update({ inStock: undefined })}>Stok tersedia</ActivePill>
          ) : null}
        </div>
      ) : null}

      {list.items.length === 0 ? (
        <div className="flex flex-col items-center gap-2.5 px-6 py-14 text-center lg:mt-4 lg:rounded-xl lg:border lg:border-ink-200 lg:bg-white lg:py-20">
          <span className="flex size-24 items-center justify-center rounded-full bg-brand-100">
            <SearchIcon className="size-11 text-brand-600" strokeWidth={1.6} />
          </span>
          <h2 className="text-lg font-bold text-ink-900">
            {filtered ? "Produk tidak ditemukan" : "Belum ada produk"}
          </h2>
          <p className="max-w-[290px] text-sm text-ink-500 lg:max-w-[420px]">
            {filtered
              ? emptyDescription(filters)
              : "Produk akan tampil di sini setelah ditambahkan oleh toko."}
          </p>
          {filtered ? (
            <div className="mt-1.5 flex flex-col items-center gap-2.5 lg:flex-row">
              <MButton size="sm" className="h-[46px] px-6" onClick={reset}>
                <RefreshCwIcon className="size-[18px]" />
                Reset filter
              </MButton>
              <MButton
                variant="secondary"
                className="h-[46px] px-6"
                onClick={() => update({ q: undefined, condition: undefined, categorySlug: undefined })}
              >
                Lihat semua produk
              </MButton>
            </div>
          ) : null}
        </div>
      ) : (
        <div
          className={cn(
            "grid grid-cols-2 gap-2.5 px-3 py-2.5 transition-opacity lg:grid-cols-4 lg:gap-4 lg:px-0 lg:pt-4",
            isPending && "pointer-events-none opacity-60",
          )}
          aria-busy={isPending}
        >
          {list.items.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 8} />
          ))}
          {list.total > CATALOG_PAGE_SIZE ? (
            <MoreProducts
              key={queryKey}
              filters={filters}
              firstPageCount={list.items.length}
              total={list.total}
            />
          ) : null}
        </div>
      )}
      </div>
      </div>

      <CatalogFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        categories={categories}
        onApply={(draft) => update(draft)}
      />
    </div>
  );
}
