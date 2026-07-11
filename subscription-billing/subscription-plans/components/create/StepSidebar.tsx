/**
 * Subscription Plan Step Sidebar
 *
 * Renders the create-flow step navigation and disabled-step state.
 * Reuses the shared create-flow step-rail styles for responsive behavior.
 * Step access rules are provided by the form hook.
 */
import { Check } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text } from "../../../../../../components/common/index";
import moduleStyles from "../../../../modules/styles/ModuleForm.module.css";
import type { SubscriptionPlanStepMeta } from "../../types/subscriptionPlanForm.types";
import type { SubscriptionPlanStepId } from "../../types/subscriptionPlans.types";
import { SUBSCRIPTION_PLAN_CREATE_STEPS } from "./steps/index";

interface StepSidebarProps {
  activeStep: SubscriptionPlanStepId;
  completedSteps: Partial<Record<SubscriptionPlanStepId, boolean>>;
  isStepAccessible: (step: SubscriptionPlanStepId) => boolean;
  onStepChange: (step: SubscriptionPlanStepId) => void;
}

const StepSidebar: React.FC<StepSidebarProps> = ({
  activeStep,
  completedSteps,
  isStepAccessible,
  onStepChange,
}) => {
  const { t } = useTranslation();
  const currentItem =
    SUBSCRIPTION_PLAN_CREATE_STEPS.find((item) => item.id === activeStep) ??
    SUBSCRIPTION_PLAN_CREATE_STEPS[0];

  if (!currentItem) {
    return null;
  }

  const renderStepButton = (item: SubscriptionPlanStepMeta) => {
    const isCompleted = Boolean(completedSteps[item.id]);
    const StepIcon = isCompleted ? Check : item.icon;
    const isAccessible = isStepAccessible(item.id);
    const isActive = activeStep === item.id;

    return (
      <Button
        key={item.id}
        variant="ghost"
        className={`${moduleStyles.stepButton} ${isActive ? moduleStyles.stepButtonActive : ""} ${
          !isAccessible ? moduleStyles.stepButtonDisabled : ""
        } ${isCompleted ? moduleStyles.stepButtonCompleted : ""}`.trim()}
        onClick={() => onStepChange(item.id)}
        disabled={!isAccessible}
      >
        <div className={moduleStyles.stepButtonInner}>
          <span
            className={`${moduleStyles.stepIconWrap} ${
              isActive ? moduleStyles.stepIconWrapActive : ""
            } ${isCompleted ? moduleStyles.stepIconWrapCompleted : ""}`.trim()}
          >
            <StepIcon size={20} />
          </span>
          <div className={moduleStyles.stepTextWrap}>
            <div className={moduleStyles.stepTitleRow}>
              <Text className={moduleStyles.stepTitle} isBold>
                {t(item.titleKey)}
              </Text>
              {item.required ? <span className={moduleStyles.required}>*</span> : null}
            </div>
            <Text as="span" className={moduleStyles.stepSubtitle}>
              {t(item.subtitleKey)}
            </Text>
          </div>
        </div>
      </Button>
    );
  };

  return (
    <div className={`${moduleStyles.sidebar} ${moduleStyles.panelModal}`.trim()}>
      <div className={moduleStyles.sidebarDesktop}>
        {SUBSCRIPTION_PLAN_CREATE_STEPS.map(renderStepButton)}
      </div>
      <div className={moduleStyles.sidebarResponsive}>
        <div className={moduleStyles.sidebarCurrentStep}>{renderStepButton(currentItem)}</div>
        <div className={moduleStyles.sidebarStepRail}>
          {SUBSCRIPTION_PLAN_CREATE_STEPS.map(renderStepButton)}
        </div>
      </div>
    </div>
  );
};

export default StepSidebar;
