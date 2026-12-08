"use client";

import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRightIcon, StoreIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { Stars } from "@/components/shared";
import { todayHours } from "@/features/admin-settings/hours";
import { ProductReviews } from "@/features/reviews";
import { formatRating, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { catalogHref, RELATED_LIMIT, relatedProductsInput } from "../schemas";
import type { ProductDetail } from "../types";
import { ProductBuyBar, ProductBuyPanel } from "./product-buy-box";
import { ProductBadge, ProductCard } from "./product-card";
import { ProductGallery } from "./product-gallery";

function Divider() {
  return <div className="h-2 shrink-0 bg-ink-50 lg:h-6 lg:bg-transparent" />;
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-ink-200 py-[9px] last:border-b-0 lg:py-3">
      <dt className="w-[110px] shrink-0 text-sm text-ink-500 lg:w-[200px]">{label}</dt>
      <dd className="min-w-0 flex-1 text-sm font-medium text-ink-900">{value}</dd>
    </div>
  );
}

function StoreCard({ className }: { className?: string }) {
  const trpc = useTRPC();
  const { data } = useQuery(trpc.settings.get.queryOptions());
  const hours = data?.openingHours ? todayHours(data.openingHours) : null;
  return (
    <section
      className={cn(
        "flex items-center gap-2.5 bg-white p-3 lg:gap-3 lg:rounded-xl lg:border lg:border-ink-200 lg:p-3.5",
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-brand-100 lg:size-12">
        <StoreIcon className="size-6 text-brand-600" strokeWidth={1.8} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] font-bold text-ink-900">Cadas Jaya Teknik</p>
        {hours ? (
          <p className={cn("text-xs font-medium", hours.open ? "text-success" : "text-ink-500")}>
            {hours.open
              ? `Buka hari ini ${hours.from.replace(":", ".")} – ${hours.to.replace(":", ".")}`
              : "Tutup hari ini"}
          </p>
        ) : null}
      </div>
      <Link
        href="/kontak"
        className="rounded-lg border-[1.5px] border-brand-600 px-3 py-2 text-[13px] font-bold text-brand-700 hover:bg-brand-50 lg:px-3.5 lg:py-[9px]"
      >
        Lihat kontak
      </Link>
    </section>
  );
}

function RelatedProducts({ product }: { product: ProductDetail }) {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.catalog.products.queryOptions(relatedProductsInput(product.categorySlug))
  );
  const items = data.items.filter((p) => p.id !== product.id).slice(0, RELATED_LIMIT);
  if (items.length === 0) return null;
  return (
    <>
      <Divider />
      <section className="flex flex-col gap-2.5 bg-white p-3 lg:gap-4 lg:bg-transparent lg:p-0" aria-labelledby="produk-serupa">
        <div className="flex items-center">
          <h2 id="produk-serupa" className="flex-1 text-base font-bold text-ink-900 lg:text-[22px]">
            Produk serupa
          </h2>
          <Link
            href={catalogHref({ categorySlug: product.categorySlug })}
            className="text-[13px] font-bold text-brand-600 lg:text-sm"
          >
            Semua
          </Link>
        </div>
        <div className="cjt-no-scrollbar flex gap-2.5 overflow-x-auto lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible">
          {items.map((item) => (
            <ProductCard key={item.id} product={item} className="w-[138px] shrink-0 lg:w-auto" />
          ))}
        </div>
      </section>
    </>
  );
}

type InfoTab = "spek" | "deskripsi" | "ambil";

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "-mb-px border-b-[3px] px-1 py-3.5 text-[15px]",
        active ? "border-brand-600 font-bold text-brand-700" : "border-transparent font-medium text-ink-500 hover:text-ink-900",
      )}
    >
      {children}
    </button>
  );
}

function Breadcrumb({ product }: { product: ProductDetail }) {
  const sep = <ChevronRightIcon className="size-3.5 shrink-0 text-ink-400" />;
  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 py-[18px] text-[13px] font-medium lg:flex">
      <Link href="/" className="text-brand-600 hover:underline">
        Beranda
      </Link>
      {sep}
      <Link href="/produk" className="text-brand-600 hover:underline">
        Katalog
      </Link>
      {sep}
      <Link href={catalogHref({ categorySlug: product.categorySlug })} className="text-brand-600 hover:underline">
        {product.categoryName}
      </Link>
      {sep}
      <span className="truncate text-ink-500">{product.name}</span>
    </nav>
  );
}

export function ProductDetailView({ slug }: { slug: string }) {
  const trpc = useTRPC();
  const { data: product } = useSuspenseQuery(trpc.catalog.productBySlug.queryOptions({ slug }));
  const [tab, setTab] = useState<InfoTab>("spek");
  const available = Math.max(0, Number(product.available));
  const used = product.condition === "bekas";
  const specs = Object.entries(product.specs ?? {}).filter(([key, value]) => key && value);

  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <Breadcrumb product={product} />
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-9">
        <div className="lg:w-[560px] lg:shrink-0">
          <ProductGallery productId={product.id} images={product.images} name={product.name} />
        </div>

        <div className="flex min-w-0 flex-col lg:flex-1 lg:gap-3.5">
          <section className="flex flex-col gap-2 bg-white p-3 lg:gap-3.5 lg:bg-transparent lg:p-0">
            <div className="flex items-center gap-1.5 lg:order-1 lg:gap-2">
              <ProductBadge kind={product.condition} />
              {available <= 0 ? <ProductBadge kind="habis" /> : null}
            </div>
            <p className="text-[26px] leading-[1.35] font-bold text-brand-700 lg:order-4 lg:text-4xl lg:leading-tight">
              {formatRupiah(product.price)}
            </p>
            <h1 className="text-base leading-[1.35] font-medium text-ink-900 lg:order-2 lg:text-[28px] lg:leading-tight lg:font-bold">
              {product.name}
            </h1>
            {product.ratingAvg !== null ? (
              <a href="#ulasan" className="flex items-center gap-1.5 lg:order-3 lg:gap-2">
                <Stars value={product.ratingAvg} label={`Rating rata-rata ${formatRating(product.ratingAvg)} dari 5`} />
                <span className="text-[13px] font-bold text-ink-900 lg:text-[15px]">{formatRating(product.ratingAvg)}</span>
                <span className="text-[13px] text-ink-500 lg:text-[15px] lg:font-medium lg:text-brand-600">
                  · {product.reviewCount} ulasan
                </span>
              </a>
            ) : (
              <div className="flex items-center gap-1.5 lg:order-3">
                <Stars value={0} label="Belum ada rating" />
                <span className="text-[13px] text-ink-500">Belum ada ulasan</span>
              </div>
            )}
            {available > 0 ? (
              <p className={cn("hidden text-[15px] font-bold lg:order-5 lg:block", used ? "text-warning" : "text-success")}>
                Stok tersedia: {available} unit
              </p>
            ) : null}
            {used && available > 0 ? (
              <div className="flex gap-2.5 rounded-[10px] border border-warning-border bg-warning-soft p-3 lg:order-6">
                <TriangleAlertIcon className="size-5 shrink-0 text-warning" strokeWidth={2} />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-bold text-warning">Barang bekas, stok {available} unit</p>
                  <p className="text-[13px] text-ink-900">
                    {available === 1
                      ? "Hanya tersisa 1 unit. Barang diamankan untukmu begitu kamu checkout, jadi tidak bisa dipesan orang lain."
                      : `Tersisa ${available} unit. Barang diamankan untukmu begitu kamu checkout.`}
                  </p>
                </div>
              </div>
            ) : null}
            {available <= 0 ? (
              <div className="flex gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3 lg:order-6">
                <TriangleAlertIcon className="size-5 shrink-0 text-error" strokeWidth={2} />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-bold text-error">Stok habis</p>
                  <p className="text-[13px] text-ink-900">
                    Unit ini sedang tidak tersedia. Cek lagi nanti atau lihat produk serupa di bawah.
                  </p>
                </div>
              </div>
            ) : null}
          </section>
          <ProductBuyPanel product={product} className="hidden lg:flex" />
          <StoreCard className="hidden lg:flex" />
        </div>
      </div>

      <Divider />
      <div className="flex flex-col lg:rounded-xl lg:border lg:border-ink-200 lg:bg-white lg:px-5 lg:pb-5">
        <div role="tablist" aria-label="Informasi produk" className="hidden gap-7 border-b border-ink-200 lg:flex">
          <TabButton active={tab === "spek"} onClick={() => setTab("spek")}>
            Spesifikasi
          </TabButton>
          <TabButton active={tab === "deskripsi"} onClick={() => setTab("deskripsi")}>
            Deskripsi
          </TabButton>
          <TabButton active={tab === "ambil"} onClick={() => setTab("ambil")}>
            Pengambilan dan pembayaran
          </TabButton>
          <a
            href="#ulasan"
            className="px-1 py-3.5 text-[15px] font-medium text-ink-500 hover:text-ink-900"
          >
            Ulasan ({product.reviewCount})
          </a>
        </div>
        <section className={cn("bg-white p-3 lg:max-w-[640px] lg:px-0 lg:pt-2 lg:pb-0", tab !== "spek" && "lg:hidden")}>
          <h2 className="text-base font-bold text-ink-900 lg:sr-only">Spesifikasi</h2>
          <dl className="flex flex-col">
            <SpecRow label="Kondisi" value={used ? "Bekas" : "Baru"} />
            <SpecRow label="Kategori" value={product.categoryName} />
            {specs.map(([key, value]) => (
              <SpecRow key={key} label={key} value={value} />
            ))}
            <SpecRow label="Stok" value={`${available} unit`} />
          </dl>
        </section>

        <div className="lg:hidden">
          <Divider />
        </div>
        <section
          className={cn(
            "flex flex-col gap-2 bg-white p-3 lg:max-w-[640px] lg:px-0 lg:pt-5 lg:pb-0",
            tab !== "deskripsi" && "lg:hidden",
          )}
        >
          <h2 className="text-base font-bold text-ink-900 lg:sr-only">Deskripsi produk</h2>
          <p className="text-sm leading-normal whitespace-pre-line text-ink-900 lg:text-[15px] lg:leading-[1.6]">
            {product.description || "Deskripsi belum diisi untuk produk ini."}
          </p>
        </section>
        <section className={cn("hidden max-w-[640px] flex-col gap-2 pt-5", tab === "ambil" && "lg:flex")}>
          <h2 className="sr-only">Pengambilan dan pembayaran</h2>
          <p className="text-[15px] leading-[1.6] text-ink-900">
            Pilih dikirim atau ambil sendiri di toko saat checkout. Pembayaran bisa tunai saat barang diambil
            atau transfer bank. Untuk transfer, unggah bukti pembayaran dari halaman pesanan agar toko bisa
            memeriksanya.
          </p>
          <p className="text-[15px] leading-[1.6] text-ink-900">
            Barang diamankan untukmu begitu kamu checkout, jadi tidak bisa dipesan orang lain selama batas
            waktu pembayaran.
          </p>
        </section>
      </div>

      <Divider />
      <ProductReviews productId={product.id} ratingAvg={product.ratingAvg} reviewCount={product.reviewCount} />

      <div className="lg:hidden">
        <Divider />
        <StoreCard />
      </div>

      <Suspense fallback={null}>
        <RelatedProducts product={product} />
      </Suspense>

      <ProductBuyBar product={product} />
    </div>
  );
}
