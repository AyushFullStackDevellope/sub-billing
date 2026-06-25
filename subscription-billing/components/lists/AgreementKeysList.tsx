import React from "react";

import { Text } from "../../../../../components/common";
import Listing from "../../../../../components/listing";
import { useAgreementKeysListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { AgreementKey } from "../../types/subscriptionBilling.types";

interface AgreementKeysListProps {
  isLoading: boolean;
  items: AgreementKey[];
  onEdit: (item: AgreementKey) => void;
  onView: (item: AgreementKey) => void;
}

const AgreementKeysList: React.FC<AgreementKeysListProps> = ({
  isLoading,
  items,
  onEdit,
  onView,
}) => {
  const { actions, columns } = useAgreementKeysListing({ onEdit, onView });

  if (isLoading) {
    return (
      <section className={styles.panel}>
        <div className={styles.loadingState}>
          <Text isBold>Loading agreement keys...</Text>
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
        actionsMenuLabel: "More agreement key actions",
      }}
      card={{
        renderHeader: (item) => <Text isBold>{item.keyName}</Text>,
        renderBody: (item) => <Text>{item.tenantName}</Text>,
      }}
      compact={{
        renderContent: (item) => (
          <div className={styles.compactListingPreview}>
            <Text isBold>{item.keyName}</Text>
            <Text>{item.status}</Text>
          </div>
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: "No agreement keys yet",
        subtitle: "Agreement key workflows are scaffolded for the upcoming EPIC-6 implementation.",
      }}
    />
  );
};

export default AgreementKeysList;
