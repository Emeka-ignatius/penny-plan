import { statementCopy } from "../../messages/statement-copy";
import type { Area } from "../copy";

/** The words for asking for a spending statement. */
export const statementArea: Area<typeof statementCopy> = { name: "statement", source: statementCopy };
