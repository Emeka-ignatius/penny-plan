import { settingsCopyEnglish } from "../../messages/settings-copy";
import type { Area } from "../copy";

/** The words of every Settings screen. Three functions choose between wordings, so they are written out here. */
export const settingsArea: Area<typeof settingsCopyEnglish> = {
  name: "settings",
  source: settingsCopyEnglish,
  manual: {
    rowChannelsHint: {
      keys: { rowChannelsHintNone: "Add the banks, wallets and cash you use", rowChannelsHint: "{n} added" },
      fn: (t, n: number) => (n === 0 ? t("rowChannelsHintNone") : t("rowChannelsHint", { n })),
    },
    rowWhatsAppHint: {
      keys: { rowWhatsAppHintLinked: "Linked: log by sending a message", rowWhatsAppHint: "Log by sending a message" },
      fn: (t, linked: boolean) => (linked ? t("rowWhatsAppHintLinked") : t("rowWhatsAppHint")),
    },
    deleteWaiting: {
      keys: { deleteWaiting: "{n, one {# entry has} other {# entries have}} not been sent yet and will be removed too." },
      fn: (t, n: number) => t("deleteWaiting", { n }),
    },
  },
};
