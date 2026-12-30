import type { BusinessCategory } from "@/lib/business/business-fields";
import type { businessCopy } from "@/lib/messages/business-copy";

type CategoryWords = Pick<
  typeof businessCopy,
  | "categoryStock"
  | "categoryPackaging"
  | "categorySpoilage"
  | "categoryTransport"
  | "categoryDelivery"
  | "categoryRent"
  | "categoryStaff"
  | "categoryUtilities"
  | "categoryElectricity"
  | "categoryWater"
  | "categoryDataAirtime"
  | "categoryEquipment"
  | "categoryRepairs"
  | "categorySupplies"
  | "categoryMarketing"
  | "categoryFees"
  | "categoryLevies"
  | "categoryOther"
>;

/** What a cost was for, in the person's words. Shared by the Add sheet and the Business screens. */
export const categoryName = (b: CategoryWords, c: BusinessCategory): string =>
  ({
    STOCK: b.categoryStock,
    PACKAGING: b.categoryPackaging,
    SPOILAGE: b.categorySpoilage,
    TRANSPORT: b.categoryTransport,
    DELIVERY: b.categoryDelivery,
    RENT: b.categoryRent,
    STAFF: b.categoryStaff,
    UTILITIES: b.categoryUtilities,
    ELECTRICITY: b.categoryElectricity,
    WATER: b.categoryWater,
    DATA_AIRTIME: b.categoryDataAirtime,
    EQUIPMENT: b.categoryEquipment,
    REPAIRS: b.categoryRepairs,
    SUPPLIES: b.categorySupplies,
    MARKETING: b.categoryMarketing,
    FEES: b.categoryFees,
    LEVIES: b.categoryLevies,
    OTHER: b.categoryOther,
  })[c];
