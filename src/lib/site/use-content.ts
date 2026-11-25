import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { PublicContent, PublicProject } from "@shared/index";
import { apiGet, type ApiRequestError } from "@/lib/api";
import fallbackJson from "@/content/fallback.json";

const fallback = fallbackJson as unknown as PublicContent;

/** Always returns renderable content: the API's while it works, the build-time snapshot otherwise. */
export function useSiteContent(): { content: PublicContent; source: "api" | "fallback"; isPending: boolean } {
  const { data, isPending } = useQuery({
    queryKey: ["content"],
    queryFn: () => apiGet<PublicContent>("/api/content"),
    staleTime: 60_000,
    retry: 1,
  });
  return { content: data ?? fallback, source: data ? "api" : "fallback", isPending };
}

export function useProject(slug: string): UseQueryResult<PublicProject, ApiRequestError> {
  return useQuery<PublicProject, ApiRequestError>({
    queryKey: ["project", slug],
    queryFn: () => apiGet<PublicProject>(`/api/projects/${encodeURIComponent(slug)}`),
    staleTime: 60_000,
  });
}
