"use client";

import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/me: who is signed in, their name, language and income pattern. */
export const useMe = () =>
  useQuery({
    queryKey: keys.me,
    queryFn: () => unwrap(api.GET("/v1/me")),
    retry: 1,
  });
