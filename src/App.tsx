import { useState, type ComponentType, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route } from "wouter";
import { RequireAdmin } from "@/components/admin/RequireAdmin";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { makeQueryClient } from "@/lib/admin/queries";
import Dashboard from "@/pages/admin/dashboard";
import AdminLogin from "@/pages/admin/login";
import Projects from "@/pages/admin/projects";
import Skills from "@/pages/admin/skills";
import Education from "@/pages/admin/education";
import Experience from "@/pages/admin/experience";

function Placeholder() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "system-ui, sans-serif" }}>
      <h1>Site is being rebuilt</h1>
    </main>
  );
}

const stub = (label: string): ComponentType => () => <p>{label}</p>;
import Profile from "@/pages/admin/profile";
const Messages = stub("Messages");

function AdminRoute({ page: Page }: { page: ComponentType }): ReactNode {
  return (
    <RequireAdmin>
      <AdminLayout>
        <Page />
      </AdminLayout>
    </RequireAdmin>
  );
}

export default function App() {
  const [queryClient] = useState(() => makeQueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <Switch>
        <Route path="/" component={Placeholder} />
        <Route path="/admin" component={AdminLogin} />
        <Route path="/admin/dashboard"><AdminRoute page={Dashboard} /></Route>
        <Route path="/admin/profile"><AdminRoute page={Profile} /></Route>
        <Route path="/admin/projects"><AdminRoute page={Projects} /></Route>
        <Route path="/admin/experience"><AdminRoute page={Experience} /></Route>
        <Route path="/admin/education"><AdminRoute page={Education} /></Route>
        <Route path="/admin/skills"><AdminRoute page={Skills} /></Route>
        <Route path="/admin/messages"><AdminRoute page={Messages} /></Route>
      </Switch>
    </QueryClientProvider>
  );
}
