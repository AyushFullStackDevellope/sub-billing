import React from "react";

import { Text } from "../../../../../../components/common";
import moduleStyles from "../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlanStepId } from "../../../types/subscriptionBilling.types";
import { SUBSCRIPTION_PLAN_CREATE_STEPS } from "./steps";

interface StepSidebarProps {
  activeStep: SubscriptionPlanStepId;
  isStepAccessible: (step: SubscriptionPlanStepId) => boolean;
  onStepChange: (step: SubscriptionPlanStepId) => void;
}

const StepSidebar: React.FC<StepSidebarProps> = ({
  activeStep,
  isStepAccessible,
  onStepChange,
}) => (
  <aside className={`${moduleStyles.sidebar} ${styles.planCreateSidebar}`.trim()}>
    {SUBSCRIPTION_PLAN_CREATE_STEPS.map((step) => {
      const isAccessible = isStepAccessible(step.id);

      return (
        <button
          key={step.id}
          type="button"
          className={`${moduleStyles.stepButton} ${
            activeStep === step.id ? moduleStyles.stepButtonActive : ""
          } ${!isAccessible ? moduleStyles.stepButtonDisabled : ""}`.trim()}
          onClick={() => onStepChange(step.id)}
          disabled={!isAccessible}
        >
          <div className={moduleStyles.stepButtonInner}>
            <span
              className={`${moduleStyles.stepIconWrap} ${
                activeStep === step.id ? moduleStyles.stepIconWrapActive : ""
              } ${activeStep === step.id ? styles.subscriptionPlanStepIconActive : ""}`.trim()}
            >
              {step.icon}
            </span>
            <span className={moduleStyles.stepTextWrap}>
              <Text as="span" isBold className={moduleStyles.stepTitle}>
                {step.title}
                {step.required ? <span className={moduleStyles.required}>*</span> : null}
              </Text>
              <Text as="span" className={moduleStyles.stepSubtitle}>
                {step.subtitle}
              </Text>
            </span>
          </div>
        </button>
      );
    })}
  </aside>
);

export default StepSidebar;
