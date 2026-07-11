/**
 * Tenants & Institutes List
 *
 * Renders tenant/institute records in table, card, or compact view.
 * Assignment updates are delegated to the tenants/institutes hook.
 */
import React from "react";
import { useTranslation } from "react-i18next";

import Listing, {
  type ListingFilterConfig,
  type ListingViewMode,
} from "../../../../../components/listing/index";
import userListStyles from "../../../users/styles/UserList.module.css";
import { useAssignedUsersActions } from "../hooks/useAssignedUsersActions";
import { useTenantInstituteListConfig } from "../hooks/useTenantInstituteListConfig";
import type { TenantInstituteSubscription } from "../types/tenantInstitutes.types";
import { type AssignedUserSummary, AssignUsersDialog } from "./assigned-users/index";
import {
  TenantInstituteCardBody,
  TenantInstituteCardFooter,
  TenantInstituteCardHeader,
} from "./lists/card";
import {
  TenantInstituteCompactBody,
  TenantInstituteCompactFooter,
  TenantInstituteCompactHeader,
} from "./lists/compact";

interface TenantsInstitutesListProps {
  assigningId?: string | null;
  canAssignUser?: boolean;
  filter?: ListingFilterConfig;
  isLoading: boolean;
  items: TenantInstituteSubscription[];
  viewMode: ListingViewMode;
  onAssignUsers: (
    item: TenantInstituteSubscription,
    userIds: string[],
    selectedUsers: AssignedUserSummary[],
  ) => Promise<void> | void;
  onView?: (item: TenantInstituteSubscription) => void;
}

const TenantsInstitutesList: React.FC<TenantsInstitutesListProps> = ({
  assigningId = null,
  canAssignUser = true,
  filter,
  isLoading,
  items,
  viewMode,
  onAssignUsers,
  onView,
}) => {
  const { t } = useTranslation();

  const {
    selectedItem,
    setSelectedItem,
    setUserSearchText,
    usersQuery,
    userOptions,
    closeAssignDialog,
    handleSaveAssignedUsers,
  } = useAssignedUsersActions({ onAssignUsers });

  const { columns, actions } = useTenantInstituteListConfig({
    canAssignUser,
    onView,
    onAssignUsersClick: setSelectedItem,
  });

  return (
    <>
      <Listing
        isLoading={isLoading}
        items={items}
        getItemId={(item) => item.id}
        viewMode={viewMode}
        filter={filter}
        table={{
          actions,
          actionsHeaderLabel: t("app.subscriptionBilling.tenants.columns.actions"),
          actionsMenuLabel: t("app.subscriptionBilling.tenants.actions.more"),
          columns,
        }}
        card={{
          renderHeader: (item) => <TenantInstituteCardHeader item={item} />,
          renderBody: (item) => <TenantInstituteCardBody item={item} />,
          renderFooter: (item) => (
            <TenantInstituteCardFooter
              actions={actions}
              item={item}
              menuLabel={t("app.subscriptionBilling.tenants.actions.more")}
            />
          ),
        }}
        compact={{
          gridClassName: userListStyles.compactListingGrid,
          itemClassName: userListStyles.compactListingItem,
          renderHeader: (item) => (
            <TenantInstituteCompactHeader
              actions={actions}
              item={item}
              menuLabel={t("app.subscriptionBilling.tenants.actions.more")}
            />
          ),
          renderBody: (item) => (
            <TenantInstituteCompactBody
              actions={actions}
              item={item}
              menuLabel={t("app.subscriptionBilling.tenants.actions.more")}
            />
          ),
          renderFooter: (item) => (
            <TenantInstituteCompactFooter
              actions={actions}
              item={item}
              menuLabel={t("app.subscriptionBilling.tenants.actions.more")}
            />
          ),
        }}
        pagination={{ pageSize: 8, showSummary: true }}
        emptyState={{
          title: t("app.subscriptionBilling.tenants.emptyTitle"),
          subtitle: t("app.subscriptionBilling.tenants.emptyDescription"),
        }}
      />

      <AssignUsersDialog
        hasSearchError={usersQuery.isError}
        initialUsers={selectedItem?.assignedUsers ?? []}
        isSaving={Boolean(selectedItem && assigningId === selectedItem.id)}
        isSearching={usersQuery.isFetching}
        open={Boolean(selectedItem)}
        subtitle={
          selectedItem
            ? t("app.subscriptionBilling.assignedUsers.subtitle", {
                instituteName: selectedItem.instituteName,
              })
            : undefined
        }
        userOptions={userOptions}
        onClose={closeAssignDialog}
        onSave={handleSaveAssignedUsers}
        onSearchTextChange={setUserSearchText}
      />
    </>
  );
};

export default TenantsInstitutesList;
