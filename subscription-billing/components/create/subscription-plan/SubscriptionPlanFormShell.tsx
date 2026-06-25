import { X } from "lucide-react";
import React from "react";

import { Text } from "../../../../../../components/common";
import styles from "../../../styles/SubscriptionBilling.module.css";
import type {
  SubscriptionBillingModalMode,
  SubscriptionPlanStepId,
} from "../../../types/subscriptionBilling.types";

interface SubscriptionPlanStepMeta {
  id: SubscriptionPlanStepId;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  required?: boolean;
}

interface SubscriptionPlanFormShellProps {
  activeStep: SubscriptionPlanStepId;
  children: React.ReactNode;
  isSaveDisabled: boolean;
  mode: SubscriptionBillingModalMode;
  steps: SubscriptionPlanStepMeta[];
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
  mode,
  steps,
  onClose,
  onSave,
  onStepChange,
}) => {
  const isReadOnly = mode === "view";

  return (
    <section className={styles.planCreatePage}>
      <div className={styles.planCreateTopBar}>
        <Text isBold className={styles.planCreateTitle}>
          {getTitle(mode)}
        </Text>
        <div className={styles.planTopActions}>
          <button
            type="button"
            className={styles.planPrimaryButton}
            disabled={!isReadOnly && isSaveDisabled}
            onClick={isReadOnly ? onClose : onSave}
          >
            {isReadOnly ? "Done" : "Save"}
          </button>
          {!isReadOnly ? (
            <button type="button" className={styles.planIconButton} aria-label="More actions">
              <span aria-hidden="true">⋮</span>
            </button>
          ) : null}
          <button type="button" className={styles.planCloseButton} aria-label="Close" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
      </div>

      <div className={styles.planCreateLayout}>
        <aside className={styles.planStepSidebar}>
          {steps.map((step) => (
            <button
              key={step.id}
              type="button"
              className={`${styles.planStepButton} ${
                activeStep === step.id ? styles.planStepButtonActive : ""
              }`.trim()}
              onClick={() => onStepChange(step.id)}
            >
              <span className={styles.planStepIcon}>{step.icon}</span>
              <span className={styles.planStepText}>
                <Text as="span" isBold className={styles.planStepTitle}>
                  {step.title}
                  {step.required ? <span className={styles.required}>*</span> : null}
                </Text>
                <Text as="span" className={styles.planStepSubtitle}>
                  {step.subtitle}
                </Text>
              </span>
            </button>
          ))}
        </aside>

        <main className={styles.planStepContent}>{children}</main>
      </div>
    </section>
  );
};

export default SubscriptionPlanFormShell;

