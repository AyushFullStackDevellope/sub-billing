import type { ChipProps } from "@mui/material/Chip";
import React from "react";

import { Text } from "../../../../../components/common";
import Listing, {
  type ListingAction,
  type ListingTableColumn,
  type ListingViewMode,
} from "../../../../../components/listing";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { TenantInstituteSubscription } from "../../types/subscriptionBilling.types";
import { formatSubscriptionStatus } from "../../utils/subscriptionBilling.transforms";
import AssignUserDialog from "../shared/AssignUserDialog";
import {
  TenantInstituteCardBody,
  TenantInstituteCardFooter,
  TenantInstituteCardHeader,
} from "./card";
import { TenantInstituteCompactContent } from "./compact";

interface TenantsInstitutesListProps {
  canAssignUser?: boolean;
  isLoading: boolean;
  items: TenantInstituteSubscription[];
  viewMode: ListingViewMode;
  onAssignUser: (
    item: TenantInstituteSubscription,
    assignedUser: TenantInstituteSubscription["assignedUser"],
  ) => void;
  onView?: (item: TenantInstituteSubscription) => void;
}

const statusChipProps = (item: TenantInstituteSubscription): Partial<ChipProps> => {
  if (item.status === "active") {
    return {
      className: `${styles.statusBadge} ${styles.statusBadgeActive}`,
      sx: {
        backgroundColor: "var(--status-success-bg)",
        color: "var(--status-success-text)",
      },
    };
  }

  if (item.status === "past_due" || item.status === "cancelled") {
    return {
      className: `${styles.statusBadge} ${styles.statusBadgeDanger}`,
      sx: {
        backgroundColor: "var(--status-danger-bg)",
        color: "var(--status-danger-text)",
      },
    };
  }

  return {
    className: `${styles.statusBadge} ${styles.statusBadgeNeutral}`,
    sx: {
      backgroundColor: "var(--status-neutral-bg)",
      color: "var(--status-neutral-text)",
    },
  };
};

const assignedUserLabel = (item: TenantInstituteSubscription) => item.assignedUser.name || "-";

const TenantsInstitutesList: React.FC<TenantsInstitutesListProps> = ({
  canAssignUser = true,
  isLoading,
  items,
  viewMode,
  onAssignUser,
  onView,
}) => {
  const [selectedItem, setSelectedItem] = React.useState<TenantInstituteSubscription | null>(null);

  const closeAssignDialog = React.useCallback(() => {
    setSelectedItem(null);
  }, []);

  const handleSaveAssignedUser = React.useCallback(
    (assignedUser: TenantInstituteSubscription["assignedUser"]) => {
      if (!selectedItem) {
        return;
      }

      onAssignUser(selectedItem, assignedUser);
      closeAssignDialog();
    },
    [closeAssignDialog, onAssignUser, selectedItem],
  );

  const columns = React.useMemo<ListingTableColumn<TenantInstituteSubscription>[]>(
    () => [
      {
        key: "tenantName",
        header: "TENANT NAME",
        type: "string",
        getValue: (item) => item.tenantName,
        width: "minmax(170px, 1fr)",
        renderCell: (item) => (
          <Text as="span" isBold className={styles.tenantNameCell}>
            {item.tenantName}
          </Text>
        ),
      },
      {
        key: "instituteName",
        header: "INSTITUTE NAME",
        type: "string",
        getValue: (item) => item.instituteName,
        width: "minmax(180px, 1.2fr)",
        renderCell: (item) => (
          <Text as="span" isBold className={styles.tenantNameCell}>
            {item.instituteName}
          </Text>
        ),
      },
      {
        key: "instituteType",
        header: "TYPE",
        type: "string",
        getValue: (item) => item.instituteType,
        width: "minmax(120px, 0.75fr)",
      },
      {
        key: "instituteSubtype",
        header: "SUBTYPE",
        type: "string",
        getValue: (item) => item.instituteSubtype,
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "signupProgress",
        header: "SIGNUP PROGRESS",
        type: "string",
        getValue: (item) => item.signupProgress,
        width: "minmax(190px, 1.1fr)",
      },
      {
        key: "assignedUser",
        header: "ASSIGNED USER",
        type: "string",
        getValue: assignedUserLabel,
        width: "minmax(220px, 1.25fr)",
        renderCell: (item) => (
          <div className={styles.assignedUserCell}>
            <Text as="span" isBold className={styles.assignedUserName}>
              {item.assignedUser.name || "-"}
            </Text>
          </div>
        ),
      },
      {
        key: "status",
        header: "STATUS",
        type: "chip",
        getValue: (item) => formatSubscriptionStatus(item.status),
        chipProps: statusChipProps,
        width: "minmax(130px, 0.8fr)",
      },
    ],
    [],
  );

  const actions = React.useMemo<ListingAction<TenantInstituteSubscription>[]>(
    () => [
      {
        id: "view",
        label: "View",
        priority: "primary",
        onClick: onView ?? (() => undefined),
      },
      {
        id: "assign-user",
        label: "Assign User",
        hidden: () => !canAssignUser,
        onClick: setSelectedItem,
      },
    ],
    [canAssignUser, onView],
  );

  if (isLoading) {
    return (
      <section className={styles.panel}>
        <div className={styles.loadingState}>
          <Text isBold>Loading tenant subscriptions...</Text>
        </div>
      </section>
    );
  }

  return (
    <>
      <Listing
        items={items}
        getItemId={(item) => item.id}
        viewMode={viewMode}
        table={{
          actions,
          actionsHeaderLabel: "ACTIONS",
          actionsMenuLabel: "More tenant institute actions",
          columns,
        }}
        card={{
          renderHeader: (item) => <TenantInstituteCardHeader item={item} />,
          renderBody: (item) => <TenantInstituteCardBody item={item} />,
          renderFooter: (item) => (
            <TenantInstituteCardFooter
              actions={actions}
              item={item}
              menuLabel="More tenant institute actions"
            />
          ),
        }}
        compact={{
          renderContent: (item) => (
            <TenantInstituteCompactContent
              actions={actions}
              item={item}
              menuLabel="More tenant institute actions"
            />
          ),
        }}
        pagination={{ pageSize: 8, showSummary: true }}
        emptyState={{
          title: "No tenants or institutes found",
          subtitle:
            "Tenant and institute subscription records will appear here once subscriptions are assigned.",
        }}
      />

      <AssignUserDialog
        initialValue={selectedItem?.assignedUser ?? null}
        open={Boolean(selectedItem)}
        subtitle={selectedItem ? `Update assigned user for ${selectedItem.instituteName}` : undefined}
        onClose={closeAssignDialog}
        onSave={handleSaveAssignedUser}
      />
    </>
  );
};

export default TenantsInstitutesList;
