// Listing state for Tenants & Institutes.
// Uses temporary local fallback rows until middleware exposes complete institute listing data.
import React from "react";
import { useTranslation } from "react-i18next";

import { useFilterPanelState } from "../../../../../components/listing/filters/useFilterPanelState";
import { useToast } from "../../../../../context/ToastContext";
import { useAdminPanelModuleFilterConfigQuery } from "../../../shared/services/adminPanelModulesApi";
import { fallbackTenantsInstitutes } from "../../shared/utils/index";
import {
  matchesMultiSelectFilter,
  matchesSearch,
} from "../../shared/utils/subscriptionBilling.transforms";
import type { AssignedUserSummary } from "../components/assigned-users/index";
import {
  assignTenantInstituteUsersRequest,
  listTenantsInstitutesRequest,
} from "../services/tenantInstitutes.service";
import type { AssignedUser, TenantInstituteSubscription } from "../types/tenantInstitutes.types";

const TENANTS_INSTITUTES_FILTER_MODULE_KEY = "subscription_billing_tenants_institutes";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isBackedByTenantSubscription = (item: TenantInstituteSubscription) =>
  UUID_PATTERN.test(item.tenantId) && UUID_PATTERN.test(item.instituteId);

const toAssignedUser = (user: AssignedUserSummary): AssignedUser => ({
  avatarUrl: user.avatarUrl ?? null,
  email: user.email,
  id: user.id,
  name: user.name,
  phone: user.phone,
});

const tenantInstituteMatchesSearch = (item: TenantInstituteSubscription, search: string) =>
  matchesSearch(
    [
      item.tenantName,
      item.tenantType,
      item.instituteName,
      item.instituteType,
      item.instituteSubtype,
      item.planName,
      item.signupProgress,
      item.billingEmail,
      ...item.assignedUsers.flatMap((user) => [user.name, user.email, user.phone]),
      item.status,
    ],
    search,
  );

const getFallbackTenantInstituteRows = (search: string) =>
  search
    ? fallbackTenantsInstitutes.filter((item) => tenantInstituteMatchesSearch(item, search))
    : fallbackTenantsInstitutes;

export const useTenantsInstitutes = () => {
  const { t } = useTranslation();
  const { err, info, success } = useToast();
  const [items, setItems] = React.useState<TenantInstituteSubscription[]>([]);
  const [assigningId, setAssigningId] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");
  const filterConfigQuery = useAdminPanelModuleFilterConfigQuery(
    TENANTS_INSTITUTES_FILTER_MODULE_KEY,
  );
  const filterConfig = filterConfigQuery.data ?? {
    moduleKey: TENANTS_INSTITUTES_FILTER_MODULE_KEY,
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

  React.useEffect(() => {
    let isMounted = true;
    const search = searchQuery.trim();

    setIsLoading(true);
    listTenantsInstitutesRequest({ limit: 100, page: 1, search: search || undefined })
      .then((rows) => {
        if (isMounted) {
          // TODO(EPIC-6 institutes API): remove fallback once backend listing is finalized.
          setItems(rows.length > 0 ? rows : getFallbackTenantInstituteRows(search));
        }
      })
      .catch(() => {
        if (isMounted) {
          // TODO(EPIC-6 institutes API): remove fallback once backend listing is finalized.
          setItems(getFallbackTenantInstituteRows(search));
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [searchQuery]);

  const assignUsers = React.useCallback(
    async (
      item: TenantInstituteSubscription,
      userIds: string[],
      selectedUsers: AssignedUserSummary[],
    ) => {
      setAssigningId(item.id);

      try {
        if (isBackedByTenantSubscription(item)) {
          const updatedItem = await assignTenantInstituteUsersRequest(
            item.tenantId,
            item.instituteId,
            userIds,
          );

          setItems((currentItems) =>
            currentItems.map((currentItem) =>
              currentItem.id === item.id ? { ...currentItem, ...updatedItem } : currentItem,
            ),
          );
          success(t("app.subscriptionBilling.assignedUsers.assignmentUpdated"));
        } else {
          // Placeholder institute (not yet persisted in middleware): assign the real
          // platform users locally so the flow works until the tenant subscription exists.
          const assignedUsers = selectedUsers.map(toAssignedUser);

          setItems((currentItems) =>
            currentItems.map((currentItem) =>
              currentItem.id === item.id
                ? {
                    ...currentItem,
                    assignedUser: assignedUsers[0] ?? currentItem.assignedUser,
                    assignedUsers,
                  }
                : currentItem,
            ),
          );
          info(t("app.subscriptionBilling.assignedUsers.demoAssignmentNotPersistent"));
        }
      } catch (error) {
        err(t("app.subscriptionBilling.assignedUsers.assignmentFailed"));
        throw error;
      } finally {
        setAssigningId(null);
      }
    },
    [err, info, success, t],
  );

  const filteredItems = React.useMemo(() => {
    let filtered = items;

    filtered = filtered.filter((item) =>
      matchesMultiSelectFilter(item.status, appliedFilters.filters?.status),
    );

    const sortVal = Array.isArray(appliedFilters.sortBy)
      ? appliedFilters.sortBy[0]
      : appliedFilters.sortBy;

    if (sortVal === "az") {
      filtered = [...filtered].sort((a, b) => a.tenantName.localeCompare(b.tenantName));
    } else if (sortVal === "institute_az") {
      filtered = [...filtered].sort((a, b) => a.instituteName.localeCompare(b.instituteName));
    } else if (sortVal === "recent") {
      filtered = [...filtered].sort(
        (a, b) => new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime(),
      );
    }

    return filtered;
  }, [appliedFilters, items]);

  return {
    appliedFilters,
    applyFilters,
    assigningId,
    assignUsers,
    cancelFilterDraft,
    clearAllFilters,
    closeFilterDrawer,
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
  };
};
