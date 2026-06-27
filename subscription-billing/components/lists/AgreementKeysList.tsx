import { Plus } from "lucide-react";
import React from "react";

import { Text } from "../../../../../components/common";
import Listing from "../../../../../components/listing";
import { useAgreementKeysListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { AgreementKey } from "../../types/subscriptionBilling.types";
import { subscriptionBillingLabels } from "../../utils";

interface AgreementKeysListProps {
  isLoading: boolean;
  items: AgreementKey[];
  onCreate: () => void;
  onDelete: (item: AgreementKey) => void;
  onEdit: (item: AgreementKey) => void;
  onRevoke: (item: AgreementKey) => void;
  onView: (item: AgreementKey) => void;
}

const AgreementKeysList: React.FC<AgreementKeysListProps> = ({
  isLoading,
  items,
  onCreate,
  onDelete,
  onEdit,
  onRevoke,
  onView,
}) => {
  const { actions, columns } = useAgreementKeysListing({ onDelete, onEdit, onRevoke, onView });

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
        actionsHeaderLabel: subscriptionBillingLabels.actionsHeader,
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
        title: "No agreement keys found",
        subtitle: "Create agreement keys for enterprise or agreement-based onboarding.",
        buttonLabel: "Create Agreement Key",
        buttonIcon: <Plus size={16} />,
        onButtonClick: onCreate,
      }}
    />
  );
};

export default AgreementKeysList;
