import React from "react";

import type { SubscriptionPlanFormController } from "../../../../../types/subscriptionPlanForm.types";
import { subscriptionBillingLabels } from "../../../../../utils";
import { OptionTable, StepLayout } from "../../shared";

interface StorageStepProps {
  controller: SubscriptionPlanFormController;
}

const StorageStep: React.FC<StorageStepProps> = ({ controller }) => (
  <StepLayout
    title="Storage Configuration"
    subtitle="Define selectable storage options of plan."
  >
    <OptionTable
      actionLabel={subscriptionBillingLabels.addNew}
      currencySymbol={controller.values.currency}
      kind="storage"
      isReadOnly={controller.isReadOnly}
      rows={controller.values.storageOptions}
      valueHeader="STORAGE (GB)"
      onAdd={() => controller.setOptionDialog({ kind: "storage", mode: "create", open: true })}
      onDelete={controller.deleteOption}
      onEdit={(kind, option) => controller.setOptionDialog({ kind, mode: "edit", open: true, option })}
      onSetDefault={controller.setDefaultOption}
      onView={(kind, option) => controller.setOptionDialog({ kind, mode: "view", open: true, option })}
    />
  </StepLayout>
);

export default StorageStep;
