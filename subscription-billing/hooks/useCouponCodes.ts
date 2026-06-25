import React from "react";

import { listCouponCodesRequest } from "../services/subscriptionBillingApi";
import type { CouponCode, CouponCodeFormValues } from "../types/subscriptionBilling.types";
import { DUMMY_COUPON_CODES } from "../utils/subscriptionBilling.constants";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

export const useCouponCodes = () => {
  const [items, setItems] = React.useState<CouponCode[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const fetchCouponCodes = async () => {
      setIsLoading(true);

      try {
        const couponCodes = await listCouponCodesRequest();
        setItems(couponCodes.length > 0 ? couponCodes : DUMMY_COUPON_CODES);
      } catch (error) {
        console.error("Failed to fetch coupon codes:", error);
        setItems(DUMMY_COUPON_CODES);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchCouponCodes();
  }, []);

  const filteredItems = React.useMemo(
    () =>
      items.filter((item) =>
        matchesSearch(
          [
            item.code,
            item.country,
            item.type,
            item.subtype,
            item.planName,
            item.discountLabel,
            item.maxLimit?.toString(),
            item.status,
          ],
          searchQuery,
        ),
      ),
    [items, searchQuery],
  );

  const mapFormValuesToCoupon = React.useCallback(
    (values: CouponCodeFormValues, existing?: CouponCode): CouponCode => ({
      id: existing?.id ?? `coupon-${Date.now()}`,
      code: values.code.trim(),
      country: values.country,
      discountLabel: values.discountLabel.trim(),
      maxLimit: values.maxLimit.trim() ? Number(values.maxLimit) : null,
      planName: values.planName,
      status: values.status.toLowerCase() as CouponCode["status"],
      subtype: values.subtype,
      type: values.type,
      validFrom: values.validFrom || null,
      validUntil: values.validUntil || null,
    }),
    [],
  );

  const addCouponCode = React.useCallback(
    (values: CouponCodeFormValues) => {
      setItems((currentItems) => [mapFormValuesToCoupon(values), ...currentItems]);
    },
    [mapFormValuesToCoupon],
  );

  const updateCouponCode = React.useCallback(
    (id: string, values: CouponCodeFormValues) => {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === id ? mapFormValuesToCoupon(values, item) : item,
        ),
      );
    },
    [mapFormValuesToCoupon],
  );

  return {
    addCouponCode,
    filteredItems,
    isLoading,
    items,
    searchQuery,
    setSearchQuery,
    updateCouponCode,
  };
};
