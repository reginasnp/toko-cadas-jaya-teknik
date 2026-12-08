import { CheckIcon } from "lucide-react";
import { Fragment } from "react";
import { cn } from "@/lib/utils";

const STEPS = ["Keranjang", "Checkout", "Pembayaran", "Selesai"] as const;

/** Desktop-only progress trail for the buying flow. `current` is 1-based. */
export function CheckoutSteps({ current, className }: { current: 1 | 2 | 3 | 4; className?: string }) {
  return (
    <ol aria-label="Langkah pembelian" className={cn("hidden items-center gap-3.5 py-5 lg:flex", className)}>
      {STEPS.map((label, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <Fragment key={label}>
            {i > 0 ? (
              <li aria-hidden className={cn("h-0.5 w-[60px]", step <= current ? "bg-brand-600" : "bg-ink-200")} />
            ) : null}
            <li className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "flex size-[30px] items-center justify-center rounded-full text-sm font-bold",
                  done || active ? "bg-brand-600 text-white" : "bg-ink-200 text-ink-500",
                )}
              >
                {done ? <CheckIcon className="size-4" strokeWidth={3} /> : step}
              </span>
              <span
                className={cn(
                  "text-sm",
                  active ? "font-bold text-ink-900" : done ? "font-medium text-ink-900" : "font-medium text-ink-500",
                )}
              >
                {label}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
