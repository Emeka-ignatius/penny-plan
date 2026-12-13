import { businessCopy } from "../../messages/business-copy";
import type { Area } from "../copy";

/** The words of Business mode. Plain lines only, so no hand-written functions are needed. */
export const businessArea: Area<typeof businessCopy> = {
  name: "business",
  source: businessCopy,
};
