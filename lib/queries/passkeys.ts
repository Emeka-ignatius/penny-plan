"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { passkeyCopy } from "@/lib/messages/passkey-copy";
import { ApiProblem } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** A fingerprint or face sign-in saved on a device, as the sign-in service lists it. */
export interface PasskeyInfo {
  id: string;
  name: string | null;
  deviceType: string;
  backedUp: boolean;
  createdAt: string | null;
}

/**
 * These calls go to PennyPlan's own sign-in (/v1/auth/passkey/*), not the generated API client: sign-in is not part of the
 * OpenAPI contract. The sign-in library is loaded only when one of them runs, so it stays out of every other screen.
 */
const client = () => import("@/lib/auth-client").then((m) => m.authClient);

type Failure = { status?: number; code?: string; message?: string } | null | undefined;

/** The sign-in service answers with `{ data, error }`. Anything in `error` becomes the app's one kind of problem. */
const problem = (error: Failure) => new ApiProblem({ status: error?.status ?? 500, code: error?.code, message: error?.message });

/** GET /v1/auth/passkey/list-user-passkeys */
export const usePasskeys = () =>
  useQuery({
    queryKey: keys.passkeys,
    queryFn: async (): Promise<PasskeyInfo[]> => {
      const { data, error } = await (await client()).$fetch<PasskeyInfo[]>("/passkey/list-user-passkeys", { method: "GET" });
      if (error || !Array.isArray(data)) throw problem(error);
      return data;
    },
    retry: 1,
  });

/** What happened when someone tried to save this phone. "stopped" is the person closing the prompt: calm, not a problem. */
export type AddOutcome = "saved" | "stopped" | "already";

/** POST /v1/auth/passkey/register (the phone's own unlock prompt), then verify. */
export function usePasskeyActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.passkeys });
  return {
    add: useMutation({
      mutationFn: async (): Promise<AddOutcome> => {
        const { error } = await (await client()).passkey.addPasskey({ name: passkeyCopy.deviceName, authenticatorAttachment: "platform" });
        if (!error) return "saved";
        if (/PREVIOUSLY_REGISTERED/i.test((error as Failure)?.code ?? "")) return "already";
        if (error.status === 400) return "stopped";
        throw problem(error);
      },
      onSuccess: refresh,
    }),
    /** POST /v1/auth/passkey/delete-passkey. Only the signed-in person's own can be removed (checked by the service). */
    remove: useMutation({
      mutationFn: async (id: string) => {
        const { error } = await (await client()).$fetch("/passkey/delete-passkey", { method: "POST", body: { id } });
        if (error) throw problem(error);
      },
      onSuccess: refresh,
    }),
  };
}
