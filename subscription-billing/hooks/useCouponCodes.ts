import React from "react";

import { err, success } from "../../../../utils/toastHelper";
import {
  createCouponCodeRequest,
  deleteCouponCodeRequest,
  listCouponCodesRequest,
  updateCouponCodeRequest,
} from "../services/subscriptionBillingApi";
import type { CouponCode, CouponCodeFormValues } from "../types/subscriptionBilling.types";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Coupon code action failed.";

export const useCouponCodes = () => {
  const [items, setItems] = React.useState<CouponCode[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  const fetchCouponCodes = React.useCallback(async () => {
    setIsLoading(true);

    try {
      setItems(await listCouponCodesRequest({ limit: 100, page: 1 }));
    } catch (error) {
      err(getErrorMessage(error));
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchCouponCodes();
  }, [fetchCouponCodes]);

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

  const addCouponCode = React.useCallback(
    async (values: CouponCodeFormValues) => {
      try {
        await createCouponCodeRequest(values);
        success("Coupon code created successfully.");
        await fetchCouponCodes();
      } catch (error) {
        err(getErrorMessage(error));
        throw error;
      }
    },
    [fetchCouponCodes],
  );

  const updateCouponCode = React.useCallback(
    async (id: string, values: CouponCodeFormValues) => {
      try {
        await updateCouponCodeRequest(id, values);
        success("Coupon code updated successfully.");
        await fetchCouponCodes();
      } catch (error) {
        err(getErrorMessage(error));
        throw error;
      }
    },
    [fetchCouponCodes],
  );

  const deleteCouponCode = React.useCallback(async (id: string) => {
    try {
      await deleteCouponCodeRequest(id, "Archived from Subscription Billing.");
      success("Coupon code deleted successfully.");
      await fetchCouponCodes();
    } catch (error) {
      err(getErrorMessage(error));
      throw error;
    }
  }, [fetchCouponCodes]);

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
