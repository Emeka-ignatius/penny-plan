"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getDb } from "@/lib/offline-sync/db";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

export type AccountType = "BANK" | "WALLET" | "CASH" | "AJO" | "OTHER";

export interface AccountInfo {
  id: string;
  name: string;
  type: AccountType;
}

const META_KEY = "accounts";

/** GET /v1/accounts: the labels a person keeps for where their money lives (banks, wallets, cash, ajo). Not bank links. */
export const useAccounts = () =>
  useQuery({
    queryKey: keys.accounts,
    queryFn: async () => {
      const list = (await unwrap(api.GET("/v1/accounts"))).filter((a) => !a.archivedAt);
      void getDb().meta.put({ key: META_KEY, value: JSON.stringify(list.map(({ id, name, type }) => ({ id, name, type }))) });
      return list;
    },
    retry: 1,
    staleTime: 5 * 60_000,
  });

export interface AccountInput {
  name: string;
  type: AccountType;
  openingBalanceKobo?: number | null;
}

/** POST /v1/accounts, PATCH /v1/accounts/{id}, DELETE /v1/accounts/{id} (hides it; past entries keep it). */
export function useAccountActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.accounts });
  return {
    create: useMutation({ mutationFn: (body: AccountInput) => unwrap(api.POST("/v1/accounts", { body })), onSuccess: refresh }),
    update: useMutation({ mutationFn: ({ id, ...body }: Partial<AccountInput> & { id: string }) => unwrap(api.PATCH("/v1/accounts/{id}", { params: { path: { id } }, body })), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (id: string) => unwrap(api.DELETE("/v1/accounts/{id}", { params: { path: { id } } })), onSuccess: refresh }),
  };
}

/**
 * The places a person's money lives, kept on the phone so their names show with no signal. The saved copy shows at
 * once; the server's list replaces it when we can reach it. For pickers (the Add sheet), not for the Settings screen.
 */
export function useAccountList(): AccountInfo[] {
  const [saved, setSaved] = useState<AccountInfo[]>([]);
  useEffect(() => {
    void getDb()
      .meta.get(META_KEY)
      .then((row) => {
        try {
          if (row) setSaved(JSON.parse(row.value) as AccountInfo[]);
        } catch {
          // a damaged copy is ignored; the server's list replaces it
        }
      });
  }, []);
  const query = useAccounts();
  return query.data?.map(({ id, name, type }) => ({ id, name, type })) ?? saved;
}
