"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

export type NotificationType = "DAILY_REMINDER" | "OVERSPENDING_ALERT" | "WEEKLY_DIGEST";
export type Channel = "PUSH" | "IN_APP" | "EMAIL" | "WHATSAPP";
export type QuietHours = { start: string; end: string } | null;

/** GET /v1/notifications/preferences: one entry per kind of notice, with sensible defaults until changed. */
export const useNotificationPrefs = () =>
  useQuery({
    queryKey: keys.notificationPrefs,
    queryFn: () => unwrap(api.GET("/v1/notifications/preferences")),
    retry: 1,
    staleTime: 60_000,
  });

export interface PrefChanges {
  enabled?: boolean;
  channels?: Channel[];
  quietHours?: QuietHours;
}

/** PATCH /v1/notifications/preferences/{type}: switch one on or off, choose where it goes, set quiet hours. */
export function useUpdatePref() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ type, changes }: { type: NotificationType; changes: PrefChanges }) => unwrap(api.PATCH("/v1/notifications/preferences/{type}", { params: { path: { type } }, body: changes })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.notificationPrefs }),
  });
}

/** POST /v1/notifications/test: send a test push and email to the signed-in person right now, and learn what worked. */
export const useSendTestNotification = () => useMutation({ mutationFn: () => unwrap(api.POST("/v1/notifications/test")) });
