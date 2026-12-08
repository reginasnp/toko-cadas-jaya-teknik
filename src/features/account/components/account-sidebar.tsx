"use client";

import { useQueryClient } from "@tanstack/react-query";
import { HeartIcon, LogOutIcon, PhoneIcon, ReceiptTextIcon, UserIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/saya", label: "Profil", icon: UserIcon },
  { href: "/pesanan", label: "Pesanan saya", icon: ReceiptTextIcon },
  { href: "/favorit", label: "Favorit", icon: HeartIcon },
  { href: "/kontak", label: "Kontak toko", icon: PhoneIcon },
];

const rowClass = "flex h-11 items-center gap-3 rounded-lg px-3 text-sm";

/** Desktop account navigation shown beside the profile, order and favorite pages. */
export function AccountSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  async function logout() {
    await signOut();
    queryClient.clear();
    router.push("/");
    router.refresh();
  }

  return (
    <aside
      className={cn(
        "sticky top-[176px] w-[280px] shrink-0 flex-col gap-1 rounded-xl border border-ink-200 bg-white p-5",
        className,
      )}
    >
      <div className="flex items-center gap-3 pb-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-100">
          <UserIcon className="size-7 text-brand-600" strokeWidth={2} />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-[15px] font-bold text-ink-900">{session?.user.name ?? "Pengunjung"}</p>
          <p className="truncate text-xs text-ink-500">{session?.user.email ?? "Belum masuk"}</p>
        </div>
      </div>
      <nav aria-label="Akun" className="flex flex-col gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                rowClass,
                active ? "bg-brand-100 font-bold text-brand-700" : "font-medium text-ink-900 hover:bg-ink-50",
              )}
            >
              <Icon className={cn("size-5", active ? "text-brand-700" : "text-ink-500")} strokeWidth={2} />
              {label}
            </Link>
          );
        })}
        {session ? (
          <button type="button" onClick={logout} className={cn(rowClass, "font-medium text-ink-900 hover:bg-ink-50")}>
            <LogOutIcon className="size-5 text-ink-500" strokeWidth={2} />
            Keluar
          </button>
        ) : (
          <Link href="/masuk" className={cn(rowClass, "font-bold text-brand-700 hover:bg-ink-50")}>
            <LogOutIcon className="size-5 rotate-180" strokeWidth={2} />
            Masuk atau daftar
          </Link>
        )}
      </nav>
    </aside>
  );
}

/** Puts the desktop account sidebar beside a page. Below `lg` it renders the page alone. */
export function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row lg:items-start lg:gap-6">
      <AccountSidebar className="hidden lg:flex" />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
