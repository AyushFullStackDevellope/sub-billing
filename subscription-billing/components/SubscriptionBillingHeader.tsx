import { ChartNoAxesColumn, LayoutGrid, List, Plus, Rows3, Undo2 } from "lucide-react";
import React from "react";

import { Button } from "../../../../components/common";
import type { ListingViewMode } from "../../../../components/listing";
import HeaderBar from "../../../../components/listing/HeaderBar";
import { themeColors } from "../../../../theme";
import { subscriptionBillingLabels } from "../utils";

interface SubscriptionBillingHeaderProps {
  canCreate?: boolean;
  currentCount: number;
  effectiveViewMode: ListingViewMode;
  onCreate: () => void;
  onCycleViewMode: () => void;
  placeholder: string;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  title: string;
  totalCount: number;
}

const headerIconButtonSx = {
  minWidth: "46px",
  width: "46px",
  height: "44px",
  borderRadius: "10px",
  borderColor: themeColors.controlBorderStrong,
  background: themeColors.controlBackground,
  color: themeColors.controlText,
  padding: 0,
  "&:hover": {
    borderColor: themeColors.controlBorderStronger,
    background: "var(--surface)",
  },
} as const;

const headerIconButtonActiveSx = {
  ...headerIconButtonSx,
  borderColor: themeColors.actionPrimaryBackground,
  background: themeColors.actionPrimaryBackground,
  color: themeColors.actionPrimaryText,
  "&:hover": {
    borderColor: themeColors.actionPrimaryHover,
    background: themeColors.actionPrimaryHover,
  },
} as const;

const SubscriptionBillingHeader: React.FC<SubscriptionBillingHeaderProps> = ({
  canCreate = true,
  currentCount,
  effectiveViewMode,
  onCreate,
  onCycleViewMode,
  placeholder,
  searchQuery,
  setSearchQuery,
  title,
  totalCount,
}) => {
  const viewModeIcon =
    effectiveViewMode === "table" ? (
      <List size={18} />
    ) : effectiveViewMode === "card" ? (
      <LayoutGrid size={18} />
    ) : (
      <Rows3 size={18} />
    );
  const viewModeLabel =
    effectiveViewMode === "table"
      ? "List view"
      : effectiveViewMode === "card"
        ? "Card view"
        : "Compact view";

  return (
    <HeaderBar
      header={{
        title,
        count: {
          current: currentCount,
          total: totalCount,
        },
        search: {
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder,
          ariaLabel: placeholder,
        },
        filter: {
          label: subscriptionBillingLabels.filter,
          onClick: () => {},
        },
        extraControls: (
          <>
            <Button variant="secondary" aria-label="Analytics" sx={headerIconButtonSx}>
              <ChartNoAxesColumn size={18} />
            </Button>
            <Button variant="secondary" aria-label="History" sx={headerIconButtonSx}>
              <Undo2 size={18} />
            </Button>
            <Button
              variant="secondary"
              aria-label={viewModeLabel}
              onClick={onCycleViewMode}
              sx={headerIconButtonActiveSx}
            >
              {viewModeIcon}
            </Button>
          </>
        ),
        actions: canCreate
          ? [
              {
                id: "create",
                label: subscriptionBillingLabels.create,
                icon: <Plus size={18} />,
                onClick: onCreate,
                priority: "primary",
              },
            ]
          : [],
        actionsMenuLabel: "More subscription billing actions",
      }}
    />
  );
};

export default SubscriptionBillingHeader;
