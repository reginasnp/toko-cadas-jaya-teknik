"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { ReceiptTextIcon, SearchIcon, UserIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { useSwipe } from "@/components/mobile/use-swipe";
import { EmptyState, ErrorState, ORDER_STATUS_LABEL, OrderStatusBadge, type OrderStatus } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { isOrderStatus, ORDER_STATUS_ORDER, PAYMENT_METHOD_LABEL } from "../labels";
import { useSearchParamState } from "../hooks/use-search-param-state";

const TABS: { value: OrderStatus | null; label: string }[] = [
  { value: null, label: "Semua" },
  { value: "menunggu_pembayaran", label: "Menunggu bayar" },
  { value: "menunggu_konfirmasi", label: ORDER_STATUS_LABEL.menunggu_konfirmasi },
  { value: "dibayar", label: "Dibayar" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
  { value: "dibatalkan", label: "Dibatalkan" },
];

const ORDER_ROW =
  "grid-cols-[1fr_1.4fr_90px_1.1fr_1.5fr_1fr_120px] items-center gap-4 px-5";

function ago(date: Date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} mnt lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Kemarin" : `${days} hari lalu`;
}

export function AdminOrderList() {
  const trpc = useTRPC();
  const { searchParams, setParams } = useSearchParamState();
  const rawStatus = searchParams.get("status");
  const status = isOrderStatus(rawStatus) ? rawStatus : undefined;
  const q = searchParams.get("q") ?? "";
  const [searching, setSearching] = useState(Boolean(q));
  const [text, setText] = useState(q);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    tabRefs.current[status ?? "semua"]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [status]);

  const list = useQuery(trpc.admin.orders.list.queryOptions({ status, q: q || undefined, pageSize: 100 }));
  const counts = useQueries({
    queries: ORDER_STATUS_ORDER.map((s) => trpc.admin.orders.list.queryOptions({ status: s, pageSize: 1 })),
  });
  const awaiting = counts[ORDER_STATUS_ORDER.indexOf("menunggu_konfirmasi")]?.data?.total ?? 0;

  const idx = TABS.findIndex((t) => (t.value ?? undefined) === status);
  const go = (delta: number) => {
    const next = TABS[idx + delta];
    if (next) setParams({ status: next.value, page: null });
  };
  const swipe = useSwipe<HTMLDivElement>({ onLeft: () => go(1), onRight: () => go(-1) });

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Pesanan"
        right={
          <AdminHeaderAction
            className="lg:hidden"
            label={searching ? "Tutup pencarian" : "Cari"}
            onClick={() => {
              if (searching) {
                setText("");
                setParams({ q: null });
              }
              setSearching((s) => !s);
            }}
          >
            {searching ? <XIcon className="size-6" strokeWidth={1.8} /> : <SearchIcon className="size-6" strokeWidth={1.8} />}
          </AdminHeaderAction>
        }
      />
      <div className="lg:mb-4 lg:flex lg:flex-row-reverse lg:items-center lg:gap-6 lg:border-b lg:border-ink-200">
        <form
          role="search"
          className={cn(
            "border-b border-ink-200 bg-white px-3 py-2 lg:w-[320px] lg:shrink-0 lg:border-0 lg:bg-transparent lg:p-0",
            !searching && "hidden lg:block",
          )}
          onSubmit={(e) => {
            e.preventDefault();
            setParams({ q: text.trim() || null });
          }}
        >
          <div className="flex h-11 items-center gap-2 rounded-[10px] bg-ink-50 px-3 lg:h-[42px] lg:border lg:border-ink-200 lg:bg-white">
            <SearchIcon className="size-5 text-brand-600" strokeWidth={2} />
            <input
              autoFocus={searching}
              type="search"
              aria-label="Cari pesanan"
              placeholder="Cari kode atau nama pelanggan"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-500"
            />
          </div>
        </form>
      <div
        role="tablist"
        aria-label="Status pesanan"
        className="cjt-no-scrollbar flex overflow-x-auto border-b border-ink-200 bg-white lg:min-w-0 lg:flex-1 lg:gap-2 lg:border-0 lg:bg-transparent"
      >
        {TABS.map((t) => {
          const active = (t.value ?? undefined) === status;
          const n = t.value === "menunggu_konfirmasi" ? awaiting : 0;
          return (
            <button
              key={t.value ?? "semua"}
              ref={(el) => {
                tabRefs.current[t.value ?? "semua"] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setParams({ status: t.value, page: null })}
              className={cn(
                "flex h-[46px] shrink-0 items-center gap-1.5 border-b-[3px] px-3.5 text-sm whitespace-nowrap lg:-mb-px lg:px-2",
                active ? "border-brand-600 font-bold text-brand-700" : "border-transparent font-medium text-ink-500",
              )}
            >
              {t.label}
              {n > 0 ? (
                <span className="rounded-full bg-accent-yellow px-1.5 text-[11px] font-bold text-ink-900">{n}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      </div>

      <div
        ref={swipe}
        className="flex flex-1 flex-col lg:flex-none lg:overflow-hidden lg:rounded-xl lg:border lg:border-ink-200 lg:bg-white"
      >
        {list.isPending ? (
          <OrdersSkeleton />
        ) : list.isError ? (
          <ErrorState description={list.error.message} onRetry={() => list.refetch()} />
        ) : list.data.items.length === 0 ? (
          <EmptyState
            icon={ReceiptTextIcon}
            title={q || status ? "Tidak ada pesanan yang cocok" : "Belum ada pesanan"}
            description={q || status ? "Coba ubah kata kunci atau status." : "Pesanan pelanggan akan muncul di sini."}
          />
        ) : (
          <ul>
            <li aria-hidden className={cn(ORDER_ROW, "hidden bg-ink-50 py-3.5 text-xs font-bold text-ink-500 lg:grid")}>
              <span>Pesanan</span>
              <span>Pelanggan</span>
              <span>Metode</span>
              <span>Total</span>
              <span>Status</span>
              <span>Waktu</span>
              <span />
            </li>
            {list.data.items.map((o) => (
              <li key={o.id} className="border-b border-ink-200 bg-white last:border-b-0">
                <Link href={`/admin/pesanan/${o.code}`} className={cn(ORDER_ROW, "hidden py-3.5 hover:bg-ink-50 lg:grid")}>
                  <span className="truncate text-sm font-bold text-ink-900">{o.code}</span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm text-ink-900">{o.recipientName}</span>
                    <span className="text-xs text-ink-500">{o.lineCount} produk</span>
                  </span>
                  <span className="text-sm text-ink-500">{PAYMENT_METHOD_LABEL[o.paymentMethod]}</span>
                  <span className="text-sm font-bold text-ink-900">{formatRupiah(o.total)}</span>
                  <span>
                    <OrderStatusBadge status={o.status} />
                  </span>
                  <span className="text-[13px] text-ink-500">{ago(o.createdAt)}</span>
                  <span
                    className={cn(
                      "flex h-[38px] items-center justify-center rounded-[10px] px-4 text-[13px] font-bold",
                      o.status === "menunggu_konfirmasi" ? "bg-brand-600 text-white" : "bg-brand-100 text-brand-700",
                    )}
                  >
                    {o.status === "menunggu_konfirmasi" ? "Cek bukti" : o.status === "dibayar" ? "Proses" : "Detail"}
                  </span>
                </Link>
                <Link href={`/admin/pesanan/${o.code}`} className="flex flex-col gap-2 p-3 lg:hidden">
                  <div className="flex items-center gap-2">
                    <p className="flex-1 text-sm font-bold text-ink-900">{o.code}</p>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <UserIcon className="size-4 text-ink-500" strokeWidth={1.8} />
                    <p className="text-[13px] font-medium text-ink-900">{o.recipientName}</p>
                    <p className="text-xs text-ink-500">{ago(o.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="flex-1 text-xs text-ink-500">
                      {o.lineCount} produk · {PAYMENT_METHOD_LABEL[o.paymentMethod]}
                    </p>
                    <p className="text-base font-bold text-brand-700">{formatRupiah(o.total)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div role="status" className="flex flex-col">
      <span className="sr-only">Memuat pesanan</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col gap-2 border-b border-ink-200 bg-white p-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="ml-auto h-[22px] w-28" />
          </div>
          <Skeleton className="h-3 w-40" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="ml-auto h-4 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}
