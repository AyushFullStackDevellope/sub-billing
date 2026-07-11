import type { ChipProps } from "@mui/material/Chip";
import React from "react";
import { useTranslation } from "react-i18next";

import type { ListingAction, ListingTableColumn } from "../../../../../components/listing/index";
import sharedStyles from "../../shared/styles/SubscriptionBilling.module.css";
import {
  getSubscriptionStatusBadgeTone,
  getSubscriptionStatusLabel,
} from "../../shared/utils/subscriptionBilling.transforms";
import { AssignedUsersCell } from "../components/assigned-users/index";
import type { TenantInstituteSubscription } from "../types/tenantInstitutes.types";

export interface UseTenantInstituteListConfigParams {
  canAssignUser?: boolean;
  onView?: (item: TenantInstituteSubscription) => void;
  onAssignUsersClick?: (item: TenantInstituteSubscription) => void;
}

const getStatusChipProps = (item: TenantInstituteSubscription): Partial<ChipProps> => {
  const tone = getSubscriptionStatusBadgeTone(item.status);
  const toneClassName =
    tone === "success"
      ? sharedStyles.statusBadgeActive
      : tone === "danger"
        ? sharedStyles.statusBadgeDanger
        : tone === "warning"
          ? sharedStyles.statusBadgeWarning
          : sharedStyles.statusBadgeNeutral;

  return {
    className: `${sharedStyles.statusBadge} ${toneClassName}`,
  };
};

const assignedUsersLabel = (item: TenantInstituteSubscription, emptyLabel: string) => {
  if (item.assignedUsers.length === 0) {
    return emptyLabel;
  }

  return item.assignedUsers.map((user) => user.name || user.email || user.phone).join(", ");
};

export const useTenantInstituteListConfig = ({
  canAssignUser = true,
  onView,
  onAssignUsersClick,
}: UseTenantInstituteListConfigParams) => {
  const { t } = useTranslation();

  const columns = React.useMemo<ListingTableColumn<TenantInstituteSubscription>[]>(
    () => [
      {
        key: "tenantName",
        header: t("app.subscriptionBilling.tenants.columns.tenantName"),
        type: "string",
        getValue: (item) => item.tenantName,
        textTone: "primary",
        width: "minmax(170px, 1fr)",
      },
      {
        key: "instituteName",
        header: t("app.subscriptionBilling.tenants.columns.instituteName"),
        type: "string",
        getValue: (item) => item.instituteName,
        textTone: "primary",
        width: "minmax(180px, 1.2fr)",
      },
      {
        key: "instituteType",
        header: t("app.subscriptionBilling.tenants.columns.type"),
        type: "string",
        getValue: (item) => item.instituteType,
        width: "minmax(120px, 0.75fr)",
      },
      {
        key: "instituteSubtype",
        header: t("app.subscriptionBilling.tenants.columns.subtype"),
        type: "string",
        getValue: (item) => item.instituteSubtype,
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "signupProgress",
        header: t("app.subscriptionBilling.tenants.columns.signupProgress"),
        type: "string",
        getValue: (item) => item.signupProgress,
        width: "minmax(190px, 1.1fr)",
      },
      {
        key: "assignedUser",
        header: t("app.subscriptionBilling.assignedUsers.assignedUsers"),
        type: "string",
        getValue: (item) =>
          assignedUsersLabel(item, t("app.subscriptionBilling.assignedUsers.noUsersAssigned")),
        renderCell: (item) => (
          <AssignedUsersCell
            emptyLabel={t("app.subscriptionBilling.assignedUsers.noUsersAssigned")}
            groupLabel={t("app.subscriptionBilling.assignedUsers.assignedUsers")}
            users={item.assignedUsers}
          />
        ),
        textTone: "primary",
        width: "minmax(220px, 1.25fr)",
      },
      {
        key: "status",
        header: t("app.subscriptionBilling.tenants.columns.status"),
        type: "chip",
        getValue: (item) => getSubscriptionStatusLabel(item.status, t),
        chipProps: getStatusChipProps,
        width: "minmax(130px, 0.8fr)",
      },
    ],
    [t],
  );

  const actions = React.useMemo<ListingAction<TenantInstituteSubscription>[]>(
    () => [
      {
        id: "view",
        label: t("app.subscriptionBilling.tenants.actions.view"),
        priority: "primary",
        onClick: onView ?? (() => undefined),
      },
      {
        id: "assign-user",
        label: t("app.subscriptionBilling.assignedUsers.assignUsers"),
        hidden: () => !canAssignUser,
        onClick: onAssignUsersClick ?? (() => undefined),
      },
    ],
    [canAssignUser, onAssignUsersClick, onView, t],
  );

  return { actions, columns };
};
