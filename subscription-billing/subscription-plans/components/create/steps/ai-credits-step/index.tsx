import React from "react";
import { useTranslation } from "react-i18next";

import type { SubscriptionPlanFormController } from "../../../../types/subscriptionPlanForm.types";
import { StepLayout } from "../../shared/index";
import Create from "./Create";
import List from "./List";

interface AiCreditsStepProps {
  controller: SubscriptionPlanFormController;
}

const AiCreditsStep: React.FC<AiCreditsStepProps> = ({ controller }) => {
  const { t } = useTranslation();

  return (
    <StepLayout
      title={t("app.subscriptionBilling.createPlan.stepHeaders.ai-credits.title")}
      subtitle={t("app.subscriptionBilling.createPlan.stepHeaders.ai-credits.subtitle")}
    >
      <List controller={controller} />
      <Create controller={controller} />
    </StepLayout>
  );
};

export default AiCreditsStep;
