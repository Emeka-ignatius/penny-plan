"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";
import { FROM_MY_BUSINESS_CATEGORY_ID } from "@/lib/business/business-fields";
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

  const everything = query.data ?? saved ?? [];
  // "From my business" belongs to the personal side of a business withdrawal: it is named wherever that entry shows, but never offered to pick.
  const list = everything.filter((c) => c.id !== FROM_MY_BUSINESS_CATEGORY_ID);
  const nameOf = (id: string | null | undefined) => everything.find((c) => c.id === id)?.name ?? null;
  return { list, nameOf, ready: list.length > 0 };
}

/** GET /v1/categories, as the API sends it (with which are built in), for the Settings screen. */
export const useCategoryList = () =>
  useQuery({
    queryKey: keys.categoryList,
    queryFn: () => unwrap(api.GET("/v1/categories")),
    retry: 1,
    staleTime: 5 * 60_000,
  });

/** POST /v1/categories, PATCH /v1/categories/{id}, DELETE /v1/categories/{id} (hides it; past entries keep it). */
export function useCategoryActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.categories });
  return {
    create: useMutation({ mutationFn: (body: { name: string; kind: "EXPENSE" | "INCOME"; parentId?: string | null }) => unwrap(api.POST("/v1/categories", { body })), onSuccess: refresh }),
    rename: useMutation({ mutationFn: ({ id, name }: { id: string; name: string }) => unwrap(api.PATCH("/v1/categories/{id}", { params: { path: { id } }, body: { name } })), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (id: string) => unwrap(api.DELETE("/v1/categories/{id}", { params: { path: { id } } })), onSuccess: refresh }),
  };
}
