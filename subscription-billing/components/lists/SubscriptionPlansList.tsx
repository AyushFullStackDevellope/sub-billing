import React from "react";

import { Text } from "../../../../../components/common";
import Listing from "../../../../../components/listing";
import { useSubscriptionPlansListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlan } from "../../types/subscriptionBilling.types";

interface SubscriptionPlansListProps {
  isLoading: boolean;
  items: SubscriptionPlan[];
  onEdit: (item: SubscriptionPlan) => void;
  onView: (item: SubscriptionPlan) => void;
}

const SubscriptionPlansList: React.FC<SubscriptionPlansListProps> = ({
  isLoading,
  items,
  onEdit,
  onView,
}) => {
  const { actions, columns } = useSubscriptionPlansListing({ onEdit, onView });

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
        actionsHeaderLabel: "ACTIONS",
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
        title: "No subscription plans yet",
        subtitle: "Plan creation is scaffolded and ready for EPIC-6 business rules.",
      }}
    />
  );
};

export default SubscriptionPlansList;
