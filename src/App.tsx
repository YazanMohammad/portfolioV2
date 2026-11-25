import type { ComponentType, ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route } from "wouter";
import { RequireAdmin } from "@/components/admin/RequireAdmin";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { makeQueryClient } from "@/lib/admin/queries";
import Home from "@/pages/site/Home";
import NotFound from "@/pages/site/NotFound";
import Project from "@/pages/site/Project";
import Dashboard from "@/pages/admin/dashboard";
import AdminLogin from "@/pages/admin/login";
import Projects from "@/pages/admin/projects";
import Skills from "@/pages/admin/skills";
import Education from "@/pages/admin/education";
import Experience from "@/pages/admin/experience";
import Messages from "@/pages/admin/messages";
import Profile from "@/pages/admin/profile";

// One client for the whole app: site and admin share the cache and the admin 401 handler
// (it only acts on 401s; public endpoints never return one).
const queryClient = makeQueryClient();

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
  return (
    <QueryClientProvider client={queryClient}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/projects/:slug" component={Project} />
        <Route path="/admin" component={AdminLogin} />
        <Route path="/admin/dashboard"><AdminRoute page={Dashboard} /></Route>
        <Route path="/admin/profile"><AdminRoute page={Profile} /></Route>
        <Route path="/admin/projects"><AdminRoute page={Projects} /></Route>
        <Route path="/admin/experience"><AdminRoute page={Experience} /></Route>
        <Route path="/admin/education"><AdminRoute page={Education} /></Route>
        <Route path="/admin/skills"><AdminRoute page={Skills} /></Route>
        <Route path="/admin/messages"><AdminRoute page={Messages} /></Route>
        <Route><NotFound /></Route>
      </Switch>
    </QueryClientProvider>
  );
}
