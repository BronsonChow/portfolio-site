"use client";

import { useCallback, useEffect, useState } from "react";

type Result<T> = { request: string; data: T | null; error: string | null };

export function useFetch<T>(url: string | null) {
  const [attempt, set_attempt] = useState(0);
  const [result, set_result] = useState<Result<T> | null>(null);

  useEffect(() => {
    if (url === null) return;
    const request = `${attempt}:${url}`;
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
        return response.json() as Promise<T>;
      })
      .then((data) => set_result({ request, data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        set_result({ request, data: null, error: error instanceof Error ? error.message : String(error) });
      });

    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => set_attempt((current) => current + 1), []);
  const request = url === null ? null : `${attempt}:${url}`;
  const current = result !== null && result.request === request ? result : null;

  return {
    data: current?.data ?? null,
    loading: request !== null && current === null,
    error: current?.error ?? null,
    retry,
  };
}
