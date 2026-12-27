import type { BusinessCategory } from "@/lib/business/business-fields";
import type { businessCopy } from "@/lib/messages/business-copy";

/** What a cost was for, in the person's words. Shared by the Add sheet and the Business screens. */
export const categoryName = (b: Pick<typeof businessCopy, "categoryStock" | "categoryPackaging" | "categoryTransport" | "categoryRent" | "categoryStaff" | "categoryUtilities" | "categoryEquipment" | "categoryMarketing" | "categoryFees" | "categoryOther">, c: BusinessCategory): string =>
  ({ STOCK: b.categoryStock, PACKAGING: b.categoryPackaging, TRANSPORT: b.categoryTransport, RENT: b.categoryRent, STAFF: b.categoryStaff, UTILITIES: b.categoryUtilities, EQUIPMENT: b.categoryEquipment, MARKETING: b.categoryMarketing, FEES: b.categoryFees, OTHER: b.categoryOther })[c];
