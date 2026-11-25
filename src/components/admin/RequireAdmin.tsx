import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuthMe } from "@/lib/admin/queries";

export function RequireAdmin({ children }: { children: ReactNode }) {
  const me = useAuthMe();
  const [, navigate] = useLocation();
  // Denied on first load. If the session was lost later, handleAuthLost already
  // sent the user to /admin?expired=1 and the data timestamp is non-zero.
  const deniedOnLoad = me.isError && me.dataUpdatedAt === 0;

  useEffect(() => {
    if (deniedOnLoad) navigate("/admin");
  }, [deniedOnLoad, navigate]);

  if (!me.data) return null;
  return <>{children}</>;
}
