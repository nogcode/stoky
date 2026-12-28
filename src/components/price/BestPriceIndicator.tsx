"use client";

import { useLocale, useTranslations } from "next-intl";

import { DEFAULT_CURRENCY, formatUnitPrice } from "@/lib/money";
import { api } from "@/lib/trpc/client";
import { useQuantityFormat } from "@/lib/inventory/quantity";

export function BestPriceIndicator({ productId }: { productId: string }) {
  const t = useTranslations("prices");
  const units = useQuantityFormat();
  const locale = useLocale();
  const { data: prices, isLoading } = api.price.getLatestPrices.useQuery({
    productId,
  });

  if (isLoading || !prices || prices.length === 0) {
    return null;
  }

  // By unit price: `price` is the total paid for `quantity` units, so a
  // six-pack ranked by it lost to a single carton (see StoreComparison).
  const sortedPrices = [...prices].sort((a, b) =>
    a.unitPrice.comparedTo(b.unitPrice),
  );
  const bestPrice = sortedPrices[0]!;

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{t("bestPrice")}:</span>
      {/* Ink, not `ok`: a ranking is not a state. */}
      <span className="font-medium text-foreground">
        {formatUnitPrice(
          locale,
          bestPrice.unitPrice,
          bestPrice.currency ?? DEFAULT_CURRENCY,
        )}{" "}
        {t("perUnit", { unit: units.unit(bestPrice.unit, 1) })}
      </span>
      <span className="text-sm text-muted-foreground">
        {t("atStore", { store: bestPrice.store.name })}
      </span>
    </div>
  );
}
