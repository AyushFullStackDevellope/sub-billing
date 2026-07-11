import React from "react";
import { useTranslation } from "react-i18next";

import type { SubscriptionPlanFormController } from "../../../../types/subscriptionPlanForm.types";
import { StepLayout } from "../../shared/index";
import Create from "./Create";
import List from "./List";

interface StorageStepProps {
  controller: SubscriptionPlanFormController;
}

const StorageStep: React.FC<StorageStepProps> = ({ controller }) => {
  const { t } = useTranslation();

  return (
    <StepLayout
      title={t("app.subscriptionBilling.createPlan.stepHeaders.storage.title")}
      subtitle={t("app.subscriptionBilling.createPlan.stepHeaders.storage.subtitle")}
    >
      <List controller={controller} />
      <Create controller={controller} />
    </StepLayout>
  );
};

export default StorageStep;
