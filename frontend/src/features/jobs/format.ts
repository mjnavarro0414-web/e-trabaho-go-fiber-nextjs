import { english, say, type T } from "@/lib/i18n/translate";
import { formatPrice } from "@/features/services/format";
import type { PriceUnit, ServiceIntent } from "@/features/services/types";

export const postKinds: Record<ServiceIntent, string> = {
  offer: say("Service offered"),
  need: say("Service needed"),
};

export const postPrice = (amount: string | null, unit: PriceUnit, t: T = english) =>
  (unit === "negotiable" ? null : formatPrice(amount, unit, t)) ??
  t("To be agreed");
