import { Suspense } from "react";
import { BottomNav } from "@/components/mobile/bottom-nav";
import { EdgeGestures } from "@/components/mobile/edge-gestures";
import { PullToRefresh } from "@/components/mobile/pull-to-refresh";
import { cn } from "@/lib/utils";
import { DESKTOP_CONTAINER } from "./desktop";
import { DesktopFooter } from "./desktop-footer";
import { DesktopHeader } from "./desktop-header";

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <DesktopHeader />
      </Suspense>
      <main className={cn("flex flex-1 flex-col lg:pb-14", DESKTOP_CONTAINER)}>{children}</main>
      <DesktopFooter />
      <Suspense fallback={null}>
        <BottomNav />
        <EdgeGestures />
      </Suspense>
      <PullToRefresh />
    </>
  );
}
