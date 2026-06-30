import React from "react";

import { Text } from "../../../../../components/common";
import type { ListingAction } from "../../../../../components/listing";
import ListingActions from "../../../../../components/listing/Actions";
import { themeColors } from "../../../../../theme";
import styles from "../../styles/SubscriptionBilling.module.css";
import type {
  AgreementKey,
  CouponCode,
  SubscriptionPlan,
  TenantInstituteSubscription,
} from "../../types/subscriptionBilling.types";
import {
  formatSubscriptionCurrency,
  formatSubscriptionDate,
  formatSubscriptionStatus,
} from "../../utils/subscriptionBilling.transforms";

type BillingCompactItem = AgreementKey | CouponCode | SubscriptionPlan | TenantInstituteSubscription;

interface BillingCompactProps<TItem extends BillingCompactItem> {
  actions: ListingAction<TItem>[];
  item: TItem;
  menuLabel: string;
  meta: string;
  subtitle: string;
  title: string;
}

const getInitials = (value: string) =>
  value
    .split(" ")
    .map((part) => part[0] ?? "")
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();

const BillingCompactContent = <TItem extends BillingCompactItem>({
  actions,
  item,
  menuLabel,
  meta,
  subtitle,
  title,
}: BillingCompactProps<TItem>) => (
  <div className={styles.billingCompactContent}>
    <div className={styles.billingCompactTopRow}>
      <div className={styles.billingCompactIdentity}>
        <div className={styles.billingCompactAvatar}>{getInitials(title)}</div>
        <div className={styles.billingCompactMeta}>
          <Text variant="h6" isBold color={themeColors.inverseText} noWrap title={title}>
            {title}
          </Text>
          <Text color={themeColors.inverseTextMuted} noWrap title={subtitle}>
            {subtitle}
          </Text>
        </div>
      </div>

      <div className={styles.billingCardFooter}>
        <ListingActions<TItem> item={item} actions={actions} menuLabel={menuLabel} />
      </div>
    </div>

    <div className={styles.billingCompactBottomRow}>
      <span className={styles.billingCompactPill}>{meta}</span>
    </div>
  </div>
);

export const TenantInstituteCompactContent = ({
  actions,
  item,
  menuLabel,
}: {
  actions: ListingAction<TenantInstituteSubscription>[];
  item: TenantInstituteSubscription;
  menuLabel: string;
}) => (
  <BillingCompactContent
    actions={actions}
    item={item}
    menuLabel={menuLabel}
    title={item.instituteName}
    subtitle={item.tenantName}
    meta={formatSubscriptionStatus(item.status)}
  />
);

export const SubscriptionPlanCompactContent = ({
  actions,
  item,
  menuLabel,
}: {
  actions: ListingAction<SubscriptionPlan>[];
  item: SubscriptionPlan;
  menuLabel: string;
}) => (
  <BillingCompactContent
    actions={actions}
    item={item}
    menuLabel={menuLabel}
    title={item.name}
    subtitle={item.subtype}
    meta={formatSubscriptionCurrency(item.monthlyPriceCents, item.currency)}
  />
);

export const CouponCodeCompactContent = ({
  actions,
  item,
  menuLabel,
}: {
  actions: ListingAction<CouponCode>[];
  item: CouponCode;
  menuLabel: string;
}) => (
  <BillingCompactContent
    actions={actions}
    item={item}
    menuLabel={menuLabel}
    title={item.code}
    subtitle={item.planName}
    meta={item.discountLabel}
  />
);

export const AgreementKeyCompactContent = ({
  actions,
  item,
  menuLabel,
}: {
  actions: ListingAction<AgreementKey>[];
  item: AgreementKey;
  menuLabel: string;
}) => (
  <BillingCompactContent
    actions={actions}
    item={item}
    menuLabel={menuLabel}
    title={item.keyName}
    subtitle={item.tenantName}
    meta={formatSubscriptionDate(item.expiresAt)}
  />
);
