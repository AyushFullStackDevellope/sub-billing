/**
 * Subscription Plan Create Flow
 *
 * Connects the form controller to the shell, step components, footer,
 * and option dialog without performing API work directly.
 */
import React from "react";
import { useTranslation } from "react-i18next";

import ConfirmationModal from "../../../../../../shared/components/ConfirmationModal";
import { useSubscriptionPlanCreateActions } from "../../hooks/useSubscriptionPlanCreateActions";
import { useSubscriptionPlanForm } from "../../hooks/useSubscriptionPlanForm";
import type { SubscriptionPlanCreateProps } from "../../types/subscriptionPlanForm.types";
import { StepFooter } from "./shared/index";
import AiCreditsStep from "./steps/ai-credits-step/index";
import PlanFeaturesStep from "./steps/features-step";
import PlanInfoStep from "./steps/plan-info-step";
import PricingStep from "./steps/pricing-step";
import StorageStep from "./steps/storage-step/index";
import TrialDaysStep from "./steps/trial-days-step";
import UserLimitsStep from "./steps/user-limits-step/index";
import SubscriptionPlanFormShell from "./SubscriptionPlanFormShell";

const SubscriptionPlanCreate: React.FC<SubscriptionPlanCreateProps> = (props) => {
  const { t } = useTranslation();
  const controller = useSubscriptionPlanForm(props);
  const {
    pendingDelete,
    controllerWithDeleteConfirmation,
    closeDeleteConfirmation,
    confirmDelete,
  } = useSubscriptionPlanCreateActions(controller);

  const stepContent = React.useMemo(() => {
    if (controllerWithDeleteConfirmation.activeStep === "plan-info") {
      return <PlanInfoStep controller={controllerWithDeleteConfirmation} />;
    }

    if (controllerWithDeleteConfirmation.activeStep === "pricing") {
      return <PricingStep controller={controllerWithDeleteConfirmation} />;
    }

    if (controllerWithDeleteConfirmation.activeStep === "storage") {
      return <StorageStep controller={controllerWithDeleteConfirmation} />;
    }

    if (controllerWithDeleteConfirmation.activeStep === "user-limits") {
      return <UserLimitsStep controller={controllerWithDeleteConfirmation} />;
    }

    if (controllerWithDeleteConfirmation.activeStep === "ai-credits") {
      return <AiCreditsStep controller={controllerWithDeleteConfirmation} />;
    }

    if (controllerWithDeleteConfirmation.activeStep === "trial-days") {
      return <TrialDaysStep controller={controllerWithDeleteConfirmation} />;
    }

    return <PlanFeaturesStep controller={controllerWithDeleteConfirmation} />;
  }, [controllerWithDeleteConfirmation]);

  return (
    <>
      <SubscriptionPlanFormShell
        activeStep={controller.activeStep}
        completedSteps={controller.completedSteps}
        isSaveDisabled={!controller.isPlanInfoValid}
        isStepAccessible={controller.isStepAccessible}
        mode={controller.mode}
        onClose={props.onClose}
        onSave={controller.handleSave}
        shell={props.shell}
        onStepChange={controller.setActiveStep}
      >
        {stepContent}
        {!controller.isReadOnly && controller.activeStep !== "features" ? (
          <StepFooter
            disabled={!controller.isCurrentStepValid}
            isReadOnly={controller.isReadOnly}
            requirements={controller.stepRequirements}
            onContinue={controller.handleContinue}
          />
        ) : null}
      </SubscriptionPlanFormShell>
      <ConfirmationModal
        open={Boolean(pendingDelete)}
        title={t("app.subscriptionBilling.createPlan.deleteConfirm.title")}
        description={t("app.subscriptionBilling.createPlan.deleteConfirm.description", {
          label:
            pendingDelete?.label ??
            t("app.subscriptionBilling.createPlan.deleteConfirm.fallbackItem"),
        })}
        confirmLabel={t("app.subscriptionBilling.actions.delete")}
        onClose={closeDeleteConfirmation}
        onConfirm={confirmDelete}
      />
    </>
  );
};

export default SubscriptionPlanCreate;
