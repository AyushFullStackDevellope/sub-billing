// Coupon Code list/form actions.
// Keeps API persistence and toast handling outside create/list components.
import React from "react";
import { useTranslation } from "react-i18next";

import { useFilterPanelState } from "../../../../../components/listing/filters/useFilterPanelState";
import { err, success } from "../../../../../utils/toastHelper";
import { useAdminPanelModuleFilterConfigQuery } from "../../../shared/services/adminPanelModulesApi";
import {
  matchesDateRangeFilter,
  matchesMultiSelectFilter,
} from "../../shared/utils/subscriptionBilling.transforms";
import {
  createCouponCodeRequest,
  deleteCouponCodeRequest,
  listCouponCodesRequest,
  updateCouponCodeRequest,
} from "../services/couponCodes.service";
import type { CouponCode, CouponCodeFormValues } from "../types/couponCodes.types";

const COUPON_CODES_FILTER_MODULE_KEY = "subscription_billing_coupon_codes";

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export const useCouponCodes = () => {
  const { t } = useTranslation();
  const [items, setItems] = React.useState<CouponCode[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");
  const filterConfigQuery = useAdminPanelModuleFilterConfigQuery(COUPON_CODES_FILTER_MODULE_KEY);
  const filterConfig = filterConfigQuery.data ?? {
    moduleKey: COUPON_CODES_FILTER_MODULE_KEY,
    groupBy: [],
    sortBy: [],
    sections: [],
    quickTip: null,
  };
  const {
    isOpen: isFilterDrawerOpen,
    open: openFilterDrawer,
    close: closeFilterDrawer,
    applied: appliedFilters,
    draft: draftFilters,
    setGroupBy: setDraftGroupBy,
    setSortBy: setDraftSortBy,
    setFilterValue: setDraftFilterValue,
    apply: applyFilters,
    cancel: cancelFilterDraft,
    clearAll: clearAllFilters,
    removeAppliedFilter,
    chips: filterChips,
    hasDraftChanges,
    hasAppliedValues,
  } = useFilterPanelState(filterConfig.moduleKey, filterConfig);

  const fetchCouponCodes = React.useCallback(async () => {
    setIsLoading(true);
    const search = searchQuery.trim();

    try {
      setItems(await listCouponCodesRequest({ limit: 100, page: 1, search: search || undefined }));
    } catch (error) {
      err(getErrorMessage(error, t("app.subscriptionBilling.coupons.actionFailed")));
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, t]);

  React.useEffect(() => {
    void fetchCouponCodes();
  }, [fetchCouponCodes]);

  const filteredItems = React.useMemo(() => {
    let filtered = items;

    filtered = filtered.filter(
      (item) =>
        matchesMultiSelectFilter(item.status, appliedFilters.filters?.status) &&
        matchesMultiSelectFilter(item.country, appliedFilters.filters?.country) &&
        matchesDateRangeFilter(item.validUntil, appliedFilters.filters?.expiryDate),
    );

    const sortVal = Array.isArray(appliedFilters.sortBy)
      ? appliedFilters.sortBy[0]
      : appliedFilters.sortBy;

    if (sortVal === "az") {
      filtered = [...filtered].sort((a, b) => a.code.localeCompare(b.code));
    } else if (sortVal === "expiry") {
      filtered = [...filtered].sort(
        (a, b) => new Date(a.validUntil ?? 0).getTime() - new Date(b.validUntil ?? 0).getTime(),
      );
    } else if (sortVal === "recent") {
      filtered = [...filtered].sort(
        (a, b) => new Date(b.validFrom ?? 0).getTime() - new Date(a.validFrom ?? 0).getTime(),
      );
    }

    return filtered;
  }, [appliedFilters, items]);

  const addCouponCode = React.useCallback(
    async (values: CouponCodeFormValues) => {
      try {
        await createCouponCodeRequest(values);
        success(t("app.subscriptionBilling.coupons.created"));
        await fetchCouponCodes();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.coupons.actionFailed")));
        throw error;
      }
    },
    [fetchCouponCodes, t],
  );

  const updateCouponCode = React.useCallback(
    async (id: string, values: CouponCodeFormValues) => {
      try {
        await updateCouponCodeRequest(id, values);
        success(t("app.subscriptionBilling.coupons.updated"));
        await fetchCouponCodes();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.coupons.actionFailed")));
        throw error;
      }
    },
    [fetchCouponCodes, t],
  );

  const deleteCouponCode = React.useCallback(
    async (id: string) => {
      try {
        await deleteCouponCodeRequest(id, "Archived from Subscription Billing.");
        success(t("app.subscriptionBilling.coupons.deleted"));
        await fetchCouponCodes();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.coupons.actionFailed")));
        throw error;
      }
    },
    [fetchCouponCodes, t],
  );

  return {
    addCouponCode,
    appliedFilters,
    applyFilters,
    cancelFilterDraft,
    clearAllFilters,
    closeFilterDrawer,
    deleteCouponCode,
    draftFilters,
    filterChips,
    filterConfig,
    filteredItems,
    hasDraftChanges,
    hasAppliedValues,
    isFilterDrawerOpen,
    isLoading,
    items,
    openFilterDrawer,
    removeAppliedFilter,
    searchQuery,
    setDraftFilterValue,
    setDraftGroupBy,
    setDraftSortBy,
    setSearchQuery,
    updateCouponCode,
  };
};
