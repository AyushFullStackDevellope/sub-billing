import Switch from "@mui/material/Switch";
import React from "react";
import { useTranslation } from "react-i18next";

import { Text } from "../../../../../components/common/index";
import type { ListingAction, ListingTableColumn } from "../../../../../components/listing/index";
import styles from "../styles/SubscriptionPlans.module.css";
import type {
  SubscriptionPlanFormController,
  SubscriptionPlanOptionKind,
} from "../types/subscriptionPlanForm.types";
import type { SubscriptionPlanOption } from "../types/subscriptionPlans.types";

export interface UseSubscriptionPlanOptionListConfigProps {
  controller: SubscriptionPlanFormController;
  kind: SubscriptionPlanOptionKind;
  valueHeader: string;
}

export const useSubscriptionPlanOptionListConfig = ({
  controller,
  kind,
  valueHeader,
}: UseSubscriptionPlanOptionListConfigProps) => {
  const { t } = useTranslation();
  const isReadOnly = controller.isReadOnly;
  const currencySymbol = controller.values.currency;

  const onAdd = React.useCallback(
    () => controller.setOptionDialog({ kind, mode: "create", open: true }),
    [controller, kind],
  );

  const onDelete = React.useCallback(
    (id: string) => controller.deleteOption(kind, id),
    [controller, kind],
  );

  const onEdit = React.useCallback(
    (option: SubscriptionPlanOption) =>
      controller.setOptionDialog({ kind, mode: "edit", open: true, option }),
    [controller, kind],
  );

  const onSetDefault = React.useCallback(
    (id: string) => controller.setDefaultOption(kind, id),
    [controller, kind],
  );

  const onView = React.useCallback(
    (option: SubscriptionPlanOption) =>
      controller.setOptionDialog({ kind, mode: "view", open: true, option }),
    [controller, kind],
  );

  const columns = React.useMemo<ListingTableColumn<SubscriptionPlanOption>[]>(
    () => [
      {
        key: "default",
        header: t("app.subscriptionBilling.createPlan.optionTable.columns.default"),
        type: "string",
        getValue: (item: SubscriptionPlanOption) =>
          item.isDefault ? t("app.subscriptionBilling.createPlan.optionTable.columns.default") : "",
        width: "minmax(90px, 0.7fr)",
        renderCell: (item: SubscriptionPlanOption) => (
          <Switch
            checked={item.isDefault}
            disabled={isReadOnly}
            size="small"
            inputProps={{
              "aria-label": t("app.subscriptionBilling.createPlan.optionTable.setDefaultAria", {
                label: item.displayLabel,
              }),
            }}
            onChange={() => onSetDefault(item.id)}
          />
        ),
      },
      {
        key: "value",
        header: valueHeader,
        type: "string",
        getValue: (item: SubscriptionPlanOption) => item.value,
        width: "minmax(120px, 0.9fr)",
      },
      {
        key: "extraPrice",
        header: t("app.subscriptionBilling.createPlan.optionTable.columns.extraPrice"),
        type: "string",
        getValue: (item: SubscriptionPlanOption) =>
          item.extraPrice === "0" ? "0" : `${currencySymbol}${item.extraPrice}`,
        width: "minmax(120px, 0.9fr)",
      },
      {
        key: "displayLabel",
        header: t("app.subscriptionBilling.createPlan.optionTable.columns.displayLabel"),
        type: "string",
        getValue: (item: SubscriptionPlanOption) => item.displayLabel,
        width: "minmax(150px, 1fr)",
      },
      {
        key: "metadata",
        header: t("app.subscriptionBilling.createPlan.optionTable.columns.metadata"),
        type: "string",
        getValue: (item: SubscriptionPlanOption) => item.metadata,
        width: "minmax(220px, 1.4fr)",
        renderCell: (item: SubscriptionPlanOption) => (
          <Text as="span" className={styles.planMetadata}>
            {item.metadata}
          </Text>
        ),
      },
    ],
    [currencySymbol, isReadOnly, onSetDefault, t, valueHeader],
  );

  const actions = React.useMemo<ListingAction<SubscriptionPlanOption>[]>(
    () => [
      {
        id: "view",
        label: t("app.subscriptionBilling.actions.view"),
        priority: "primary",
        onClick: (item: SubscriptionPlanOption) => onView(item),
      },
      {
        id: "edit",
        label: t("app.subscriptionBilling.actions.edit"),
        onClick: (item: SubscriptionPlanOption) => onEdit(item),
        hidden: isReadOnly,
      },
      {
        id: "delete",
        label: t("app.subscriptionBilling.actions.delete"),
        onClick: (item: SubscriptionPlanOption) => onDelete(item.id),
        hidden: isReadOnly,
      },
    ],
    [isReadOnly, onDelete, onEdit, onView, t],
  );

  return {
    columns,
    actions,
    onAdd,
  };
};
