import { businessCopy } from "../../messages/business-copy";
import type { Area } from "../copy";

/**
 * The words of Business mode. Every function only fills in blanks, so no hand-written entries are needed. The example phrases are
 * what to type (the business words reader knows them as they are), so they are not translated.
 */
export const businessArea: Area<typeof businessCopy> = {
  name: "business",
  source: businessCopy,
  skip: ["barExample", "exampleSale", "exampleCost", "examplePutIn", "exampleTookOut"],
};
