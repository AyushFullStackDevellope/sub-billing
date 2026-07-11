import React from "react";
import { useTranslation } from "react-i18next";

import type { SubscriptionPlanFormController } from "../../../../types/subscriptionPlanForm.types";
import { StepLayout } from "../../shared/index";
import Create from "./Create";
import List from "./List";

interface UserLimitsStepProps {
  controller: SubscriptionPlanFormController;
}

const UserLimitsStep: React.FC<UserLimitsStepProps> = ({ controller }) => {
  const { t } = useTranslation();

  return (
    <StepLayout
      title={t("app.subscriptionBilling.createPlan.stepHeaders.user-limits.title")}
      subtitle={t("app.subscriptionBilling.createPlan.stepHeaders.user-limits.subtitle")}
    >
      <List controller={controller} />
      <Create controller={controller} />
    </StepLayout>
  );
};

export default UserLimitsStep;
