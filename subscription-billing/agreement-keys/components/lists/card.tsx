import { Database, UsersRound, Zap } from "lucide-react";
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
  getInitials,
  getSubscriptionStatusLabel,
  getSubscriptionStatusTone,
} from "../../../shared/utils/subscriptionBilling.transforms";
import type { AgreementKey } from "../../types/agreementKeys.types";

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

export const AgreementKeyCardHeader = ({ item }: { item: AgreementKey }) => {
  const { t } = useTranslation();

  return (
    <ListingCardIdentity
      avatar={
        <ListingCardAvatar tone={getAvatarTone(item.keyName)} value={getInitials(item.keyName)} />
      }
      title={item.keyName}
      subtitle={item.tenantName}
      status={
        <ListingCardStatusChip
          label={getSubscriptionStatusLabel(item.status, t)}
          tone={getSubscriptionStatusTone(item.status)}
        />
      }
    />
  );
};

export const AgreementKeyCardBody = ({ item }: { item: AgreementKey }) => {
  const { t } = useTranslation();

  return (
    <>
      <ListingCardDetailRow
        icon={<UsersRound size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.agreementKeys.card.userLimit")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.userLimit}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<Database size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.agreementKeys.card.storageLimit")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.storageLimitLabel}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<Zap size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.agreementKeys.card.aiCredits")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.aiCredits}
            </Text>
          </div>
        }
      />
    </>
  );
};

export const AgreementKeyCardFooter = ({ actions, item, menuLabel }: FooterProps<AgreementKey>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);
