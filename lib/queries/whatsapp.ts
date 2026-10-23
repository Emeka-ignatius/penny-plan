"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/**
 * GET /v1/whatsapp/link: is logging by WhatsApp available, has the person agreed, is a number linked (masked), or is a code
 * waiting. While a code is waiting it is read again every few seconds, so the page notices the moment the person sends it.
 */
export const useWhatsAppLink = () =>
  useQuery({
    queryKey: keys.whatsapp,
    queryFn: () => unwrap(api.GET("/v1/whatsapp/link")),
    retry: 1,
    refetchInterval: (query) => (query.state.data?.pending ? 3000 : false),
  });

/** POST /v1/whatsapp/link (a fresh code) and DELETE /v1/whatsapp/link (forget the number; safe to repeat). */
export function useWhatsAppActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.whatsapp });
  return {
    start: useMutation({ mutationFn: () => unwrap(api.POST("/v1/whatsapp/link")), onSuccess: refresh }),
    unlink: useMutation({ mutationFn: () => unwrap(api.DELETE("/v1/whatsapp/link")), onSuccess: refresh }),
  };
}
