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
import type { CouponCode } from "../types/couponCodes.types";

export interface UseCouponCodeListConfigParams {
  canDelete?: boolean;
  canEdit?: boolean;
  onDelete?: (item: CouponCode) => void;
  onEdit?: (item: CouponCode) => void;
  onView?: (item: CouponCode) => void;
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

const formatLimit = (value: number | null) =>
  value === null ? "-" : String(value).padStart(2, "0");

export const useCouponCodeListConfig = ({
  canDelete = true,
  canEdit = true,
  onDelete,
  onEdit,
  onView,
}: UseCouponCodeListConfigParams) => {
  const { t } = useTranslation();

  const columns = React.useMemo<ListingTableColumn<CouponCode>[]>(
    () => [
      {
        key: "code",
        header: t("app.subscriptionBilling.coupons.columns.code"),
        type: "string",
        getValue: (item) => item.code,
        textTone: "primary",
        width: "minmax(170px, 1fr)",
      },
      {
        key: "country",
        header: t("app.subscriptionBilling.coupons.columns.country"),
        type: "string",
        getValue: (item) => item.country,
        textTone: "secondary",
        width: "minmax(150px, 0.85fr)",
      },
      {
        key: "plan",
        header: t("app.subscriptionBilling.coupons.columns.plan"),
        type: "string",
        getValue: (item) => item.planName,
        textTone: "secondary",
        width: "minmax(130px, 0.8fr)",
      },
      {
        key: "discount",
        header: t("app.subscriptionBilling.coupons.columns.discount"),
        type: "string",
        getValue: (item) => item.discountLabel,
        textTone: "secondary",
        width: "minmax(120px, 0.7fr)",
      },
      {
        key: "maxLimit",
        header: t("app.subscriptionBilling.coupons.columns.maxLimit"),
        type: "string",
        getValue: (item) => formatLimit(item.maxLimit),
        width: "minmax(115px, 0.7fr)",
      },
      {
        key: "validUntil",
        header: t("app.subscriptionBilling.coupons.columns.expiryDate"),
        type: "string",
        getValue: (item) => formatSubscriptionDate(item.validUntil),
        width: "minmax(150px, 0.95fr)",
      },
      {
        key: "status",
        header: t("app.subscriptionBilling.coupons.columns.status"),
        type: "chip",
        getValue: (item) => getSubscriptionStatusLabel(item.status, t),
        chipProps: (item) => getStatusChipProps(item.status),
        width: "minmax(110px, 0.72fr)",
      },
    ],
    [t],
  );

  const actions = React.useMemo<ListingAction<CouponCode>[]>(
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
    ],
    [canDelete, canEdit, onDelete, onEdit, onView, t],
  );

  return { actions, columns };
};
