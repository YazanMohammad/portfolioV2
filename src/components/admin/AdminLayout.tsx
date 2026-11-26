import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { disableKit } from "@/lib/admin/kit";
import { useAdminSummary, useLogout } from "@/lib/admin/queries";
import { UnsavedProvider, useGuardedAction } from "@/lib/admin/unsaved";
import { AdminNav } from "./AdminNav";

const MOBILE_QUERY = "(max-width: 767px)";

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = () => setMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

function Shell({ children }: { children: ReactNode }) {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const summary = useAdminSummary();
  const logout = useLogout();
  const guarded = useGuardedAction();
  const unread = summary.data?.unreadCount ?? 0;

  useEffect(() => {
    disableKit();
  }, []);

  const doLogout = () =>
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        navigate("/admin");
      },
    });

  return (
    <div className="flex min-h-screen bg-background font-sans text-sm text-foreground">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-background px-3 py-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      {!mobile && (
        <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-border md:flex">
          <div className="flex h-12 items-center border-b border-border px-4 font-medium">Admin</div>
          <AdminNav unreadCount={unread} />
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center gap-2 border-b border-border px-4">
          {mobile && (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="size-11" aria-label="Open menu">
                  <Menu className="size-4" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-56 gap-0 p-0 shadow-none">
                <SheetTitle className="flex h-12 items-center border-b border-border px-4 text-sm font-medium">
                  Admin
                </SheetTitle>
                <SheetDescription className="sr-only">Admin navigation</SheetDescription>
                <AdminNav unreadCount={unread} tall onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Button asChild variant="ghost" className={mobile ? "min-h-11" : "h-9"}>
              <a href="/" target="_blank" rel="noopener">
                View site
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button
              variant="outline"
              className={mobile ? "min-h-11" : "h-9"}
              disabled={logout.isPending}
              onClick={() => guarded(doLogout)}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </Button>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <UnsavedProvider>
      <Shell>{children}</Shell>
      <Toaster />
    </UnsavedProvider>
  );
}
