import React from "react";

import { Text } from "../../../../../components/common";
import type { ListingAction } from "../../../../../components/listing";
import ListingActions from "../../../../../components/listing/Actions";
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

type BillingCardItem = AgreementKey | CouponCode | SubscriptionPlan | TenantInstituteSubscription;

interface FooterProps<TItem extends BillingCardItem> {
  actions: ListingAction<TItem>[];
  item: TItem;
  menuLabel: string;
}

const getInitials = (value: string) =>
  value
    .split(" ")
    .map((part) => part[0] ?? "")
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();

const Detail = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className={styles.cardInfoGroup}>
    <Text className={styles.cardInfoLabel}>{label}</Text>
    <Text className={styles.cardInfoValue}>{value || "-"}</Text>
  </div>
);

const BillingCardFooter = <TItem extends BillingCardItem>({
  actions,
  item,
  menuLabel,
}: FooterProps<TItem>) => (
  <div className={styles.billingCardFooter}>
    <ListingActions<TItem> item={item} actions={actions} menuLabel={menuLabel} />
  </div>
);

export const TenantInstituteCardHeader = ({ item }: { item: TenantInstituteSubscription }) => (
  <div className={styles.billingCardHeader}>
    <div className={styles.billingCardIdentity}>
      <div className={styles.billingAvatar}>{getInitials(item.instituteName || item.tenantName)}</div>
      <div className={styles.billingCardMeta}>
        <Text variant="h6" isBold noWrap className={styles.billingCardTitle} title={item.instituteName}>
          {item.instituteName}
        </Text>
        <Text className={styles.billingCardSubtitle}>{item.tenantName}</Text>
      </div>
    </div>
    <span className={styles.billingCardStatus}>{formatSubscriptionStatus(item.status)}</span>
  </div>
);

export const TenantInstituteCardBody = ({ item }: { item: TenantInstituteSubscription }) => (
  <div className={styles.cardInfoGrid}>
    <Detail label="Type" value={`${item.instituteType} / ${item.instituteSubtype}`} />
    <Detail label="Signup Progress" value={item.signupProgress} />
    <Detail label="Assigned User" value={item.assignedUser.name} />
  </div>
);

export const TenantInstituteCardFooter = ({
  actions,
  item,
  menuLabel,
}: FooterProps<TenantInstituteSubscription>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);

export const SubscriptionPlanCardHeader = ({ item }: { item: SubscriptionPlan }) => (
  <div className={styles.billingCardHeader}>
    <div className={styles.billingCardIdentity}>
      <div className={styles.billingAvatar}>{getInitials(item.name)}</div>
      <div className={styles.billingCardMeta}>
        <Text variant="h6" isBold noWrap className={styles.billingCardTitle} title={item.name}>
          {item.name}
        </Text>
        <Text className={styles.billingCardSubtitle}>{item.subtype}</Text>
      </div>
    </div>
    <span className={styles.billingCardStatus}>{formatSubscriptionStatus(item.status)}</span>
  </div>
);

export const SubscriptionPlanCardBody = ({ item }: { item: SubscriptionPlan }) => (
  <div className={styles.cardInfoGrid}>
    <Detail
      label="Base Price"
      value={formatSubscriptionCurrency(item.monthlyPriceCents, item.currency)}
    />
    <Detail label="Default Storage" value={item.defaultStorageLabel} />
    <Detail label="User Limit" value={item.defaultPeopleLimit} />
  </div>
);

export const SubscriptionPlanCardFooter = ({
  actions,
  item,
  menuLabel,
}: FooterProps<SubscriptionPlan>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);

export const CouponCodeCardHeader = ({ item }: { item: CouponCode }) => (
  <div className={styles.billingCardHeader}>
    <div className={styles.billingCardIdentity}>
      <div className={styles.billingAvatar}>{getInitials(item.code)}</div>
      <div className={styles.billingCardMeta}>
        <Text variant="h6" isBold noWrap className={styles.billingCardTitle} title={item.code}>
          {item.code}
        </Text>
        <Text className={styles.billingCardSubtitle}>{item.planName}</Text>
      </div>
    </div>
    <span className={styles.billingCardStatus}>{formatSubscriptionStatus(item.status)}</span>
  </div>
);

export const CouponCodeCardBody = ({ item }: { item: CouponCode }) => (
  <div className={styles.cardInfoGrid}>
    <Detail label="Discount" value={item.discountLabel} />
    <Detail label="Type" value={`${item.type} / ${item.subtype}`} />
    <Detail label="Expiry Date" value={formatSubscriptionDate(item.validUntil)} />
  </div>
);

export const CouponCodeCardFooter = ({ actions, item, menuLabel }: FooterProps<CouponCode>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);

export const AgreementKeyCardHeader = ({ item }: { item: AgreementKey }) => (
  <div className={styles.billingCardHeader}>
    <div className={styles.billingCardIdentity}>
      <div className={styles.billingAvatar}>{getInitials(item.keyName)}</div>
      <div className={styles.billingCardMeta}>
        <Text variant="h6" isBold noWrap className={styles.billingCardTitle} title={item.keyName}>
          {item.keyName}
        </Text>
        <Text className={styles.billingCardSubtitle}>{item.tenantName}</Text>
      </div>
    </div>
    <span className={styles.billingCardStatus}>{formatSubscriptionStatus(item.status)}</span>
  </div>
);

export const AgreementKeyCardBody = ({ item }: { item: AgreementKey }) => (
  <div className={styles.cardInfoGrid}>
    <Detail label="User Limit" value={item.userLimit} />
    <Detail label="Storage Limit" value={item.storageLimitLabel} />
    <Detail label="AI Credits" value={item.aiCredits} />
  </div>
);

export const AgreementKeyCardFooter = ({
  actions,
  item,
  menuLabel,
}: FooterProps<AgreementKey>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);
