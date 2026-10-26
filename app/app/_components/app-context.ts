"use client";

import { createContext, useContext } from "react";
import type { AppState } from "./app-provider";

/**
 * The signed-in app's shared state lives in app-provider.tsx; its context is kept here, alone, so a screen that can also appear
 * before sign-in (the sign-in page itself) can ask "is there an app state?" without loading the whole signed-in app with it.
 */
export const AppContext = createContext<AppState | null>(null);

/** Like `useApp`, but the answer is null before sign-in instead of an error. */
export const useAppMaybe = () => useContext(AppContext);
