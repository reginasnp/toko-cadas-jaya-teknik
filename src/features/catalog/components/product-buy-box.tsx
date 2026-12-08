"use client";

import { useQuery } from "@tanstack/react-query";
import { HeartIcon, MessageSquareIcon, MinusIcon, PlusIcon, Share2Icon, ShoppingCartIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { setPreferredFulfillment, type Fulfillment } from "@/features/checkout/preference";
import { useFavoriteIds, useToggleFavorite } from "@/features/favorites";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useAddToCart } from "../hooks/use-add-to-cart";
import type { ProductDetail } from "../types";
import { ProductImage } from "./product-image";

function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

function Stepper({
  value,
  max,
  disabled,
  onChange,
}: {
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const btn = "flex size-[34px] items-center justify-center text-brand-700 disabled:text-ink-300";
  return (
    <div className="flex h-9 items-center overflow-hidden rounded-lg border-[1.5px] border-ink-200">
      <button
        type="button"
        aria-label="Kurangi jumlah"
        className={btn}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon className="size-[18px]" strokeWidth={2} />
      </button>
      <span className="w-9 text-center text-[15px] font-bold text-ink-900" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Tambah jumlah"
        className={btn}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon className="size-[18px]" strokeWidth={2} />
      </button>
    </div>
  );
}

const FULFILLMENT_OPTIONS = [
  ["kirim", "Dikirim"],
  ["ambil", "Ambil di toko"],
] as const;

/** Logika beli yang dipakai bottom sheet mobile dan panel beli desktop. */
function useProductPurchase(product: ProductDetail) {
  const router = useRouter();
  const available = Math.max(0, Number(product.available));
  const [quantity, setQuantity] = useState(1);
  const [fulfillment, setFulfillment] = useState<Fulfillment>("ambil");
  const { addToCart, isPending, isSessionLoading } = useAddToCart();
  const qty = Math.min(Math.max(quantity, 1), Math.max(available, 1));

  async function purchase(intent: "add" | "buy"): Promise<boolean> {
    const ok = await addToCart(product.id, qty);
    if (!ok) return false;
    setPreferredFulfillment(fulfillment);
    if (intent === "buy") {
      router.push("/keranjang");
      return true;
    }
    toast.success("Produk dimasukkan ke keranjang.", {
      action: { label: "Lihat keranjang", onClick: () => router.push("/keranjang") },
    });
    return true;
  }

  return {
    available,
    soldOut: available <= 0,
    qty,
    setQuantity,
    fulfillment,
    setFulfillment,
    purchase,
    isPending,
    isSessionLoading,
  };
}

function FulfillmentChoice({
  value,
  onChange,
  className,
}: {
  value: Fulfillment;
  onChange: (value: Fulfillment) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-2", className)}>
      {FULFILLMENT_OPTIONS.map(([option, label]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "h-[38px] rounded-lg border-[1.5px] px-4 text-sm lg:h-[42px] lg:px-[18px]",
            value === option
              ? "border-brand-600 bg-brand-100 font-bold text-brand-700"
              : "border-ink-200 bg-white font-medium text-ink-900 hover:border-ink-300",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** Panel beli inline untuk desktop, di kolom kanan halaman detail produk. */
export function ProductBuyPanel({ product, className }: { product: ProductDetail; className?: string }) {
  const buy = useProductPurchase(product);
  const favorites = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const favorited = favorites.has(product.id);
  const [intent, setIntent] = useState<"add" | "buy" | null>(null);

  async function run(kind: "add" | "buy") {
    setIntent(kind);
    try {
      await buy.purchase(kind);
    } finally {
      setIntent(null);
    }
  }

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Tautan produk disalin");
    } catch {
      toast.error("Gagal menyalin tautan");
    }
  }

  return (
    <div className={cn("flex-col gap-3.5", className)}>
      <div className="h-px bg-ink-200" />
      <div className="flex items-center gap-2">
        <p className="w-[110px] shrink-0 text-sm text-ink-500">Pengambilan</p>
        <FulfillmentChoice value={buy.fulfillment} onChange={buy.setFulfillment} />
      </div>
      <div className="flex items-center gap-3">
        <p className="w-[110px] shrink-0 text-sm text-ink-500">Jumlah</p>
        <Stepper
          value={buy.qty}
          max={buy.available}
          disabled={buy.isPending || buy.soldOut}
          onChange={buy.setQuantity}
        />
        <p className="text-[13px] text-ink-500">
          {buy.soldOut ? "Stok habis" : `Maks ${buy.available} unit`}
        </p>
      </div>
      <div className="flex gap-3 pt-1">
        <MButton
          variant="outline"
          className="h-[54px] flex-1"
          disabled={buy.soldOut || buy.isSessionLoading}
          loading={buy.isPending && intent === "add"}
          onClick={() => run("add")}
        >
          <ShoppingCartIcon className="size-[18px]" />
          Masukkan keranjang
        </MButton>
        <MButton
          className="h-[54px] flex-1"
          disabled={buy.soldOut || buy.isSessionLoading}
          loading={buy.isPending && intent === "buy"}
          onClick={() => run("buy")}
        >
          {buy.soldOut ? "Stok habis" : "Beli sekarang"}
        </MButton>
      </div>
      <div className="flex items-center gap-5">
        <button
          type="button"
          aria-pressed={favorited}
          onClick={() => toggleFavorite(product.id)}
          className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700"
        >
          <HeartIcon className={cn("size-[18px]", favorited && "fill-error text-error")} strokeWidth={1.9} />
          {favorited ? "Tersimpan di favorit" : "Simpan ke favorit"}
        </button>
        <button
          type="button"
          onClick={share}
          className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700"
        >
          <Share2Icon className="size-[18px]" strokeWidth={1.9} />
          Bagikan
        </button>
      </div>
    </div>
  );
}

export function ProductBuyBar({ product }: { product: ProductDetail }) {
  const trpc = useTRPC();
  const { data: settings } = useQuery(trpc.settings.get.queryOptions());
  const buy = useProductPurchase(product);
  const { available, soldOut, qty, setQuantity, fulfillment, setFulfillment, isPending, isSessionLoading } = buy;
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<"add" | "buy">("add");
  const phone = settings?.phone.trim() ?? "";

  function openSheet(kind: "add" | "buy") {
    setIntent(kind);
    setOpen(true);
  }

  async function submit() {
    if (await buy.purchase(intent)) setOpen(false);
  }

  return (
    <>
      <StickyBar className="lg:hidden">
        {phone ? (
          <a
            href={`https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(`Halo, saya tertarik dengan ${product.name}`)}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Hubungi toko"
            className="flex size-[52px] shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-brand-600 text-brand-600"
          >
            <MessageSquareIcon className="size-6" strokeWidth={1.8} />
          </a>
        ) : null}
        <MButton
          variant="outline"
          className="h-[52px] flex-1"
          disabled={soldOut}
          onClick={() => openSheet("add")}
        >
          <ShoppingCartIcon className="size-[18px]" />
          Masukkan keranjang
        </MButton>
        <MButton className="h-[52px] flex-1" disabled={soldOut} onClick={() => openSheet("buy")}>
          {soldOut ? "Stok habis" : "Beli sekarang"}
        </MButton>
      </StickyBar>

      <SheetRoot open={open} onOpenChange={setOpen}>
        <BottomSheet title="Tambah ke keranjang">
          <div className="flex h-12 items-center gap-1 pr-2 pl-4">
            <p className="flex-1 text-[17px] font-bold text-ink-900">Tambah ke keranjang</p>
            <SheetClose
              aria-label="Tutup"
              className="flex size-10 items-center justify-center rounded-full text-ink-500"
            >
              <XIcon className="size-6" strokeWidth={1.8} />
            </SheetClose>
          </div>
          <div className="flex flex-col gap-3 px-4 py-1">
            <div className="flex items-center gap-3">
              <div className="size-[72px] shrink-0 overflow-hidden rounded-[10px] bg-ink-100">
                <ProductImage
                  src={product.images[0]?.url}
                  alt=""
                  className="size-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xl font-bold text-brand-700">{formatRupiah(product.price)}</p>
                <p className="text-[13px] text-ink-500">Stok tersedia: {available} unit</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-bold text-ink-900">Pilihan pengambilan</p>
              <FulfillmentChoice value={fulfillment} onChange={setFulfillment} />
            </div>
            <div className="flex items-center gap-2">
              <p className="flex-1 text-sm font-bold text-ink-900">Jumlah</p>
              <Stepper value={qty} max={available} disabled={isPending} onChange={setQuantity} />
            </div>
            <div className="flex items-center gap-2">
              <p className="flex-1 text-sm text-ink-500">Subtotal</p>
              <p className="text-base font-bold text-ink-900">{formatRupiah(product.price * qty)}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 border-t border-ink-200 px-4 pt-2.5 pb-[18px]">
            <MButton
              size="lg"
              block
              loading={isPending}
              disabled={isSessionLoading}
              className={cn(isPending && "bg-brand-700")}
              onClick={submit}
            >
              {isPending ? "Menambahkan…" : intent === "buy" ? "Beli sekarang" : "Masukkan keranjang"}
            </MButton>
          </div>
        </BottomSheet>
      </SheetRoot>
    </>
  );
}
