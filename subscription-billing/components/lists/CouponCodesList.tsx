import { Plus } from "lucide-react";
import React from "react";

import { Text } from "../../../../../components/common";
import Listing from "../../../../../components/listing";
import { useCouponCodesListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { CouponCode } from "../../types/subscriptionBilling.types";
import { subscriptionBillingLabels } from "../../utils";

interface CouponCodesListProps {
  isLoading: boolean;
  items: CouponCode[];
  onCreate: () => void;
  onDelete: (item: CouponCode) => void;
  onEdit: (item: CouponCode) => void;
  onView: (item: CouponCode) => void;
}

const CouponCodesList: React.FC<CouponCodesListProps> = ({
  isLoading,
  items,
  onCreate,
  onDelete,
  onEdit,
  onView,
}) => {
  const { actions, columns } = useCouponCodesListing({ onDelete, onEdit, onView });

  if (isLoading) {
    return (
      <section className={styles.panel}>
        <div className={styles.loadingState}>
          <Text isBold>Loading coupon codes...</Text>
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
        actionsMenuLabel: "More coupon actions",
      }}
      card={{
        renderHeader: (item) => <Text isBold>{item.code}</Text>,
        renderBody: (item) => <Text>{item.discountLabel}</Text>,
      }}
      compact={{
        renderContent: (item) => (
          <div className={styles.compactListingPreview}>
            <Text isBold>{item.code}</Text>
            <Text>{item.status}</Text>
          </div>
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: "No coupon codes found",
        subtitle: "Create coupon codes to manage discounts and promotional offers.",
        buttonLabel: "Create Coupon Code",
        buttonIcon: <Plus size={16} />,
        onButtonClick: onCreate,
      }}
    />
  );
};

export default CouponCodesList;
