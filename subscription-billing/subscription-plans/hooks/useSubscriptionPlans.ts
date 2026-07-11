// Subscription Plan list/form actions.
// Keeps API persistence and toast handling outside create/list components.
import React from "react";
import { useTranslation } from "react-i18next";

import { useFilterPanelState } from "../../../../../components/listing/filters/useFilterPanelState";
import { err, success } from "../../../../../utils/toastHelper";
import { useAdminPanelModuleFilterConfigQuery } from "../../../shared/services/adminPanelModulesApi";
import { matchesMultiSelectFilter } from "../../shared/utils/subscriptionBilling.transforms";
import {
  createSubscriptionPlanRequest,
  deleteSubscriptionPlanRequest,
  listSubscriptionPlansRequest,
  updateSubscriptionPlanRequest,
} from "../services/subscriptionPlans.service";
import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../types/subscriptionPlans.types";

const SUBSCRIPTION_PLANS_FILTER_MODULE_KEY = "subscription_billing_subscription_plans";

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export const useSubscriptionPlans = () => {
  const { t } = useTranslation();
  const [items, setItems] = React.useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");
  const filterConfigQuery = useAdminPanelModuleFilterConfigQuery(
    SUBSCRIPTION_PLANS_FILTER_MODULE_KEY,
  );
  const filterConfig = filterConfigQuery.data ?? {
    moduleKey: SUBSCRIPTION_PLANS_FILTER_MODULE_KEY,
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

  const fetchPlans = React.useCallback(async () => {
    setIsLoading(true);
    const search = searchQuery.trim();

    try {
      setItems(
        await listSubscriptionPlansRequest({ limit: 100, page: 1, search: search || undefined }),
      );
    } catch (error) {
      err(getErrorMessage(error, t("app.subscriptionBilling.plans.actionFailed")));
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, t]);

  React.useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  const filteredItems = React.useMemo(() => {
    let filtered = items;

    filtered = filtered.filter((item) =>
      matchesMultiSelectFilter(item.status, appliedFilters.filters?.status),
    );

    const sortVal = Array.isArray(appliedFilters.sortBy)
      ? appliedFilters.sortBy[0]
      : appliedFilters.sortBy;

    if (sortVal === "az") {
      filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortVal === "order") {
      filtered = [...filtered].sort(
        (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
      );
    }

    return filtered;
  }, [appliedFilters, items]);

  const addSubscriptionPlan = React.useCallback(
    async (values: SubscriptionPlanFormValues) => {
      try {
        await createSubscriptionPlanRequest(values);
        success(t("app.subscriptionBilling.plans.created"));
        await fetchPlans();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.plans.actionFailed")));
        throw error;
      }
    },
    [fetchPlans, t],
  );

  const updateSubscriptionPlan = React.useCallback(
    async (id: string, values: SubscriptionPlanFormValues) => {
      try {
        await updateSubscriptionPlanRequest(id, values);
        success(t("app.subscriptionBilling.plans.updated"));
        await fetchPlans();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.plans.actionFailed")));
        throw error;
      }
    },
    [fetchPlans, t],
  );

  const deleteSubscriptionPlan = React.useCallback(
    async (id: string) => {
      try {
        await deleteSubscriptionPlanRequest(id, "Archived from Subscription Billing.");
        success(t("app.subscriptionBilling.plans.deleted"));
        await fetchPlans();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.plans.actionFailed")));
        throw error;
      }
    },
    [fetchPlans, t],
  );

  return {
    addSubscriptionPlan,
    appliedFilters,
    applyFilters,
    cancelFilterDraft,
    clearAllFilters,
    closeFilterDrawer,
    deleteSubscriptionPlan,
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
    updateSubscriptionPlan,
  };
};
