"use client";

import { useCallback, useEffect, useState } from "react";
import type { Post, Series } from "@/features/admin/types";

interface Options {
  enabled: boolean;
  headers: HeadersInit;
  search: string;
  filterSeries: string;
  onError: (message: string) => void;
}

/**
 * Loads the admin post list and series list. Re-fetches when the filters change
 * or `refresh()` is called. `loading` is true while the current request is in flight.
 */
export function useAdminData({ enabled, headers, search, filterSeries, onError }: Options) {
  const [version, setVersion] = useState(0);
  const requestKey = `${version}|${search}|${filterSeries}`;
  const [postsState, setPostsState] = useState<{ key: string; posts: Post[] }>({ key: "", posts: [] });
  const [series, setSeries] = useState<Series[]>([]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const params = new URLSearchParams({ all: "true", limit: "200" });
    if (search) params.set("search", search);
    if (filterSeries) params.set("series", filterSeries);

    fetch(`/api/blog?${params}`, { headers })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch posts");
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const posts: Post[] = [
          ...data.series.flatMap((s: { posts: Post[] }) => s.posts),
          ...(data.categories ?? []).flatMap((c: { posts: Post[] }) => c.posts),
          ...data.standalone,
        ];
        setPostsState({ key: requestKey, posts });
      })
      .catch(() => {
        if (cancelled) return;
        onError("Failed to load posts");
        setPostsState((prev) => ({ ...prev, key: requestKey }));
      });
    return () => {
      cancelled = true;
    };
    // requestKey already encodes version/search/filterSeries
  }, [enabled, headers, requestKey, search, filterSeries, onError]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch("/api/blog/series", { headers })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch series");
        return res.json();
      })
      .then((data) => !cancelled && setSeries(data.series))
      .catch(() => !cancelled && onError("Failed to load series"));
    return () => {
      cancelled = true;
    };
  }, [enabled, headers, version, onError]);

  return {
    posts: postsState.posts,
    series,
    loading: enabled && postsState.key !== requestKey,
    refresh,
  };
}
