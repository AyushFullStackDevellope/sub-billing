import type { ChipProps } from "@mui/material/Chip";
import React from "react";

import type { ListingAction, ListingTableColumn } from "../../../../components/listing";
import styles from "../styles/SubscriptionBilling.module.css";
import type {
  AgreementKey,
  CouponCode,
  SubscriptionPlan,
} from "../types/subscriptionBilling.types";
import {
  formatSubscriptionCurrency,
  formatSubscriptionDate,
  formatSubscriptionStatus,
} from "../utils/subscriptionBilling.transforms";

type BillingListItem = AgreementKey | CouponCode | SubscriptionPlan;

interface UseSubscriptionBillingListingParams<TItem extends BillingListItem> {
  canDelete?: boolean;
  canEdit?: boolean;
  canRevoke?: boolean;
  onDelete?: (item: TItem) => void;
  onEdit?: (item: TItem) => void;
  onRevoke?: (item: TItem) => void;
  onView?: (item: TItem) => void;
}

const statusToneByValue: Record<string, "active" | "danger" | "neutral"> = {
  active: "active",
  subscribed: "active",
  archived: "neutral",
  disabled: "danger",
  draft: "neutral",
  expired: "danger",
  inactive: "neutral",
  not_subscribed: "danger",
  pending: "neutral",
  revoked: "danger",
  scheduled: "neutral",
  trial: "neutral",
};

const statusChipProps = (value: string): Partial<ChipProps> => {
  const tone = statusToneByValue[value.toLowerCase()] ?? "neutral";

  const toneClassName =
    tone === "active"
      ? styles.statusBadgeActive
      : tone === "danger"
        ? styles.statusBadgeDanger
        : styles.statusBadgeNeutral;

  const toneColors =
    tone === "active"
      ? {
          backgroundColor: "var(--status-success-bg)",
          color: "var(--status-success-text)",
        }
      : tone === "danger"
        ? {
            backgroundColor: "var(--status-danger-bg)",
            color: "var(--status-danger-text)",
          }
        : {
            backgroundColor: "var(--status-neutral-bg)",
            color: "var(--status-neutral-text)",
          };

  return {
    className: `${styles.statusBadge} ${toneClassName}`,
    sx: toneColors,
  };
};

const formatLimit = (value: number | null) => (value === null ? "-" : String(value).padStart(2, "0"));

export const useSubscriptionPlansListing = ({
  canDelete = true,
  canEdit = true,
  onDelete,
  onEdit,
  onView,
}: UseSubscriptionBillingListingParams<SubscriptionPlan>) => {
  const columns = React.useMemo<ListingTableColumn<SubscriptionPlan>[]>(
    () => [
      {
        key: "name",
        header: "PLAN NAME",
        type: "string",
        getValue: (item) => item.name,
        width: "minmax(150px, 1fr)",
      },
      {
        key: "monthlyPrice",
        header: "BASE PRICE (M)",
        type: "string",
        getValue: (item) =>
          formatSubscriptionCurrency(item.monthlyPriceCents, item.currency),
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "yearlyPrice",
        header: "BASE PRICE (Y)",
        type: "string",
        getValue: (item) => formatSubscriptionCurrency(item.yearlyPriceCents, item.currency),
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "type",
        header: "TYPE",
        type: "string",
        getValue: (item) => item.type,
        width: "minmax(110px, 0.75fr)",
      },
      {
        key: "subtype",
        header: "SUBTYPE",
        type: "string",
        getValue: (item) => item.subtype,
        width: "minmax(170px, 1.05fr)",
      },
      {
        key: "defaultStorage",
        header: "DEFAULT STORAGE",
        type: "string",
        getValue: (item) => item.defaultStorageLabel,
        width: "minmax(160px, 0.95fr)",
      },
      {
        key: "defaultPeople",
        header: "DEFAULT PEOPLE",
        type: "number",
        getValue: (item) => item.defaultPeopleLimit,
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "status",
        header: "STATUS",
        type: "chip",
        getValue: (item) => formatSubscriptionStatus(item.status),
        chipProps: (item) => statusChipProps(item.status),
        width: "minmax(110px, 0.72fr)",
      },
    ],
    [],
  );

  const actions = React.useMemo<ListingAction<SubscriptionPlan>[]>(
    () => [
      {
        id: "view",
        label: "View",
        priority: "primary",
        onClick: onView ?? (() => undefined),
      },
      {
        id: "edit",
        label: "Edit",
        hidden: () => !canEdit,
        onClick: onEdit ?? (() => undefined),
      },
      {
        id: "delete",
        label: "Delete",
        hidden: () => !canDelete,
        onClick: onDelete ?? (() => undefined),
      },
    ],
    [canDelete, canEdit, onDelete, onEdit, onView],
  );

  return { actions, columns };
};

export const useCouponCodesListing = ({
  canDelete = true,
  canEdit = true,
  onDelete,
  onEdit,
  onView,
}: UseSubscriptionBillingListingParams<CouponCode>) => {
  const columns = React.useMemo<ListingTableColumn<CouponCode>[]>(
    () => [
      {
        key: "code",
        header: "COUPON CODE",
        type: "string",
        getValue: (item) => item.code,
        width: "minmax(170px, 1fr)",
      },
      {
        key: "country",
        header: "COUNTRY",
        type: "string",
        getValue: (item) => item.country,
        width: "minmax(150px, 0.85fr)",
      },
      {
        key: "type",
        header: "TYPE",
        type: "string",
        getValue: (item) => item.type,
        width: "minmax(115px, 0.7fr)",
      },
      {
        key: "subtype",
        header: "SUBTYPE",
        type: "string",
        getValue: (item) => item.subtype,
        width: "minmax(180px, 1fr)",
      },
      {
        key: "plan",
        header: "PLAN",
        type: "string",
        getValue: (item) => item.planName,
        width: "minmax(130px, 0.8fr)",
      },
      {
        key: "discount",
        header: "DISCOUNT",
        type: "string",
        getValue: (item) => item.discountLabel,
        width: "minmax(120px, 0.7fr)",
      },
      {
        key: "maxLimit",
        header: "MAX LIMIT",
        type: "string",
        getValue: (item) => formatLimit(item.maxLimit),
        width: "minmax(115px, 0.7fr)",
      },
      {
        key: "validFrom",
        header: "VALID FROM",
        type: "string",
        getValue: (item) => formatSubscriptionDate(item.validFrom),
        width: "minmax(150px, 0.95fr)",
      },
      {
        key: "validUntil",
        header: "EXPIRY DATE",
        type: "string",
        getValue: (item) => formatSubscriptionDate(item.validUntil),
        width: "minmax(150px, 0.95fr)",
      },
      {
        key: "status",
        header: "STATUS",
        type: "chip",
        getValue: (item) => formatSubscriptionStatus(item.status),
        chipProps: (item) => statusChipProps(item.status),
        width: "minmax(110px, 0.72fr)",
      },
    ],
    [],
  );

  const actions = React.useMemo<ListingAction<CouponCode>[]>(
    () => [
      {
        id: "view",
        label: "View",
        priority: "primary",
        onClick: onView ?? (() => undefined),
      },
      {
        id: "edit",
        label: "Edit",
        hidden: () => !canEdit,
        onClick: onEdit ?? (() => undefined),
      },
      {
        id: "delete",
        label: "Delete",
        hidden: () => !canDelete,
        onClick: onDelete ?? (() => undefined),
      },
    ],
    [canDelete, canEdit, onDelete, onEdit, onView],
  );

  return { actions, columns };
};

export const useAgreementKeysListing = ({
  canDelete = true,
  canEdit = true,
  canRevoke = true,
  onDelete,
  onEdit,
  onRevoke,
  onView,
}: UseSubscriptionBillingListingParams<AgreementKey>) => {
  const columns = React.useMemo<ListingTableColumn<AgreementKey>[]>(
    () => [
      {
        key: "keyName",
        header: "AGREEMENT KEY",
        type: "string",
        getValue: (item) => item.keyName,
        width: "minmax(180px, 1.15fr)",
      },
      {
        key: "userLimit",
        header: "USER LIMIT",
        type: "number",
        getValue: (item) => item.userLimit,
        width: "minmax(130px, 0.75fr)",
      },
      {
        key: "branches",
        header: "BRANCHES",
        type: "number",
        getValue: (item) => item.branchCount,
        width: "minmax(120px, 0.7fr)",
      },
      {
        key: "storageLimit",
        header: "STORAGE LIMIT",
        type: "string",
        getValue: (item) => item.storageLimitLabel,
        width: "minmax(150px, 0.85fr)",
      },
      {
        key: "aiCredits",
        header: "AI CREDITS",
        type: "number",
        getValue: (item) => item.aiCredits,
        width: "minmax(130px, 0.76fr)",
      },
      {
        key: "validFrom",
        header: "VALID FROM",
        type: "string",
        getValue: (item) => formatSubscriptionDate(item.issuedAt),
        width: "minmax(150px, 0.95fr)",
      },
      {
        key: "expiresAt",
        header: "EXPIRY DATE",
        type: "string",
        getValue: (item) => formatSubscriptionDate(item.expiresAt),
        width: "minmax(150px, 0.95fr)",
      },
      {
        key: "status",
        header: "STATUS",
        type: "chip",
        getValue: (item) => formatSubscriptionStatus(item.status),
        chipProps: (item) => statusChipProps(item.status),
        width: "minmax(110px, 0.72fr)",
      },
    ],
    [],
  );

  const actions = React.useMemo<ListingAction<AgreementKey>[]>(
    () => [
      {
        id: "view",
        label: "View",
        priority: "primary",
        onClick: onView ?? (() => undefined),
      },
      {
        id: "edit",
        label: "Edit",
        hidden: () => !canEdit,
        onClick: onEdit ?? (() => undefined),
      },
      {
        id: "delete",
        label: "Delete",
        hidden: () => !canDelete,
        onClick: onDelete ?? (() => undefined),
      },
      {
        id: "revoke",
        label: "Revoke",
        hidden: (item) => !canRevoke || item.status === "revoked",
        onClick: onRevoke ?? (() => undefined),
      },
    ],
    [canDelete, canEdit, canRevoke, onDelete, onEdit, onRevoke, onView],
  );

  return { actions, columns };
};
