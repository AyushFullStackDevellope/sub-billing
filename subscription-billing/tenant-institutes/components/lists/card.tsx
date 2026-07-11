import { Building2, ClipboardList, UsersRound } from "lucide-react";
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
import { AssignedUsersCell } from "../../components/assigned-users/index";
import type { TenantInstituteSubscription } from "../../types/tenantInstitutes.types";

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

export const TenantInstituteCardHeader = ({ item }: { item: TenantInstituteSubscription }) => {
  const { t } = useTranslation();

  return (
    <ListingCardIdentity
      avatar={
        <ListingCardAvatar
          tone={getAvatarTone(item.instituteName || item.tenantName)}
          value={getInitials(item.instituteName || item.tenantName)}
        />
      }
      title={item.instituteName}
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

export const TenantInstituteCardBody = ({ item }: { item: TenantInstituteSubscription }) => {
  const { t } = useTranslation();

  return (
    <>
      <ListingCardDetailRow
        icon={<Building2 size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.tenants.card.type")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {`${item.instituteType} / ${item.instituteSubtype}`}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<ClipboardList size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.tenants.card.signupProgress")}
            </Text>
            <Text as="span" className={listingStyles.cardStatValue} isBold>
              {item.signupProgress}
            </Text>
          </div>
        }
      />
      <ListingCardDetailRow
        icon={<UsersRound size={18} />}
        value={
          <div className={listingStyles.cardStatItem}>
            <Text as="span" className={listingStyles.cardStatLabel}>
              {t("app.subscriptionBilling.assignedUsers.assignedUsers")}
            </Text>
            <AssignedUsersCell users={item.assignedUsers} />
          </div>
        }
      />
    </>
  );
};

export const TenantInstituteCardFooter = ({
  actions,
  item,
  menuLabel,
}: FooterProps<TenantInstituteSubscription>) => (
  <BillingCardFooter actions={actions} item={item} menuLabel={menuLabel} />
);
