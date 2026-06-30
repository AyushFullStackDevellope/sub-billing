import { Plus } from "lucide-react";
import React from "react";

import { Text } from "../../../../../components/common";
import Listing, { type ListingViewMode } from "../../../../../components/listing";
import { useSubscriptionPlansListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlan } from "../../types/subscriptionBilling.types";
import { subscriptionBillingLabels } from "../../utils";
import {
  SubscriptionPlanCardBody,
  SubscriptionPlanCardFooter,
  SubscriptionPlanCardHeader,
} from "./card";
import { SubscriptionPlanCompactContent } from "./compact";

interface SubscriptionPlansListProps {
  canCreate?: boolean;
  canDelete?: boolean;
  canEdit?: boolean;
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
  isLoading,
  items,
  viewMode,
  onCreate,
  onDelete,
  onEdit,
  onView,
}) => {
  const { actions, columns } = useSubscriptionPlansListing({
    canDelete,
    canEdit,
    onDelete,
    onEdit,
    onView,
  });

  if (isLoading) {
    return (
      <section className={styles.panel}>
        <div className={styles.loadingState}>
          <Text isBold>Loading subscription plans...</Text>
        </div>
      </section>
    );
  }

  return (
    <Listing
      items={items}
      getItemId={(item) => item.id}
      viewMode={viewMode}
      table={{
        columns,
        actions,
        actionsHeaderLabel: subscriptionBillingLabels.actionsHeader,
        actionsMenuLabel: "More plan actions",
      }}
      card={{
        renderHeader: (item) => <SubscriptionPlanCardHeader item={item} />,
        renderBody: (item) => <SubscriptionPlanCardBody item={item} />,
        renderFooter: (item) => (
          <SubscriptionPlanCardFooter
            actions={actions}
            item={item}
            menuLabel="More plan actions"
          />
        ),
      }}
      compact={{
        renderContent: (item) => (
          <SubscriptionPlanCompactContent
            actions={actions}
            item={item}
            menuLabel="More plan actions"
          />
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: "No subscription plans found",
        subtitle: "Create a subscription plan to configure pricing, limits, and feature access.",
        ...(canCreate
          ? {
              buttonIcon: <Plus size={16} />,
              buttonLabel: "Create Subscription Plan",
              onButtonClick: onCreate,
            }
          : {}),
      }}
    />
  );
};

export default SubscriptionPlansList;
