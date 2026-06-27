import React from "react";

import { useSubscriptionPlanForm } from "../../../hooks";
import type { SubscriptionPlanCreateProps } from "../../../types/subscriptionPlanForm.types";
import { OptionDialog, StepFooter } from "./shared";
import AiCreditsStep from "./steps/ai-credits-step";
import PlanFeaturesStep from "./steps/plan-features-step";
import PlanInfoStep from "./steps/plan-info-step";
import PricingStep from "./steps/pricing-step";
import StorageStep from "./steps/storage-step";
import TrialDaysStep from "./steps/trial-days-step";
import UserLimitsStep from "./steps/user-limits-step";
import SubscriptionPlanFormShell from "./SubscriptionPlanFormShell";

const SubscriptionPlanCreate: React.FC<SubscriptionPlanCreateProps> = (props) => {
  const controller = useSubscriptionPlanForm(props);

  const renderStepContent = () => {
    if (controller.activeStep === "plan-info") {
      return <PlanInfoStep controller={controller} />;
    }

    if (controller.activeStep === "pricing") {
      return <PricingStep controller={controller} />;
    }

    if (controller.activeStep === "storage") {
      return <StorageStep controller={controller} />;
    }

    if (controller.activeStep === "user-limits") {
      return <UserLimitsStep controller={controller} />;
    }

    if (controller.activeStep === "ai-credits") {
      return <AiCreditsStep controller={controller} />;
    }

    if (controller.activeStep === "trial-days") {
      return <TrialDaysStep controller={controller} />;
    }

    return <PlanFeaturesStep controller={controller} />;
  };

  return (
    <>
      <SubscriptionPlanFormShell
        activeStep={controller.activeStep}
        isSaveDisabled={!controller.isPlanInfoValid}
        isStepAccessible={controller.isStepAccessible}
        mode={controller.mode}
        onClose={props.onClose}
        onSave={controller.handleSave}
        onStepChange={controller.setActiveStep}
      >
        {renderStepContent()}
        {controller.activeStep !== "features" ? (
          <StepFooter
            disabled={!controller.isCurrentStepValid}
            isReadOnly={controller.isReadOnly}
            requirements={controller.stepRequirements}
            onContinue={controller.handleContinue}
          />
        ) : null}
      </SubscriptionPlanFormShell>
      <OptionDialog
        state={controller.optionDialog}
        onClose={controller.closeOptionDialog}
        onSave={controller.addOption}
      />
    </>
  );
};

export default SubscriptionPlanCreate;
