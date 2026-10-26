import { firstRunCopy } from "../../messages/first-run-copy";
import type { Area } from "../copy";

/** `decor` is the faint example phrases floating behind the forms, deliberately in several languages: not translated. */
export const firstRunArea: Area<typeof firstRunCopy> = {
  name: "firstRun",
  source: firstRunCopy,
  skip: ["decor", "safeSample"],
  manual: {
    channelsDone: {
      keys: { channelsNone: "None added yet", channelsAdded: "{n} added" },
      fn: (t, n: number) => (n === 0 ? t("channelsNone") : t("channelsAdded", { n })),
    },
    pickedCount: {
      keys: { pickedCountNone: "Nothing picked yet", pickedCountSome: "{n} picked" },
      fn: (t, n: number) => (n === 0 ? t("pickedCountNone") : t("pickedCountSome", { n })),
    },
  },
};
