/**
 * Coupon Codes List
 *
 * Presents coupon code data using the shared Listing component.
 * The parent page supplies create, view, edit, and delete handlers.
 */
import { Plus } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import Listing, {
  type ListingFilterConfig,
  type ListingViewMode,
} from "../../../../../components/listing/index";
import userListStyles from "../../../users/styles/UserList.module.css";
import { useCouponCodeListConfig } from "../hooks/useCouponCodeListConfig";
import type { CouponCode } from "../types/couponCodes.types";
import { CouponCodeCardBody, CouponCodeCardFooter, CouponCodeCardHeader } from "./lists/card";
import {
  CouponCodeCompactBody,
  CouponCodeCompactFooter,
  CouponCodeCompactHeader,
} from "./lists/compact";

interface CouponCodesListProps {
  canCreate?: boolean;
  canDelete?: boolean;
  canEdit?: boolean;
  filter?: ListingFilterConfig;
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
  const { actions, columns } = useCouponCodeListConfig({
    canDelete,
    canEdit,
    onDelete,
    onEdit,
    onView,
  });
  const menuLabel = t("app.subscriptionBilling.coupons.moreActions");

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
        renderHeader: (item) => <CouponCodeCardHeader item={item} />,
        renderBody: (item) => <CouponCodeCardBody item={item} />,
        renderFooter: (item) => (
          <CouponCodeCardFooter actions={actions} item={item} menuLabel={menuLabel} />
        ),
      }}
      compact={{
        gridClassName: userListStyles.compactListingGrid,
        itemClassName: userListStyles.compactListingItem,
        renderHeader: (item) => (
          <CouponCodeCompactHeader actions={actions} item={item} menuLabel={menuLabel} />
        ),
        renderBody: (item) => (
          <CouponCodeCompactBody actions={actions} item={item} menuLabel={menuLabel} />
        ),
        renderFooter: (item) => (
          <CouponCodeCompactFooter actions={actions} item={item} menuLabel={menuLabel} />
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: t("app.subscriptionBilling.coupons.emptyTitle"),
        subtitle: t("app.subscriptionBilling.coupons.emptyDescription"),
        ...(canCreate
          ? {
              buttonIcon: <Plus size={16} />,
              buttonLabel: t("app.subscriptionBilling.coupons.createButton"),
              onButtonClick: onCreate,
            }
          : {}),
      }}
    />
  );
};

export default CouponCodesList;
