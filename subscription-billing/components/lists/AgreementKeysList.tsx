import { Plus } from "lucide-react";
import React from "react";

import { Text } from "../../../../../components/common";
import Listing, { type ListingViewMode } from "../../../../../components/listing";
import { useAgreementKeysListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { AgreementKey } from "../../types/subscriptionBilling.types";
import { subscriptionBillingLabels } from "../../utils";
import {
  AgreementKeyCardBody,
  AgreementKeyCardFooter,
  AgreementKeyCardHeader,
} from "./card";
import { AgreementKeyCompactContent } from "./compact";

interface AgreementKeysListProps {
  canCreate?: boolean;
  canDelete?: boolean;
  canEdit?: boolean;
  canRevoke?: boolean;
  isLoading: boolean;
  items: AgreementKey[];
  viewMode: ListingViewMode;
  onCreate: () => void;
  onDelete: (item: AgreementKey) => void;
  onEdit: (item: AgreementKey) => void;
  onRevoke: (item: AgreementKey) => void;
  onView: (item: AgreementKey) => void;
}

const AgreementKeysList: React.FC<AgreementKeysListProps> = ({
  canCreate = true,
  canDelete = true,
  canEdit = true,
  canRevoke = true,
  isLoading,
  items,
  viewMode,
  onCreate,
  onDelete,
  onEdit,
  onRevoke,
  onView,
}) => {
  const { actions, columns } = useAgreementKeysListing({
    canDelete,
    canEdit,
    canRevoke,
    onDelete,
    onEdit,
    onRevoke,
    onView,
  });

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
      viewMode={viewMode}
      table={{
        columns,
        actions,
        actionsHeaderLabel: subscriptionBillingLabels.actionsHeader,
        actionsMenuLabel: "More agreement key actions",
      }}
      card={{
        renderHeader: (item) => <AgreementKeyCardHeader item={item} />,
        renderBody: (item) => <AgreementKeyCardBody item={item} />,
        renderFooter: (item) => (
          <AgreementKeyCardFooter
            actions={actions}
            item={item}
            menuLabel="More agreement key actions"
          />
        ),
      }}
      compact={{
        renderContent: (item) => (
          <AgreementKeyCompactContent
            actions={actions}
            item={item}
            menuLabel="More agreement key actions"
          />
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: "No agreement keys found",
        subtitle: "Create agreement keys for enterprise or agreement-based onboarding.",
        ...(canCreate
          ? {
              buttonIcon: <Plus size={16} />,
              buttonLabel: "Create Agreement Key",
              onButtonClick: onCreate,
            }
          : {}),
      }}
    />
  );
};

export default AgreementKeysList;
