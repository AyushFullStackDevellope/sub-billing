import { Database, IndianRupee, UsersRound } from "lucide-react";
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
  formatSubscriptionCurrency,
  getInitials,
  getSubscriptionStatusLabel,
  getSubscriptionStatusTone,
} from "../../../shared/utils/subscriptionBilling.transforms";
import type { SubscriptionPlan } from "../../types/subscriptionPlans.types";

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

export const SubscriptionPlanCardHeader = ({ item }: { item: SubscriptionPlan }) => {
  const { t } = useTranslation();

  return (
    <ListingCardIdentity
      avatar={<ListingCardAvatar tone={getAvatarTone(item.name)} value={getInitials(item.name)} />}
      title={item.name}
      subtitle={item.planCode}
      status={
        <ListingCardStatusChip
          label={getSubscriptionStatusLabel(item.status, t)}
          tone={getSubscriptionStatusTone(item.status)}
        />
      }
    />
  );
};

export const SubscriptionPlanCardBody = ({ item }: { item: SubscriptionPlan }) => {
  const { t } = useTranslation();

  return (
    <>
      <ListingCardDetailRow
        icon={<IndianRupee size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.plans.card.basePrice")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {formatSubscriptionCurrency(item.monthlyPriceCents, item.currency)}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<Database size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.plans.card.defaultStorage")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.defaultStorageLabel}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<UsersRound size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.plans.card.userLimit")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.defaultPeopleLimit}
            </Text>
          </div>
        }
      />
    </>
  );
};

export const SubscriptionPlanCardFooter = ({
  actions,
  item,
  menuLabel,
}: FooterProps<SubscriptionPlan>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);
