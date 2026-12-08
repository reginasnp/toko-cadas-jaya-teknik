import { Suspense } from "react";
import { DesktopFooter } from "@/components/layout/desktop-footer";
import { DesktopHeader } from "@/components/layout/desktop-header";
import { DESKTOP_CONTAINER } from "@/components/layout/desktop";
import { cn } from "@/lib/utils";

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense>
        <DesktopHeader />
      </Suspense>
      <main className={cn("flex flex-1 flex-col lg:pb-14", DESKTOP_CONTAINER)}>{children}</main>
      <DesktopFooter />
    </>
  );
}
