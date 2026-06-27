import React from "react";

import {
  createCouponCodeRequest,
  deleteCouponCodeRequest,
  listCouponCodesRequest,
  updateCouponCodeRequest,
} from "../services/subscriptionBillingApi";
import type { CouponCode, CouponCodeFormValues } from "../types/subscriptionBilling.types";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

let localCouponCodeItems: CouponCode[] = [];

export const useCouponCodes = () => {
  const [items, setItems] = React.useState<CouponCode[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const fetchCouponCodes = async () => {
      setIsLoading(true);

      try {
        if (localCouponCodeItems.length > 0) {
          setItems(localCouponCodeItems);
          return;
        }

        const couponCodes = await listCouponCodesRequest();
        localCouponCodeItems = couponCodes;
        setItems(couponCodes);
      } catch (error) {
        console.error("Failed to fetch coupon codes:", error);
        setItems([]);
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
    async (values: CouponCodeFormValues) => {
      const nextCouponCode = mapFormValuesToCoupon(values);

      try {
        // TODO(EPIC-6 backend): Use the returned coupon from the API response instead of locally mapped coupon.
        await createCouponCodeRequest(values);
      } catch (error) {
        console.error("Failed to create coupon code via API, using local fallback:", error);
      }

      // TODO(EPIC-6 backend): Remove local fallback once backend create is confirmed working.
      setItems((currentItems) => [nextCouponCode, ...currentItems]);
      localCouponCodeItems = [nextCouponCode, ...localCouponCodeItems];
    },
    [mapFormValuesToCoupon],
  );

  const updateCouponCode = React.useCallback(
    async (id: string, values: CouponCodeFormValues) => {
      try {
        // TODO(EPIC-6 backend): Use the returned coupon from the API response instead of locally mapped coupon.
        await updateCouponCodeRequest(id, values);
      } catch (error) {
        console.error("Failed to update coupon code via API, using local fallback:", error);
      }

      // TODO(EPIC-6 backend): Remove local fallback once backend update is confirmed working.
      setItems((currentItems) => {
        const nextItems = currentItems.map((item) =>
          item.id === id ? mapFormValuesToCoupon(values, item) : item,
        );
        localCouponCodeItems = nextItems;
        return nextItems;
      });
    },
    [mapFormValuesToCoupon],
  );

  const deleteCouponCode = React.useCallback(async (id: string) => {
    try {
      // TODO(EPIC-6 backend): Replace with backend delete/archive API confirmation.
      await deleteCouponCodeRequest(id);
    } catch (error) {
      console.error("Failed to delete coupon code via API, using local fallback:", error);
    }

    // TODO(EPIC-6 backend): Remove local fallback once backend delete is confirmed working.
    setItems((currentItems) => {
      const nextItems = currentItems.filter((item) => item.id !== id);
      localCouponCodeItems = nextItems;
      return nextItems;
    });
  }, []);

  return {
    addCouponCode,
    deleteCouponCode,
    filteredItems,
    isLoading,
    items,
    searchQuery,
    setSearchQuery,
    updateCouponCode,
  };
};
