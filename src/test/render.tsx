import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { Router } from "wouter";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";

export function renderWithProviders(
  ui: ReactElement,
  { path = "/" }: { path?: string } = {},
): RenderResult & { navigate: (to: string) => void; location: () => string } {
  const [currentPath, setCurrentPath] = useState(path);
  const navigate = (to: string) => setCurrentPath(to);
  const routerHook = () => [currentPath, navigate] as [string, (to: string) => void];
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const result = render(
    <QueryClientProvider client={queryClient}>
      <Router hook={routerHook}>
        {ui}
        <Toaster />
      </Router>
    </QueryClientProvider>,
  );
  return { ...result, navigate, location: () => currentPath };
}
