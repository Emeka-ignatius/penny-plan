import { signInCopy } from "../../messages/sign-in-copy";
import type { Area } from "../copy";

export const signInArea: Area<typeof signInCopy> = {
  name: "signIn",
  source: signInCopy,
  // an example email and example amounts are pictures, not wording
  skip: ["emailPlaceholder", "previewSpends.*.amount", "previewSafeAmount"],
};
