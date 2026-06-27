import React from "react";

import type { SubscriptionPlanFormController } from "../../../../../types/subscriptionPlanForm.types";
import { subscriptionBillingLabels } from "../../../../../utils";
import { OptionTable, StepLayout } from "../../shared";

interface AiCreditsStepProps {
  controller: SubscriptionPlanFormController;
}

const AiCreditsStep: React.FC<AiCreditsStepProps> = ({ controller }) => (
  <StepLayout title="AI Credits" subtitle="Configure AI credits">
    <OptionTable
      actionLabel={subscriptionBillingLabels.addNew}
      currencySymbol={controller.values.currency}
      kind="ai"
      isReadOnly={controller.isReadOnly}
      rows={controller.values.aiCreditOptions}
      valueHeader="AI CREDITS"
      onAdd={() => controller.setOptionDialog({ kind: "ai", mode: "create", open: true })}
      onDelete={controller.deleteOption}
      onEdit={(kind, option) => controller.setOptionDialog({ kind, mode: "edit", open: true, option })}
      onSetDefault={controller.setDefaultOption}
      onView={(kind, option) => controller.setOptionDialog({ kind, mode: "view", open: true, option })}
    />
  </StepLayout>
);

export default AiCreditsStep;
