/**
 * Subscription Plan Form Shell
 *
 * Renders the create-page layout for Subscription Plan create, edit, and view
 * flows. Reuses the full-width modal chrome, and shares step-wizard layout
 */
import { X } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text } from "../../../../../../components/common/index";
import ListingActions from "../../../../../../components/listing/Actions";
import FullWidthModal from "../../../../../../shared/components/FullWidthModal";
import type { ListingAction } from "../../../../../../shared/types/listing";
import { themeColors } from "../../../../../../theme/index";
import moduleStyles from "../../../../modules/styles/ModuleForm.module.css";
import type { SubscriptionBillingModalMode } from "../../../shared/types/subscriptionBilling.types";
import styles from "../../styles/SubscriptionPlans.module.css";
import type { SubscriptionPlanStepId } from "../../types/subscriptionPlans.types";
import StepSidebar from "./StepSidebar";

const closeButtonSx = {
  minWidth: "34px",
  width: "45px",
  height: "45px",
  padding: 0,
  borderRadius: "50%",
  borderColor: themeColors.actionSecondaryBorder,
  backgroundColor: themeColors.actionSecondaryBackground,
  color: themeColors.controlTextStrong,
  "&:hover": {
    borderColor: themeColors.actionSecondaryBorderHover,
    backgroundColor: themeColors.actionSecondaryHover,
  },
  "& .lucide": {
    color: themeColors.controlTextStrong,
  },
} as const;

interface SubscriptionPlanFormShellProps {
  activeStep: SubscriptionPlanStepId;
  children: React.ReactNode;
  completedSteps: Partial<Record<SubscriptionPlanStepId, boolean>>;
  isSaveDisabled: boolean;
  isStepAccessible: (step: SubscriptionPlanStepId) => boolean;
  mode: SubscriptionBillingModalMode;
  onClose: () => void;
  onSave: () => void;
  shell?: "page" | "modal";
  onStepChange: (step: SubscriptionPlanStepId) => void;
}

const getTitleKey = (mode: SubscriptionBillingModalMode) => {
  if (mode === "edit") {
    return "app.subscriptionBilling.createPlan.title.edit";
  }

  if (mode === "view") {
    return "app.subscriptionBilling.createPlan.title.view";
  }

  return "app.subscriptionBilling.createPlan.title.create";
};

const SubscriptionPlanFormShell: React.FC<SubscriptionPlanFormShellProps> = ({
  activeStep,
  children,
  completedSteps,
  isSaveDisabled,
  isStepAccessible,
  mode,
  onClose,
  onSave,
  shell = "modal",
  onStepChange,
}) => {
  const { t } = useTranslation();
  const isReadOnly = mode === "view";
  const title = t(getTitleKey(mode));
  const headerActionItems = React.useMemo<ListingAction<void>[]>(
    () =>
      isReadOnly
        ? [
            {
              id: "done",
              label: t("app.subscriptionBilling.actions.done"),
              onClick: onClose,
              priority: "primary",
            },
          ]
        : [
            {
              id: "save",
              label: t("app.subscriptionBilling.actions.save"),
              onClick: onSave,
              priority: "primary",
              disabled: isSaveDisabled,
            },
            {
              id: "close",
              label: t("app.subscriptionBilling.actions.close"),
              onClick: onClose,
              icon: <X size={16} />,
            },
          ],
    [isReadOnly, isSaveDisabled, onClose, onSave, t],
  );

  const headerActions = (
    <>
      <ListingActions<void>
        item={undefined}
        actions={headerActionItems}
        menuLabel={t("app.subscriptionBilling.createPlan.formActions")}
        variant="header"
      />
      <Button
        variant="secondary"
        aria-label={t("app.subscriptionBilling.createPlan.closeAria")}
        sx={closeButtonSx}
        onClick={onClose}
      >
        <X size={20} />
      </Button>
    </>
  );

  const content = (
    <div
      className={`${moduleStyles.page} ${shell === "modal" ? moduleStyles.pageModal : ""} ${
        styles.planCreateShell
      }`.trim()}
    >
      {shell === "page" ? (
        <div className={moduleStyles.topBar}>
          <Text isBold>{title}</Text>
          <div className={moduleStyles.topActions}>{headerActions}</div>
        </div>
      ) : null}

      <div
        className={`${moduleStyles.layout} ${shell === "modal" ? moduleStyles.layoutModal : ""} ${
          styles.planCreateLayout
        }`.trim()}
      >
        <StepSidebar
          activeStep={activeStep}
          completedSteps={completedSteps}
          isStepAccessible={isStepAccessible}
          onStepChange={onStepChange}
        />
        <div
          className={`${moduleStyles.content} ${shell === "modal" ? moduleStyles.panelModal : ""} ${
            styles.planStepPanel
          } ${styles.planCreateContent}`.trim()}
        >
          {children}
        </div>
      </div>
    </div>
  );

  if (shell === "modal") {
    return (
      <FullWidthModal open onClose={onClose} title={title} headerActions={headerActions}>
        {content}
      </FullWidthModal>
    );
  }

  return <section>{content}</section>;
};

export default SubscriptionPlanFormShell;
