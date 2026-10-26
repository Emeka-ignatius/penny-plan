import { passkeyCopy } from "../../messages/passkey-copy";
import type { Area } from "../copy";

export const passkeyArea: Area<typeof passkeyCopy> = { name: "passkey", source: passkeyCopy };
