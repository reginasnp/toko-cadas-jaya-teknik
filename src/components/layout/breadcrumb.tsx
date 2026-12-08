import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

/** Desktop-only breadcrumb trail shown above a page title. Hidden below `lg`. */
export function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("hidden items-center gap-1.5 pt-[18px] text-[13px] font-medium lg:flex", className)}
    >
      {items.map((item, i) => (
        <Fragment key={`${item.label}-${i}`}>
          {i > 0 ? <ChevronRightIcon className="size-3.5 shrink-0 text-ink-400" aria-hidden /> : null}
          {item.href ? (
            <Link href={item.href} className="text-brand-600 hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="truncate text-ink-500" aria-current="page">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
