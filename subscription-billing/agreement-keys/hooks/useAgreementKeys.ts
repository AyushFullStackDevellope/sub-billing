// Agreement Key list/form actions.
// Keeps generated raw keys inside the create response flow and never stores them in local state.
import React from "react";
import { useTranslation } from "react-i18next";

import { useFilterPanelState } from "../../../../../components/listing/filters/useFilterPanelState";
import { err, success } from "../../../../../utils/toastHelper";
import { useAdminPanelModuleFilterConfigQuery } from "../../../shared/services/adminPanelModulesApi";
import {
  matchesDateRangeFilter,
  matchesMultiSelectFilter,
  matchesNumberRangeFilter,
} from "../../shared/utils/subscriptionBilling.transforms";
import {
  createAgreementKeyRequest,
  deleteAgreementKeyRequest,
  listAgreementKeysRequest,
  revokeAgreementKeyRequest,
  updateAgreementKeyRequest,
} from "../services/agreementKeys.service";
import type { AgreementKey, AgreementKeyFormValues } from "../types/agreementKeys.types";

const AGREEMENT_KEYS_FILTER_MODULE_KEY = "subscription_billing_agreement_keys";

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export const useAgreementKeys = () => {
  const { t } = useTranslation();
  const [items, setItems] = React.useState<AgreementKey[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");
  const filterConfigQuery = useAdminPanelModuleFilterConfigQuery(AGREEMENT_KEYS_FILTER_MODULE_KEY);
  const filterConfig = filterConfigQuery.data ?? {
    moduleKey: AGREEMENT_KEYS_FILTER_MODULE_KEY,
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

  const fetchAgreementKeys = React.useCallback(async () => {
    setIsLoading(true);
    const search = searchQuery.trim();

    try {
      setItems(
        await listAgreementKeysRequest({ limit: 100, page: 1, search: search || undefined }),
      );
    } catch (error) {
      err(getErrorMessage(error, t("app.subscriptionBilling.agreementKeys.actionFailed")));
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, t]);

  React.useEffect(() => {
    void fetchAgreementKeys();
  }, [fetchAgreementKeys]);

  const filteredItems = React.useMemo(() => {
    let filtered = items;

    filtered = filtered.filter(
      (item) =>
        matchesMultiSelectFilter(item.status, appliedFilters.filters?.status) &&
        matchesDateRangeFilter(item.expiresAt, appliedFilters.filters?.expiresAt) &&
        matchesNumberRangeFilter(item.userLimit, appliedFilters.filters?.userLimit),
    );

    const sortVal = Array.isArray(appliedFilters.sortBy)
      ? appliedFilters.sortBy[0]
      : appliedFilters.sortBy;

    if (sortVal === "az") {
      filtered = [...filtered].sort((a, b) => a.keyName.localeCompare(b.keyName));
    } else if (sortVal === "expiry") {
      filtered = [...filtered].sort(
        (a, b) => new Date(a.expiresAt ?? 0).getTime() - new Date(b.expiresAt ?? 0).getTime(),
      );
    } else if (sortVal === "recent") {
      filtered = [...filtered].sort(
        (a, b) => new Date(b.issuedAt ?? 0).getTime() - new Date(a.issuedAt ?? 0).getTime(),
      );
    }

    return filtered;
  }, [appliedFilters, items]);

  const addAgreementKey = React.useCallback(
    async (values: AgreementKeyFormValues) => {
      try {
        const createdAgreementKey = await createAgreementKeyRequest(values);
        if (createdAgreementKey.rawAgreementKey && navigator.clipboard) {
          try {
            await navigator.clipboard.writeText(createdAgreementKey.rawAgreementKey);
            success(t("app.subscriptionBilling.agreementKeys.createdCopied"));
          } catch {
            success(t("app.subscriptionBilling.agreementKeys.created"));
          }
        } else {
          success(t("app.subscriptionBilling.agreementKeys.created"));
        }
        await fetchAgreementKeys();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.agreementKeys.actionFailed")));
        throw error;
      }
    },
    [fetchAgreementKeys, t],
  );

  const updateAgreementKey = React.useCallback(
    async (id: string, values: AgreementKeyFormValues) => {
      try {
        await updateAgreementKeyRequest(id, values);
        success(t("app.subscriptionBilling.agreementKeys.updated"));
        await fetchAgreementKeys();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.agreementKeys.actionFailed")));
        throw error;
      }
    },
    [fetchAgreementKeys, t],
  );

  const deleteAgreementKey = React.useCallback(
    async (id: string) => {
      try {
        await deleteAgreementKeyRequest(id);
        success(t("app.subscriptionBilling.agreementKeys.deleted"));
        await fetchAgreementKeys();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.agreementKeys.actionFailed")));
        throw error;
      }
    },
    [fetchAgreementKeys, t],
  );

  const revokeAgreementKey = React.useCallback(
    async (id: string) => {
      try {
        await revokeAgreementKeyRequest(id);
        success(t("app.subscriptionBilling.agreementKeys.revoked"));
        await fetchAgreementKeys();
      } catch (error) {
        err(getErrorMessage(error, t("app.subscriptionBilling.agreementKeys.actionFailed")));
        throw error;
      }
    },
    [fetchAgreementKeys, t],
  );

  return {
    addAgreementKey,
    appliedFilters,
    applyFilters,
    cancelFilterDraft,
    clearAllFilters,
    closeFilterDrawer,
    deleteAgreementKey,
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
    revokeAgreementKey,
    searchQuery,
    setDraftFilterValue,
    setDraftGroupBy,
    setDraftSortBy,
    setSearchQuery,
    updateAgreementKey,
  };
};
