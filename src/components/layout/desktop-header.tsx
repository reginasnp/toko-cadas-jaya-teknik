"use client";

import { useQuery } from "@tanstack/react-query";
import { BellIcon, SearchIcon, ShoppingCartIcon, TruckIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CountBadge } from "@/components/mobile/count-badge";
import { useCartCount } from "@/features/cart";
import { useUnreadNotifications } from "@/features/notifications";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { DESKTOP_CONTAINER } from "./desktop";

const MAX_CATEGORY_LINKS = 9;

export function DesktopLogo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <Link href="/" aria-label="Cadas Jaya Teknik, beranda" className="flex shrink-0 items-center gap-3">
      <span
        className={cn(
          "flex size-[46px] items-center justify-center rounded-xl",
          tone === "light" ? "bg-white/10" : "bg-brand-700",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" className="size-10" />
      </span>
      <span className="flex flex-col gap-0.5">
        <span
          className={cn(
            "text-xl leading-none font-bold",
            tone === "light" ? "text-white" : "text-brand-700",
          )}
        >
          Cadas Jaya
        </span>
        <span
          className={cn(
            "text-[11px] leading-none font-bold tracking-[3px]",
            tone === "light" ? "text-brand-300" : "text-brand-600",
          )}
        >
          TEKNIK
        </span>
      </span>
    </Link>
  );
}

function HeaderIcon({
  href,
  label,
  count,
  children,
}: {
  href: string;
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={count > 0 ? `${label}, ${count}` : label}
      className="relative flex size-12 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10"
    >
      {children}
      <CountBadge count={count} className="absolute top-0.5 right-0" />
    </Link>
  );
}

function HeaderSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const current = pathname === "/produk" ? (params.get("q") ?? "") : "";
  return (
    <form
      role="search"
      key={current}
      className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[10px] bg-white pr-1.5 pl-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q");
        const text = typeof q === "string" ? q.trim() : "";
        router.push(text ? `/produk?q=${encodeURIComponent(text)}` : "/produk");
      }}
    >
      <SearchIcon className="size-5 shrink-0 text-brand-600" strokeWidth={2} />
      <input
        type="search"
        name="q"
        defaultValue={current}
        aria-label="Cari produk"
        placeholder="Cari bor, gerinda, kompresor, trafo las"
        className="min-w-0 flex-1 bg-transparent text-[15px] text-ink-900 outline-none placeholder:text-ink-500 [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        className="h-9 shrink-0 rounded-lg bg-brand-600 px-5 text-sm font-bold text-white hover:bg-brand-700"
      >
        Cari
      </button>
    </form>
  );
}

function AccountLink() {
  const { data: session, isPending } = useSession();
  if (isPending) return <span className="h-9 w-32" aria-hidden />;
  if (!session) {
    return (
      <Link
        href="/masuk"
        className="flex h-10 shrink-0 items-center gap-2 rounded-[10px] border-[1.5px] border-white px-4 text-sm font-bold text-white hover:bg-white/10"
      >
        <UserIcon className="size-[18px]" strokeWidth={2} />
        Masuk
      </Link>
    );
  }
  const initial = session.user.name.trim().charAt(0).toUpperCase() || "?";
  return (
    <Link href="/saya" className="flex max-w-[180px] shrink-0 items-center gap-2 rounded-full pr-2 hover:bg-white/10">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-brand-700">
        {initial}
      </span>
      <span className="truncate text-sm font-medium text-white">{session.user.name}</span>
    </Link>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "text-[15px] text-white underline-offset-8 hover:underline",
        active ? "font-bold underline decoration-2" : "font-medium",
      )}
    >
      {children}
    </Link>
  );
}

function CategoryBar() {
  const trpc = useTRPC();
  const { data: categories = [] } = useQuery(trpc.catalog.categories.queryOptions());
  const params = useSearchParams();
  const pathname = usePathname();
  const onCatalog = pathname === "/produk";
  const activeSlug = onCatalog ? params.get("kategori") : null;
  const usedActive = onCatalog && params.get("kondisi") === "bekas";
  const linkClass = (active: boolean) =>
    cn(
      "shrink-0 text-sm whitespace-nowrap hover:text-brand-600",
      active ? "font-bold text-brand-600" : "font-medium text-ink-900",
    );
  return (
    <div className="h-[46px] border-b border-ink-200 bg-white">
      <nav
        aria-label="Kategori"
        className={cn(DESKTOP_CONTAINER, "cjt-no-scrollbar flex h-full items-center gap-[26px] overflow-x-auto")}
      >
        <Link href="/produk" className={linkClass(onCatalog && !activeSlug && !usedActive)}>
          Semua kategori
        </Link>
        {categories.slice(0, MAX_CATEGORY_LINKS).map((category) => (
          <Link
            key={category.id}
            href={`/produk?kategori=${encodeURIComponent(category.slug)}`}
            className={linkClass(activeSlug === category.slug)}
          >
            {category.name}
          </Link>
        ))}
        <Link
          href="/produk?kondisi=bekas"
          className={cn("shrink-0 text-sm font-bold whitespace-nowrap text-warning hover:underline", usedActive && "underline")}
        >
          Barang bekas
        </Link>
      </nav>
    </div>
  );
}

export function DesktopHeader() {
  const pathname = usePathname() ?? "/";
  const cartCount = useCartCount();
  const unread = useUnreadNotifications();
  return (
    <header className="sticky top-0 z-40 hidden lg:block">
      <div className="h-[34px] bg-brand-900 text-xs text-[#CFE4F6]">
        <div className={cn(DESKTOP_CONTAINER, "flex h-full items-center gap-3.5")}>
          <TruckIcon className="size-3.5 text-brand-300" strokeWidth={2} />
          <span className="flex-1">Kirim atau ambil di toko. Bayar tunai atau transfer.</span>
          <Link href="/kontak" className="hover:text-white">
            Kontak dan lokasi
          </Link>
          <Link href="/privasi" className="hover:text-white">
            Kebijakan privasi
          </Link>
        </div>
      </div>
      <div className="h-20 bg-gradient-to-b from-brand-700 to-brand-600">
        <div className={cn(DESKTOP_CONTAINER, "flex h-full items-center gap-3.5")}>
          <div className="w-[230px] shrink-0">
            <DesktopLogo />
          </div>
          <HeaderSearch />
          <nav aria-label="Navigasi utama" className="flex shrink-0 items-center gap-[22px] px-2">
            <NavLink href="/produk" active={pathname.startsWith("/produk")}>
              Katalog
            </NavLink>
            <NavLink href="/pesanan" active={pathname.startsWith("/pesanan")}>
              Pesanan
            </NavLink>
          </nav>
          <HeaderIcon href="/keranjang" label="Keranjang" count={cartCount}>
            <ShoppingCartIcon className="size-6" strokeWidth={1.8} />
          </HeaderIcon>
          <HeaderIcon href="/notifikasi" label="Notifikasi" count={unread}>
            <BellIcon className="size-6" strokeWidth={1.8} />
          </HeaderIcon>
          <AccountLink />
        </div>
      </div>
      <CategoryBar />
    </header>
  );
}
