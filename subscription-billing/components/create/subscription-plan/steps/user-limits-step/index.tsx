import React from "react";

import type { SubscriptionPlanFormController } from "../../../../../types/subscriptionPlanForm.types";
import { subscriptionBillingLabels } from "../../../../../utils";
import { OptionTable, StepLayout } from "../../shared";

interface UserLimitsStepProps {
  controller: SubscriptionPlanFormController;
}

const UserLimitsStep: React.FC<UserLimitsStepProps> = ({ controller }) => (
  <StepLayout title="User Limits" subtitle="Configure limits for users and capacity.">
    <OptionTable
      actionLabel={subscriptionBillingLabels.addNew}
      currencySymbol={controller.values.currency}
      kind="user"
      isReadOnly={controller.isReadOnly}
      rows={controller.values.userLimitOptions}
      valueHeader="PEOPLE LIMIT"
      onAdd={() => controller.setOptionDialog({ kind: "user", mode: "create", open: true })}
      onDelete={controller.deleteOption}
      onEdit={(kind, option) => controller.setOptionDialog({ kind, mode: "edit", open: true, option })}
      onSetDefault={controller.setDefaultOption}
      onView={(kind, option) => controller.setOptionDialog({ kind, mode: "view", open: true, option })}
    />
  </StepLayout>
);

export default UserLimitsStep;
