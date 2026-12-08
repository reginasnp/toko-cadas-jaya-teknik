import { CogIcon, DrillIcon, TriangleAlertIcon, WrenchIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function AuthShell({ children, title = "Selamat datang" }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="flex flex-1 flex-col lg:min-h-svh lg:flex-row">
      <div className="flex flex-col gap-1.5 bg-gradient-to-b from-brand-700 to-brand-500 px-5 pt-7 pb-10 lg:flex-1 lg:justify-between lg:gap-10 lg:bg-gradient-to-br lg:p-16">
        <Link href="/" className="flex items-center gap-2.5 lg:gap-3">
          <span className="flex size-10 items-center justify-center lg:size-[52px] lg:rounded-[14px] lg:bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="size-9 lg:size-10" />
          </span>
          <p className="text-xl font-bold text-white lg:text-2xl">Cadas Jaya Teknik</p>
        </Link>
        <p className="text-sm text-[#CFE4F6] lg:hidden">Jual alat dan mesin teknik, baru maupun bekas.</p>
        <div className="hidden flex-col gap-3.5 lg:flex">
          <p className="max-w-[520px] text-[44px] leading-[1.15] font-bold text-white">
            Belanja alat teknik tanpa tanya satu per satu
          </p>
          <p className="max-w-[480px] text-[17px] leading-normal text-[#CFE4F6]">
            Lihat harga, spesifikasi, kondisi, dan stok. Pesan dan pantau pesananmu dari satu akun.
          </p>
        </div>
        <div aria-hidden className="hidden items-center gap-3 lg:flex">
          {[DrillIcon, CogIcon, WrenchIcon].map((Icon, i) => (
            <span
              key={i}
              className="flex h-[110px] w-[150px] items-center justify-center rounded-[14px] bg-gradient-to-br from-brand-50 to-brand-200"
            >
              <Icon className="size-12 text-brand-600" strokeWidth={1.3} />
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col lg:w-[620px] lg:flex-none lg:items-center lg:justify-center lg:bg-white lg:py-12">
        <div className="flex flex-col lg:w-[420px] lg:gap-4">
          <h1 className="hidden text-[30px] font-bold text-ink-900 lg:block">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}

export function AuthTabs({ active, next }: { active: "masuk" | "daftar"; next: string }) {
  const suffix = next === "/" ? "" : `?next=${encodeURIComponent(next)}`;
  const tab = (isActive: boolean) =>
    cn(
      "flex h-11 flex-1 items-center justify-center rounded-[9px] text-[15px] font-bold",
      isActive ? "bg-brand-600 text-white" : "text-ink-500",
    );
  return (
    <div className="relative z-10 mx-4 -mt-[22px] flex rounded-xl bg-white p-1 shadow-[0_4px_14px_rgba(10,40,70,.12)] lg:z-auto lg:mx-0 lg:mt-0 lg:bg-ink-50 lg:shadow-none">
      <Link
        href={`/masuk${suffix}`}
        className={tab(active === "masuk")}
        aria-current={active === "masuk" ? "page" : undefined}
      >
        Masuk
      </Link>
      <Link
        href={`/daftar${suffix}`}
        className={tab(active === "daftar")}
        aria-current={active === "daftar" ? "page" : undefined}
      >
        Daftar
      </Link>
    </div>
  );
}

export function AuthBanner({
  tone,
  title,
  children,
  icon: Icon = TriangleAlertIcon,
}: {
  tone: "info" | "error";
  title?: string;
  children: React.ReactNode;
  icon?: typeof TriangleAlertIcon;
}) {
  const palette =
    tone === "error"
      ? "border-error-border bg-error-soft text-error"
      : "border-info-border bg-info-soft text-brand-700";
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn("flex items-start gap-2.5 rounded-[10px] border p-3", palette)}
    >
      <Icon className="size-5 shrink-0" strokeWidth={2} />
      <div className="flex flex-col gap-0.5">
        {title ? <p className="text-sm font-bold">{title}</p> : null}
        <p className="text-[13px] text-ink-900">{children}</p>
      </div>
    </div>
  );
}

export function AuthFootnote() {
  return (
    <p className="text-center text-xs text-ink-500">
      Dengan lanjut, kamu setuju pada syarat dan{" "}
      <Link href="/privasi" className="font-medium text-brand-600">
        kebijakan privasi
      </Link>{" "}
      Cadas Jaya Teknik.
    </p>
  );
}
