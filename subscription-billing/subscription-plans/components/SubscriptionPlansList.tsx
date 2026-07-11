/**
 * Subscription Plans List
 *
 * Presents subscription plan data using the shared Listing component.
 * Column and action definitions come from the listing hook.
 */
import { Plus } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import Listing, {
  type ListingFilterConfig,
  type ListingViewMode,
} from "../../../../../components/listing/index";
import userListStyles from "../../../users/styles/UserList.module.css";
import { useSubscriptionPlanListConfig } from "../hooks/useSubscriptionPlanListConfig";
import type { SubscriptionPlan } from "../types/subscriptionPlans.types";
import {
  SubscriptionPlanCardBody,
  SubscriptionPlanCardFooter,
  SubscriptionPlanCardHeader,
} from "./lists/card";
import {
  SubscriptionPlanCompactBody,
  SubscriptionPlanCompactFooter,
  SubscriptionPlanCompactHeader,
} from "./lists/compact";

interface SubscriptionPlansListProps {
  canCreate?: boolean;
  canDelete?: boolean;
  canEdit?: boolean;
  filter?: ListingFilterConfig;
  isLoading: boolean;
  items: SubscriptionPlan[];
  viewMode: ListingViewMode;
  onCreate: () => void;
  onDelete: (item: SubscriptionPlan) => void;
  onEdit: (item: SubscriptionPlan) => void;
  onView: (item: SubscriptionPlan) => void;
}

const SubscriptionPlansList: React.FC<SubscriptionPlansListProps> = ({
  canCreate = true,
  canDelete = true,
  canEdit = true,
  filter,
  isLoading,
  items,
  viewMode,
  onCreate,
  onDelete,
  onEdit,
  onView,
}) => {
  const { t } = useTranslation();
  const { actions, columns } = useSubscriptionPlanListConfig({
    canDelete,
    canEdit,
    onDelete,
    onEdit,
    onView,
  });
  const menuLabel = t("app.subscriptionBilling.plans.moreActions");

  return (
    <Listing
      isLoading={isLoading}
      items={items}
      getItemId={(item) => item.id}
      viewMode={viewMode}
      filter={filter}
      table={{
        columns,
        actions,
        actionsHeaderLabel: t("app.subscriptionBilling.list.actionsHeader"),
        actionsMenuLabel: menuLabel,
      }}
      card={{
        renderHeader: (item) => <SubscriptionPlanCardHeader item={item} />,
        renderBody: (item) => <SubscriptionPlanCardBody item={item} />,
        renderFooter: (item) => (
          <SubscriptionPlanCardFooter actions={actions} item={item} menuLabel={menuLabel} />
        ),
      }}
      compact={{
        gridClassName: userListStyles.compactListingGrid,
        itemClassName: userListStyles.compactListingItem,
        renderHeader: (item) => (
          <SubscriptionPlanCompactHeader actions={actions} item={item} menuLabel={menuLabel} />
        ),
        renderBody: (item) => (
          <SubscriptionPlanCompactBody actions={actions} item={item} menuLabel={menuLabel} />
        ),
        renderFooter: (item) => (
          <SubscriptionPlanCompactFooter actions={actions} item={item} menuLabel={menuLabel} />
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: t("app.subscriptionBilling.plans.emptyTitle"),
        subtitle: t("app.subscriptionBilling.plans.emptyDescription"),
        ...(canCreate
          ? {
              buttonIcon: <Plus size={16} />,
              buttonLabel: t("app.subscriptionBilling.plans.createButton"),
              onButtonClick: onCreate,
            }
          : {}),
      }}
    />
  );
};

export default SubscriptionPlansList;
