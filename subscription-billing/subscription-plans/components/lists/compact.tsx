import { ChevronRight } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, MenuTriggerButton, Text } from "../../../../../../components/common/index";
import {
  type ListingAction,
  ListingCardStatusChip,
} from "../../../../../../components/listing/index";
import { listingRowMenuTriggerSx } from "../../../../../../components/listing/styles/index";
import listingStyles from "../../../../../../shared/styles/listing.module.css";
import userListStyles from "../../../../users/styles/UserList.module.css";
import {
  formatSubscriptionCurrency,
  getSubscriptionStatusLabel,
  getSubscriptionStatusTone,
} from "../../../shared/utils/subscriptionBilling.transforms";
import type { SubscriptionPlan } from "../../types/subscriptionPlans.types";

interface BillingCompactProps<TItem> {
  actions: ListingAction<TItem>[];
  item: TItem;
  menuLabel: string;
  meta: string;
  status: string;
  subtitle: string;
  title: string;
}

const isVisible = <TItem,>(action: ListingAction<TItem>, item: TItem) => {
  if (typeof action.hidden === "function") {
    return !action.hidden(item);
  }
  return !action.hidden;
};

const isDisabled = <TItem,>(action: ListingAction<TItem>, item: TItem) => {
  if (typeof action.disabled === "function") {
    return action.disabled(item);
  }
  return Boolean(action.disabled);
};

const getPrimaryAndSecondaryActions = <TItem,>(actions: ListingAction<TItem>[], item: TItem) => {
  const visibleActions = actions.filter((action) => isVisible(action, item));
  const primaryAction =
    visibleActions.find((action) => action.priority === "primary") ?? visibleActions[0] ?? null;
  const secondaryActions = visibleActions.filter((action) => action.id !== primaryAction?.id);

  return { primaryAction, secondaryActions };
};

const BillingCompactHeader = <TItem,>({
  actions,
  item,
  menuLabel,
  status,
  title,
}: BillingCompactProps<TItem>) => {
  const { t } = useTranslation();
  const { secondaryActions } = getPrimaryAndSecondaryActions(actions, item);

  return (
    <div className={userListStyles.compactCardHeaderRow}>
      <div className={userListStyles.compactCardHeader}>
        <div className={userListStyles.compactCardIdentity}>
          <Text variant="h6" isBold className={userListStyles.compactCardTitle}>
            {title}
          </Text>
        </div>
        <div className={userListStyles.compactCardHeaderActions}>
          <ListingCardStatusChip
            label={getSubscriptionStatusLabel(status, t)}
            tone={getSubscriptionStatusTone(status)}
          />
          <MenuTriggerButton
            ariaLabel={menuLabel}
            items={secondaryActions.map((action) => ({
              id: action.id,
              label: action.label,
              icon: action.icon,
              disabled: isDisabled(action, item),
              onClick: () => action.onClick(item),
            }))}
            className={listingStyles.menuTrigger}
            inactiveSx={listingRowMenuTriggerSx}
            activeSx={listingRowMenuTriggerSx}
          />
        </div>
      </div>
    </div>
  );
};

const BillingCompactBody = <TItem,>({ meta, subtitle }: BillingCompactProps<TItem>) => (
  <div className={userListStyles.compactCardBodyRow}>
    <div className={userListStyles.compactCardMetaRow}>
      <Text as="span" tone="secondary" className={userListStyles.compactCardEmail}>
        {subtitle || "-"}
      </Text>
      <span className={userListStyles.compactCardDepartmentPill}>{meta}</span>
    </div>
  </div>
);

const BillingCompactFooter = <TItem,>({ actions, item, meta }: BillingCompactProps<TItem>) => {
  const { primaryAction } = getPrimaryAndSecondaryActions(actions, item);

  return (
    <div className={userListStyles.compactCardFooterRow}>
      <div className={userListStyles.compactCardFooter}>
        <Text as="span" tone="secondary" className={userListStyles.compactCardMetricCount}>
          {meta}
        </Text>

        {primaryAction ? (
          <Button
            variant="ghost"
            onClick={() => primaryAction.onClick(item)}
            disabled={isDisabled(primaryAction, item)}
            className={userListStyles.compactCardPrimaryAction}
            endIcon={<ChevronRight size={16} />}
          >
            {primaryAction.label}
          </Button>
        ) : null}
      </div>
    </div>
  );
};

export const SubscriptionPlanCompactHeader = ({
  actions,
  item,
  menuLabel,
}: {
  actions: ListingAction<SubscriptionPlan>[];
  item: SubscriptionPlan;
  menuLabel: string;
}) => (
  <BillingCompactHeader
    actions={actions}
    item={item}
    menuLabel={menuLabel}
    title={item.name}
    subtitle={item.planCode ?? ""}
    meta={formatSubscriptionCurrency(item.monthlyPriceCents, item.currency)}
    status={item.status}
  />
);

export const SubscriptionPlanCompactBody = ({
  actions,
  item,
  menuLabel,
}: {
  actions: ListingAction<SubscriptionPlan>[];
  item: SubscriptionPlan;
  menuLabel: string;
}) => (
  <BillingCompactBody
    actions={actions}
    item={item}
    menuLabel={menuLabel}
    title={item.name}
    subtitle={item.planCode ?? ""}
    meta={formatSubscriptionCurrency(item.monthlyPriceCents, item.currency)}
    status={item.status}
  />
);

export const SubscriptionPlanCompactFooter = ({
  actions,
  item,
  menuLabel,
}: {
  actions: ListingAction<SubscriptionPlan>[];
  item: SubscriptionPlan;
  menuLabel: string;
}) => (
  <BillingCompactFooter
    actions={actions}
    item={item}
    menuLabel={menuLabel}
    title={item.name}
    subtitle={item.planCode ?? ""}
    meta={item.defaultStorageLabel}
    status={item.status}
  />
);
