/**
 * Agreement Keys List
 *
 * Presents agreement key data using the shared Listing component.
 * Revoke/delete/edit permissions are applied through the listing actions.
 */
import { Plus } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import Listing, {
  type ListingFilterConfig,
  type ListingViewMode,
} from "../../../../../components/listing/index";
import userListStyles from "../../../users/styles/UserList.module.css";
import { useAgreementKeyListConfig } from "../hooks/useAgreementKeyListConfig";
import type { AgreementKey } from "../types/agreementKeys.types";
import { AgreementKeyCardBody, AgreementKeyCardFooter, AgreementKeyCardHeader } from "./lists/card";
import {
  AgreementKeyCompactBody,
  AgreementKeyCompactFooter,
  AgreementKeyCompactHeader,
} from "./lists/compact";

interface AgreementKeysListProps {
  canCreate?: boolean;
  canDelete?: boolean;
  canEdit?: boolean;
  canRevoke?: boolean;
  filter?: ListingFilterConfig;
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
  filter,
  isLoading,
  items,
  viewMode,
  onCreate,
  onDelete,
  onEdit,
  onRevoke,
  onView,
}) => {
  const { t } = useTranslation();
  const { actions, columns } = useAgreementKeyListConfig({
    canDelete,
    canEdit,
    canRevoke,
    onDelete,
    onEdit,
    onRevoke,
    onView,
  });
  const menuLabel = t("app.subscriptionBilling.agreementKeys.moreActions");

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
        renderHeader: (item) => <AgreementKeyCardHeader item={item} />,
        renderBody: (item) => <AgreementKeyCardBody item={item} />,
        renderFooter: (item) => (
          <AgreementKeyCardFooter actions={actions} item={item} menuLabel={menuLabel} />
        ),
      }}
      compact={{
        gridClassName: userListStyles.compactListingGrid,
        itemClassName: userListStyles.compactListingItem,
        renderHeader: (item) => (
          <AgreementKeyCompactHeader actions={actions} item={item} menuLabel={menuLabel} />
        ),
        renderBody: (item) => (
          <AgreementKeyCompactBody actions={actions} item={item} menuLabel={menuLabel} />
        ),
        renderFooter: (item) => (
          <AgreementKeyCompactFooter actions={actions} item={item} menuLabel={menuLabel} />
        ),
      }}
      pagination={{ pageSize: 8, showSummary: true }}
      emptyState={{
        title: t("app.subscriptionBilling.agreementKeys.emptyTitle"),
        subtitle: t("app.subscriptionBilling.agreementKeys.emptyDescription"),
        ...(canCreate
          ? {
              buttonIcon: <Plus size={16} />,
              buttonLabel: t("app.subscriptionBilling.agreementKeys.createButton"),
              onButtonClick: onCreate,
            }
          : {}),
      }}
    />
  );
};

export default AgreementKeysList;
