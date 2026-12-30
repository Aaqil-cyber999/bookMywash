"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/overlay";

/** Small helper for calling JSON APIs with loading + toast feedback. */
export function useApi() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const call = useCallback(
    async <T = unknown,>(
      url: string,
      options: {
        method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
        body?: unknown;
        success?: string;
        refresh?: boolean;
        silent?: boolean;
      } = {}
    ): Promise<{ ok: boolean; data: T | null; error?: string }> => {
      setLoading(true);
      try {
        const res = await fetch(url, {
          method: options.method ?? "POST",
          headers: { "Content-Type": "application/json" },
          body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const error = (data as { error?: string }).error ?? "Something went wrong";
          if (!options.silent) toast({ title: "Action failed", description: error, tone: "error" });
          return { ok: false, data: null, error };
        }
        if (options.success) toast({ title: options.success });
        if (options.refresh !== false) router.refresh();
        return { ok: true, data: data as T };
      } catch {
        if (!options.silent)
          toast({ title: "Network error", description: "Please check your connection.", tone: "error" });
        return { ok: false, data: null, error: "Network error" };
      } finally {
        setLoading(false);
      }
    },
    [router, toast]
  );

  return { call, loading };
}
