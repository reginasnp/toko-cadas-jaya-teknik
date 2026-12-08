import { LayoutGridIcon, MoreHorizontalIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { catalogHref, ProductCard, ProductImage, type ProductCardData } from "@/features/catalog";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { categoryIcon } from "./category-icon";

const MAX_CATEGORIES = 8;

type Category = { id: string; name: string; slug: string; icon: string | null };

function SectionHead({
  title,
  href,
  linkLabel,
  tone = "default",
}: {
  title: string;
  href: string;
  linkLabel: string;
  tone?: "default" | "warning";
}) {
  return (
    <div className="flex items-center gap-2">
      {tone === "warning" ? <TriangleAlertIcon className="size-[22px] text-warning" strokeWidth={2} /> : null}
      <h2 className={cn("flex-1 text-[22px] font-bold", tone === "warning" ? "text-warning" : "text-ink-900")}>
        {title}
      </h2>
      <Link href={href} className="text-sm font-bold text-brand-600 hover:underline">
        {linkLabel}
      </Link>
    </div>
  );
}

function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <div className="grid grid-cols-5 gap-5">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={index < 5} />
      ))}
    </div>
  );
}

function CategoryTile({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Link href={href} className="group flex flex-col items-center gap-2">
      <span className="flex size-[68px] items-center justify-center rounded-[20px] bg-brand-100 transition-colors group-hover:bg-brand-200">
        <Icon className="size-8 text-brand-600" strokeWidth={1.7} />
      </span>
      <span className="line-clamp-1 w-full text-center text-[13px] font-medium text-ink-900">{label}</span>
    </Link>
  );
}

export function HomeDesktop({
  categories,
  featured,
  used,
  recommended,
  heroImages,
}: {
  categories: Category[];
  featured: ProductCardData[];
  used: ProductCardData[];
  recommended: ProductCardData[];
  heroImages: string[];
}) {
  const shown = categories.slice(0, MAX_CATEGORIES);
  const tiles = heroImages.slice(0, 4);
  return (
    <div className="hidden flex-col gap-7 pt-6 lg:flex">
      <section className="relative flex h-[300px] overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500">
        <div className="flex flex-1 flex-col justify-center gap-3.5 px-16">
          <span className="w-fit rounded-md bg-accent-yellow px-2 py-[3px] text-[11px] font-bold text-ink-900">
            Cadas Jaya Teknik
          </span>
          <h1 className="max-w-[520px] text-[40px] leading-[1.15] font-bold text-white">
            Alat teknik baru dan bekas, harga dan stok jelas
          </h1>
          <p className="max-w-[480px] text-base leading-[1.45] text-[#CFE4F6]">
            Pilih bor, gerinda, kompresor, dan mesin lain. Pesan lewat website, bayar tunai atau transfer.
          </p>
          <div className="flex gap-3 pt-1">
            <Link
              href="/produk"
              className="flex h-[50px] items-center rounded-[10px] bg-white px-[26px] text-[15px] font-bold text-brand-700 hover:bg-brand-50"
            >
              Lihat katalog
            </Link>
            <Link
              href={catalogHref({ condition: "bekas" })}
              className="flex h-[50px] items-center rounded-[10px] border-[1.5px] border-white px-[22px] text-[15px] font-bold text-white hover:bg-white/10"
            >
              Barang bekas
            </Link>
          </div>
        </div>
        {tiles.length > 0 ? (
          <div className="grid w-[520px] shrink-0 grid-cols-2 content-center gap-3 py-6 pr-6">
            {tiles.map((src, i) => (
              <div
                key={src + i}
                className="relative h-[124px] overflow-hidden rounded-[14px] bg-gradient-to-br from-[#DCEBF8] to-brand-200"
              >
                <ProductImage src={src} alt="" loading="eager" className="absolute inset-0 size-full object-cover" />
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section aria-label="Kategori" className="grid grid-cols-10 gap-3">
        <CategoryTile href="/produk" label="Semua" icon={LayoutGridIcon} />
        {shown.map((category) => (
          <CategoryTile
            key={category.id}
            href={catalogHref({ categorySlug: category.slug })}
            label={category.name}
            icon={categoryIcon(category.slug, category.icon)}
          />
        ))}
        {categories.length > MAX_CATEGORIES ? (
          <CategoryTile href="/produk" label="Lainnya" icon={MoreHorizontalIcon} />
        ) : null}
      </section>

      {featured.length > 0 ? (
        <section className="flex flex-col gap-4">
          <SectionHead title="Unggulan minggu ini" href={catalogHref({ condition: "baru" })} linkLabel="Lihat semua" />
          <ProductGrid products={featured} />
        </section>
      ) : null}

      {used.length > 0 ? (
        <section className="flex flex-col gap-4 rounded-2xl bg-warning-soft p-6">
          <SectionHead
            title="Barang bekas, jumlah terbatas"
            href={catalogHref({ condition: "bekas" })}
            linkLabel="Lihat semua bekas"
            tone="warning"
          />
          <ProductGrid products={used} />
        </section>
      ) : null}

      {recommended.length > 0 ? (
        <section className="flex flex-col gap-4">
          <SectionHead title="Rekomendasi untukmu" href="/produk" linkLabel="Lihat semua" />
          <ProductGrid products={recommended} />
        </section>
      ) : null}

      {featured.length === 0 && used.length === 0 && recommended.length === 0 ? (
        <p className="rounded-xl border border-dashed border-ink-300 bg-white px-6 py-16 text-center text-sm text-ink-500">
          Produk sedang kami siapkan. Cek lagi sebentar lagi, atau hubungi toko.
        </p>
      ) : null}
    </div>
  );
}
