import { tourCopy } from "../../messages/tour-copy";
import type { Area } from "../copy";

export const tourArea: Area<typeof tourCopy> = {
  name: "tour",
  source: tourCopy,
  // `target` names the part of the screen to point at: it is looked up by that exact name, so it must never change
  skip: ["tours.*.*.target"],
};
