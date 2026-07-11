import { CalendarClock, Hash, Percent } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Text } from "../../../../../../components/common/index";
import ListingActions from "../../../../../../components/listing/Actions";
import {
  type ListingAction,
  ListingCardAvatar,
  ListingCardDetailRow,
  ListingCardIdentity,
  ListingCardStatusChip,
} from "../../../../../../components/listing/index";
import listingStyles from "../../../../../../shared/styles/listing.module.css";
import {
  formatSubscriptionDate,
  getInitials,
  getSubscriptionStatusLabel,
  getSubscriptionStatusTone,
} from "../../../shared/utils/subscriptionBilling.transforms";
import type { CouponCode } from "../../types/couponCodes.types";

const avatarTones = ["cyan", "violet", "green", "amber", "pink", "slate"] as const;

const getAvatarTone = (value: string) =>
  avatarTones[
    value.split("").reduce((accumulator, char) => accumulator + char.charCodeAt(0), 0) %
      avatarTones.length
  ];

interface FooterProps<TItem> {
  actions: ListingAction<TItem>[];
  item: TItem;
  menuLabel: string;
}

const BillingCardFooter = <TItem,>({ actions, item, menuLabel }: FooterProps<TItem>) => (
  <ListingActions<TItem> item={item} actions={actions} menuLabel={menuLabel} />
);

export const CouponCodeCardHeader = ({ item }: { item: CouponCode }) => {
  const { t } = useTranslation();

  return (
    <ListingCardIdentity
      avatar={<ListingCardAvatar tone={getAvatarTone(item.code)} value={getInitials(item.code)} />}
      title={item.code}
      subtitle={item.planName}
      status={
        <ListingCardStatusChip
          label={getSubscriptionStatusLabel(item.status, t)}
          tone={getSubscriptionStatusTone(item.status)}
        />
      }
    />
  );
};

export const CouponCodeCardBody = ({ item }: { item: CouponCode }) => {
  const { t } = useTranslation();

  return (
    <>
      <ListingCardDetailRow
        icon={<Percent size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.coupons.card.discount")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.discountLabel}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<Hash size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.coupons.card.maxLimit")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.maxLimit ?? "-"}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<CalendarClock size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.coupons.card.expiryDate")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {formatSubscriptionDate(item.validUntil)}
            </Text>
          </div>
        }
      />
    </>
  );
};

export const CouponCodeCardFooter = ({ actions, item, menuLabel }: FooterProps<CouponCode>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);
