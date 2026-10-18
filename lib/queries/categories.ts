"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";
import { getDb } from "@/lib/offline-sync/db";

export interface CategoryInfo {
  id: string;
  name: string;
  kind: "EXPENSE" | "INCOME";
  parentId: string | null;
}

const META_KEY = "categories";

/**
 * The category list, kept on the phone so names show with no signal. The saved copy is shown at once, and the
 * server's version replaces it when we can reach it.
 */
export function useCategories() {
  const [saved, setSaved] = useState<CategoryInfo[] | null>(null);
  useEffect(() => {
    void getDb()
      .meta.get(META_KEY)
      .then((row) => {
        try {
          if (row) setSaved(JSON.parse(row.value) as CategoryInfo[]);
        } catch {
          // a damaged copy is ignored; the server's list replaces it
        }
      });
  }, []);

  const query = useQuery({
    queryKey: keys.categories,
    queryFn: async () => {
      // GET /v1/categories
      const rows = await unwrap(api.GET("/v1/categories"));
      const list: CategoryInfo[] = rows.map((c) => ({ id: c.id, name: c.name, kind: c.kind, parentId: c.parentId }));
      void getDb().meta.put({ key: META_KEY, value: JSON.stringify(list) });
      return list;
    },
    staleTime: 10 * 60_000,
    retry: 1,
  });

  const list = query.data ?? saved ?? [];
  const nameOf = (id: string | null | undefined) => list.find((c) => c.id === id)?.name ?? null;
  return { list, nameOf, ready: list.length > 0 };
}
