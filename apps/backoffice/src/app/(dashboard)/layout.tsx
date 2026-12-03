import { apiGetServer } from "@repo/app-shell/server-api";
import { MAIN_CONTENT_ID } from "@repo/app-shell/skip-link";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { SkeletonBox } from "skullet/react";

import { Sidebar } from "@/components/sidebar";
import { requireOperator } from "@/lib/auth-helpers";
import { getPendingActions } from "@/lib/backoffice-api";

const SidebarData = async () => {
  const [me, pendingRes] = await Promise.all([
    requireOperator(),
    getPendingActions(apiGetServer).catch(() => null),
  ]);

  const pendingCount = pendingRes?.items.length ?? null;
  const displayName = me.user.displayName ?? me.user.name;

  return (
    <Sidebar
      pendingCount={pendingCount}
      user={{ email: me.user.email, name: displayName, role: me.org.role }}
    />
  );
};

const SidebarSkeleton = () => (
  <>
    <div aria-hidden className="flex flex-col border-b border-border bg-card md:hidden">
      <div className="flex h-14 items-center px-4">
        <SkeletonBox height={24} width={96} />
      </div>
      <div className="flex h-13 items-start px-3">
        <SkeletonBox height={44} width="100%" />
      </div>
    </div>
    <aside
      aria-hidden
      className="hidden h-dvh w-59.5 shrink-0 flex-col gap-2 border-r border-border bg-card px-3.5 pt-5 pb-4 md:sticky md:top-0 md:flex"
    >
      <SkeletonBox height={24} width={96} />
      <div className="mt-4 flex flex-col gap-1.5">
        {Array.from({ length: 5 }, (_, index) => (
          <SkeletonBox height={32} key={index} width="100%" />
        ))}
      </div>
      <SkeletonBox className="mt-auto" height={40} width="100%" />
    </aside>
  </>
);

const DashboardLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-svh flex-col bg-background md:flex-row">
    <Suspense fallback={<SidebarSkeleton />}>
      <SidebarData />
    </Suspense>
    <div className="flex min-w-0 flex-1 flex-col">
      <main className="flex-1 px-4 py-6 pb-16 sm:px-6 md:px-10 md:py-8" id={MAIN_CONTENT_ID}>
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  </div>
);

export default DashboardLayout;
