import React from "react";

import { Text } from "../../../../../components/common";
import Listing from "../../../../../components/listing";
import { useCouponCodesListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { CouponCode } from "../../types/subscriptionBilling.types";

interface CouponCodesListProps {
  isLoading: boolean;
  items: CouponCode[];
  onEdit: (item: CouponCode) => void;
  onView: (item: CouponCode) => void;
}

const CouponCodesList: React.FC<CouponCodesListProps> = ({ isLoading, items, onEdit, onView }) => {
  const { actions, columns } = useCouponCodesListing({ onEdit, onView });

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
        actionsHeaderLabel: "ACTIONS",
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
        title: "No coupon codes yet",
        subtitle: "Coupon setup is waiting for validation and billing integration.",
      }}
    />
  );
};

export default CouponCodesList;
