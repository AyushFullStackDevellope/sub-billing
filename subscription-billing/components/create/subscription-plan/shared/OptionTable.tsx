import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import { MoreVertical, Plus } from "lucide-react";
import React from "react";

import { Button } from "../../../../../../../components/common";
import Listing, {
  type ListingAction,
  type ListingTableColumn,
} from "../../../../../../../components/listing";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlanOption } from "../../../../types/subscriptionBilling.types";
import type { SubscriptionPlanOptionKind } from "../../../../types/subscriptionPlanForm.types";

const emptyStateByKind: Record<
  SubscriptionPlanOptionKind,
  {
    title: string;
    subtitle: string;
  }
> = {
  ai: {
    title: "No AI credit options added",
    subtitle: "Add AI credit options to define credits available in this plan.",
  },
  storage: {
    title: "No storage options added",
    subtitle: "Add storage options to define selectable storage limits for this plan.",
  },
  user: {
    title: "No user limit options added",
    subtitle: "Add user limit options to define selectable people limits for this plan.",
  },
};

const emptyColumns: ListingTableColumn<SubscriptionPlanOption>[] = [];
const emptyActions: ListingAction<SubscriptionPlanOption>[] = [];

interface OptionTableProps {
  actionLabel: string;
  currencySymbol?: string;
  kind: SubscriptionPlanOptionKind;
  isReadOnly: boolean;
  rows: SubscriptionPlanOption[];
  valueHeader: string;
  onAdd: () => void;
  onDelete: (kind: SubscriptionPlanOptionKind, optionId: string) => void;
  onEdit: (kind: SubscriptionPlanOptionKind, option: SubscriptionPlanOption) => void;
  onSetDefault: (kind: SubscriptionPlanOptionKind, optionId: string) => void;
  onView: (kind: SubscriptionPlanOptionKind, option: SubscriptionPlanOption) => void;
}

const OptionTable: React.FC<OptionTableProps> = ({
  actionLabel,
  currencySymbol = "₹",
  kind,
  isReadOnly,
  rows,
  valueHeader,
  onAdd,
  onDelete,
  onEdit,
  onSetDefault,
  onView,
}) => {
  const [menuAnchor, setMenuAnchor] = React.useState<HTMLElement | null>(null);
  const [menuRow, setMenuRow] = React.useState<SubscriptionPlanOption | null>(null);

  const closeMenu = React.useCallback(() => {
    setMenuAnchor(null);
    setMenuRow(null);
  }, []);

  const emptyState = emptyStateByKind[kind];

  if (rows.length === 0) {
    return (
      <div className={moduleStyles.sectionCard}>
        <Listing<SubscriptionPlanOption>
          items={[]}
          getItemId={(item) => item.id}
          viewMode="table"
          table={{
            columns: emptyColumns,
            actions: emptyActions,
            actionsHeaderLabel: "Actions",
            actionsMenuLabel: "More actions",
          }}
          card={{ renderHeader: () => null, renderBody: () => null }}
          compact={{ renderContent: () => null }}
          emptyState={{
            title: emptyState.title,
            subtitle: emptyState.subtitle,
            buttonLabel: isReadOnly ? undefined : actionLabel,
            onButtonClick: isReadOnly ? undefined : onAdd,
          }}
        />
      </div>
    );
  }

  return (
    <>
      <div className={moduleStyles.tableCard}>
        <div className={moduleStyles.tableWrap}>
          <table className={`${moduleStyles.dataTable} ${styles.planOptionDataTable}`.trim()}>
            <colgroup>
              <col className={styles.planOptionDefaultColumn} />
              <col className={styles.planOptionValueColumn} />
              <col className={styles.planOptionPriceColumn} />
              <col className={styles.planOptionLabelColumn} />
              <col className={styles.planOptionMetadataColumn} />
              <col className={styles.planOptionActionsColumn} />
            </colgroup>
            <thead>
              <tr>
                <th>Default</th>
                <th>{valueHeader}</th>
                <th>Extra Price</th>
                <th>Display Label</th>
                <th>Meta Data</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Switch
                      checked={row.isDefault}
                      disabled={isReadOnly}
                      size="small"
                      inputProps={{ "aria-label": `Set ${row.displayLabel} as default` }}
                      onChange={() => onSetDefault(kind, row.id)}
                    />
                  </td>
                  <td>{row.value}</td>
                  <td>{row.extraPrice === "0" ? "0" : `${currencySymbol}${row.extraPrice}`}</td>
                  <td>{row.displayLabel}</td>
                  <td className={styles.planMetadata}>{row.metadata}</td>
                  <td className={`${moduleStyles.actionCell} ${styles.planOptionActionCell}`.trim()}>
                    <button
                      type="button"
                      className={moduleStyles.moreButton}
                      aria-label={`${row.displayLabel} actions`}
                      onClick={(event) => {
                        setMenuAnchor(event.currentTarget);
                        setMenuRow(row);
                      }}
                    >
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}>
          <MenuItem
            onClick={() => {
              if (menuRow) {
                onView(kind, menuRow);
              }
              closeMenu();
            }}
          >
            View
          </MenuItem>
          {!isReadOnly ? (
            <MenuItem
              onClick={() => {
                if (menuRow) {
                  onEdit(kind, menuRow);
                }
                closeMenu();
              }}
            >
              Edit
            </MenuItem>
          ) : null}
          {!isReadOnly ? (
            <MenuItem
              onClick={() => {
                if (menuRow) {
                  onDelete(kind, menuRow.id);
                }
                closeMenu();
              }}
            >
              Delete
            </MenuItem>
          ) : null}
        </Menu>
      </div>
      {!isReadOnly ? (
        <div className={`${moduleStyles.cardFooterBar} ${styles.planAddActionRow}`.trim()}>
          <Button
            variant="secondary"
            className={`${moduleStyles.addRowButton} ${styles.planAddButton}`.trim()}
            startIcon={<Plus size={14} />}
            onClick={onAdd}
          >
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </>
  );
};

export default OptionTable;
