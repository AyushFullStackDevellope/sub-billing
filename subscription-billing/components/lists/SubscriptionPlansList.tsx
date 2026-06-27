import { Plus } from "lucide-react";
import React from "react";

import { Text } from "../../../../../components/common";
import Listing from "../../../../../components/listing";
import { useSubscriptionPlansListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlan } from "../../types/subscriptionBilling.types";
import { subscriptionBillingLabels } from "../../utils";

interface SubscriptionPlansListProps {
  isLoading: boolean;
  items: SubscriptionPlan[];
  onCreate: () => void;
  onDelete: (item: SubscriptionPlan) => void;
  onEdit: (item: SubscriptionPlan) => void;
  onView: (item: SubscriptionPlan) => void;
}

const SubscriptionPlansList: React.FC<SubscriptionPlansListProps> = ({
  isLoading,
  items,
  onCreate,
  onDelete,
  onEdit,
  onView,
}) => {
  const { actions, columns } = useSubscriptionPlansListing({ onDelete, onEdit, onView });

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
      viewMode="table"
      table={{
        columns,
        actions,
        actionsHeaderLabel: subscriptionBillingLabels.actionsHeader,
        actionsMenuLabel: "More plan actions",
      }}
      card={{
        renderHeader: (item) => <Text isBold>{item.name}</Text>,
        renderBody: (item) => <Text>{item.subtype}</Text>,
      }}
      compact={{
        renderContent: (item) => (
          <div className={styles.compactListingPreview}>
            <Text isBold>{item.name}</Text>
            <Text>{item.status}</Text>
          </div>
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: "No subscription plans found",
        subtitle: "Create a subscription plan to configure pricing, limits, and feature access.",
        buttonLabel: "Create Subscription Plan",
        buttonIcon: <Plus size={16} />,
        onButtonClick: onCreate,
      }}
    />
  );
};

export default SubscriptionPlansList;
