import type { ChipProps } from "@mui/material/Chip";
import React from "react";
import { useTranslation } from "react-i18next";

import type { ListingAction, ListingTableColumn } from "../../../../../components/listing/index";
import sharedStyles from "../../shared/styles/SubscriptionBilling.module.css";
import {
  formatSubscriptionDate,
  getSubscriptionStatusBadgeTone,
  getSubscriptionStatusLabel,
} from "../../shared/utils/subscriptionBilling.transforms";
import type { AgreementKey } from "../types/agreementKeys.types";

export interface UseAgreementKeyListConfigParams {
  canDelete?: boolean;
  canEdit?: boolean;
  canRevoke?: boolean;
  onDelete?: (item: AgreementKey) => void;
  onEdit?: (item: AgreementKey) => void;
  onRevoke?: (item: AgreementKey) => void;
  onView?: (item: AgreementKey) => void;
}

const getStatusChipProps = (value: string): Partial<ChipProps> => {
  const tone = getSubscriptionStatusBadgeTone(value);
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

export const useAgreementKeyListConfig = ({
  canDelete = true,
  canEdit = true,
  canRevoke = true,
  onDelete,
  onEdit,
  onRevoke,
  onView,
}: UseAgreementKeyListConfigParams) => {
  const { t } = useTranslation();

  const columns = React.useMemo<ListingTableColumn<AgreementKey>[]>(
    () => [
      {
        key: "keyName",
        header: t("app.subscriptionBilling.agreementKeys.columns.keyName"),
        type: "string",
        getValue: (item) => item.keyName,
        textTone: "primary",
        width: "minmax(180px, 1.15fr)",
      },
      {
        key: "userLimit",
        header: t("app.subscriptionBilling.agreementKeys.columns.userLimit"),
        type: "number",
        getValue: (item) => item.userLimit,
        width: "minmax(130px, 0.75fr)",
      },
      {
        key: "branches",
        header: t("app.subscriptionBilling.agreementKeys.columns.branches"),
        type: "number",
        getValue: (item) => item.branchCount,
        width: "minmax(120px, 0.7fr)",
      },
      {
        key: "storageLimit",
        header: t("app.subscriptionBilling.agreementKeys.columns.storageLimit"),
        type: "string",
        getValue: (item) => item.storageLimitLabel,
        textTone: "secondary",
        width: "minmax(150px, 0.85fr)",
      },
      {
        key: "aiCredits",
        header: t("app.subscriptionBilling.agreementKeys.columns.aiCredits"),
        type: "number",
        getValue: (item) => item.aiCredits,
        width: "minmax(130px, 0.76fr)",
      },
      {
        key: "validFrom",
        header: t("app.subscriptionBilling.agreementKeys.columns.validFrom"),
        type: "string",
        getValue: (item) => formatSubscriptionDate(item.issuedAt),
        width: "minmax(150px, 0.95fr)",
      },
      {
        key: "expiresAt",
        header: t("app.subscriptionBilling.agreementKeys.columns.expiryDate"),
        type: "string",
        getValue: (item) => formatSubscriptionDate(item.expiresAt),
        width: "minmax(150px, 0.95fr)",
      },
      {
        key: "status",
        header: t("app.subscriptionBilling.agreementKeys.columns.status"),
        type: "chip",
        getValue: (item) => getSubscriptionStatusLabel(item.status, t),
        chipProps: (item) => getStatusChipProps(item.status),
        width: "minmax(110px, 0.72fr)",
      },
    ],
    [t],
  );

  const actions = React.useMemo<ListingAction<AgreementKey>[]>(
    () => [
      {
        id: "view",
        label: t("app.subscriptionBilling.actions.view"),
        priority: "primary",
        onClick: onView ?? (() => undefined),
      },
      {
        id: "edit",
        label: t("app.subscriptionBilling.actions.edit"),
        hidden: () => !canEdit,
        onClick: onEdit ?? (() => undefined),
      },
      {
        id: "delete",
        label: t("app.subscriptionBilling.actions.delete"),
        hidden: () => !canDelete,
        onClick: onDelete ?? (() => undefined),
      },
      {
        id: "revoke",
        label: t("app.subscriptionBilling.actions.revoke"),
        hidden: (item) => !canRevoke || item.status === "revoked",
        onClick: onRevoke ?? (() => undefined),
      },
    ],
    [canDelete, canEdit, canRevoke, onDelete, onEdit, onRevoke, onView, t],
  );

  return { actions, columns };
};
