"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { parseWeek, summarizeWeek } from "@/features/admin-settings/hours";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { DESKTOP_CONTAINER } from "./desktop";
import { DesktopLogo } from "./desktop-header";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <p className="text-sm font-bold text-white">{title}</p>
      {children}
    </div>
  );
}

const linkClass = "text-[13px] text-[#9FB7CC] hover:text-white";

export function DesktopFooter() {
  const trpc = useTRPC();
  const { data } = useQuery(trpc.settings.get.queryOptions());
  const address = data?.address.trim();
  const phone = data?.phone.trim();
  const hours = data?.openingHours.trim() ? summarizeWeek(parseWeek(data.openingHours)) : null;
  return (
    <footer className="mt-auto hidden bg-toast pt-10 pb-7 lg:block">
      <div className={cn(DESKTOP_CONTAINER, "flex flex-col gap-8")}>
        <div className="flex gap-10">
          <div className="flex flex-[1.4] flex-col gap-3">
            <DesktopLogo />
            <p className="max-w-[300px] text-[13px] leading-[1.5] text-[#9FB7CC]">
              Alat dan mesin teknik baru dan bekas. Harga, kondisi, dan stok jelas.
            </p>
          </div>
          <Column title="Belanja">
            <Link href="/produk" className={linkClass}>
              Katalog
            </Link>
            <Link href="/produk?kondisi=baru" className={linkClass}>
              Barang baru
            </Link>
            <Link href="/produk?kondisi=bekas" className={linkClass}>
              Barang bekas
            </Link>
            <Link href="/favorit" className={linkClass}>
              Favorit
            </Link>
          </Column>
          <Column title="Akun">
            <Link href="/pesanan" className={linkClass}>
              Pesanan saya
            </Link>
            <Link href="/keranjang" className={linkClass}>
              Keranjang
            </Link>
            <Link href="/masuk" className={linkClass}>
              Masuk atau daftar
            </Link>
          </Column>
          <Column title="Toko">
            {address ? <p className="text-[13px] leading-[1.5] text-[#9FB7CC]">{address}</p> : null}
            {phone ? <p className="text-[13px] text-[#9FB7CC]">{phone}</p> : null}
            {hours ? <p className="text-[13px] text-[#9FB7CC]">{hours.open}</p> : null}
            {hours?.closed ? <p className="text-[13px] text-[#9FB7CC]">Tutup: {hours.closed}</p> : null}
            <Link href="/kontak" className={linkClass}>
              Kontak dan lokasi
            </Link>
          </Column>
        </div>
        <div className="border-t border-white/10 pt-5 text-xs text-[#7F98AE]">
          © Cadas Jaya Teknik. Semua hak dilindungi.
        </div>
      </div>
    </footer>
  );
}
