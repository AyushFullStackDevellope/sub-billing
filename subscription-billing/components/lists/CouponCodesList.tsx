import { Plus } from "lucide-react";
import React from "react";

import { Text } from "../../../../../components/common";
import Listing, { type ListingViewMode } from "../../../../../components/listing";
import { useCouponCodesListing } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { CouponCode } from "../../types/subscriptionBilling.types";
import { subscriptionBillingLabels } from "../../utils";
import { CouponCodeCardBody, CouponCodeCardFooter, CouponCodeCardHeader } from "./card";
import { CouponCodeCompactContent } from "./compact";

interface CouponCodesListProps {
  canCreate?: boolean;
  canDelete?: boolean;
  canEdit?: boolean;
  isLoading: boolean;
  items: CouponCode[];
  viewMode: ListingViewMode;
  onCreate: () => void;
  onDelete: (item: CouponCode) => void;
  onEdit: (item: CouponCode) => void;
  onView: (item: CouponCode) => void;
}

const CouponCodesList: React.FC<CouponCodesListProps> = ({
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
  const { actions, columns } = useCouponCodesListing({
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
          <Text isBold>Loading coupon codes...</Text>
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
        actionsMenuLabel: "More coupon actions",
      }}
      card={{
        renderHeader: (item) => <CouponCodeCardHeader item={item} />,
        renderBody: (item) => <CouponCodeCardBody item={item} />,
        renderFooter: (item) => (
          <CouponCodeCardFooter actions={actions} item={item} menuLabel="More coupon actions" />
        ),
      }}
      compact={{
        renderContent: (item) => (
          <CouponCodeCompactContent actions={actions} item={item} menuLabel="More coupon actions" />
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: "No coupon codes found",
        subtitle: "Create coupon codes to manage discounts and promotional offers.",
        ...(canCreate
          ? {
              buttonIcon: <Plus size={16} />,
              buttonLabel: "Create Coupon Code",
              onButtonClick: onCreate,
            }
          : {}),
      }}
    />
  );
};

export default CouponCodesList;
