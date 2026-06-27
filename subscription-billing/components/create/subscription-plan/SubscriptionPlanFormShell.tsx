import { X } from "lucide-react";
import React from "react";

import { Button, Text } from "../../../../../../components/common";
import { themeColors } from "../../../../../../theme";
import { primaryActionSx } from "../../../../modules/styles/actionButtonStyles";
import moduleStyles from "../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../styles/SubscriptionBilling.module.css";
import type {
  SubscriptionBillingModalMode,
  SubscriptionPlanStepId,
} from "../../../types/subscriptionBilling.types";
import { subscriptionBillingLabels } from "../../../utils";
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

const pageTitleSx = {
  color: "var(--raw-173b69)",
  fontSize: { xs: "1.45rem", md: "1.82rem" },
  fontWeight: 800,
  lineHeight: 1.15,
} as const;

interface SubscriptionPlanFormShellProps {
  activeStep: SubscriptionPlanStepId;
  children: React.ReactNode;
  isSaveDisabled: boolean;
  isStepAccessible: (step: SubscriptionPlanStepId) => boolean;
  mode: SubscriptionBillingModalMode;
  onClose: () => void;
  onSave: () => void;
  onStepChange: (step: SubscriptionPlanStepId) => void;
}

const getTitle = (mode: SubscriptionBillingModalMode) => {
  if (mode === "edit") {
    return "Edit Subscription Plan";
  }

  if (mode === "view") {
    return "View Subscription Plan";
  }

  return "Create Subscription Plan";
};

const SubscriptionPlanFormShell: React.FC<SubscriptionPlanFormShellProps> = ({
  activeStep,
  children,
  isSaveDisabled,
  isStepAccessible,
  mode,
  onClose,
  onSave,
  onStepChange,
}) => {
  const isReadOnly = mode === "view";

  return (
    <section className={`${moduleStyles.page} ${styles.planCreateShell}`.trim()}>
      <div className={moduleStyles.topBar}>
        <Text as="h1" isBold sx={pageTitleSx}>
          {getTitle(mode)}
        </Text>
        <div className={moduleStyles.topActions}>
          <Button
            className={moduleStyles.primaryAction}
            sx={primaryActionSx}
            disabled={!isReadOnly && isSaveDisabled}
            onClick={isReadOnly ? onClose : onSave}
          >
            {isReadOnly ? subscriptionBillingLabels.done : subscriptionBillingLabels.save}
          </Button>
          <Button
            variant="secondary"
            className={moduleStyles.closeButton}
            aria-label="Close subscription plan"
            sx={closeButtonSx}
            onClick={onClose}
          >
            <X size={20} />
          </Button>
        </div>
      </div>

      <div
        className={`${moduleStyles.layout} ${moduleStyles.layoutModal} ${styles.planCreateLayout}`.trim()}
      >
        <StepSidebar
          activeStep={activeStep}
          isStepAccessible={isStepAccessible}
          onStepChange={onStepChange}
        />
        <main
          className={`${moduleStyles.content} ${moduleStyles.panelModal} ${styles.planStepPanel} ${styles.planCreateContent}`.trim()}
        >
          {children}
        </main>
      </div>
    </section>
  );
};

export default SubscriptionPlanFormShell;
