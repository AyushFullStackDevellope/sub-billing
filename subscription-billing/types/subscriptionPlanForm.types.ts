import type React from "react";

import type {
  SubscriptionBillingModalMode,
  SubscriptionPlan,
  SubscriptionPlanFormValues,
  SubscriptionPlanOption,
  SubscriptionPlanPricingOption,
  SubscriptionPlanStepId,
} from "./subscriptionBilling.types";

export type SubscriptionPlanOptionKind = "storage" | "user" | "ai";

export interface SubscriptionPlanOptionDialogState {
  kind: SubscriptionPlanOptionKind;
  open: boolean;
  option?: SubscriptionPlanOption;
  mode?: "create" | "edit" | "view";
}

export interface SubscriptionPlanStepMeta {
  id: SubscriptionPlanStepId;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  required?: boolean;
}

export interface SubscriptionPlanCreateProps {
  existingPlanCodes: string[];
  initialValue?: SubscriptionPlan | null;
  mode: SubscriptionBillingModalMode;
  onClose: () => void;
  onSubmit: (values: SubscriptionPlanFormValues, id?: string) => void;
}

export interface SubscriptionPlanFormController {
  activeStep: SubscriptionPlanStepId;
  addFeature: () => void;
  addOption: (option: SubscriptionPlanOption) => void;
  addPricingOption: () => void;
  closeOptionDialog: () => void;
  deleteOption: (kind: SubscriptionPlanOptionKind, optionId: string) => void;
  deletePricingOption: (pricingOptionId: string) => void;
  existingPlanCodes: string[];
  handleContinue: () => void;
  handleSave: () => void;
  initialValue?: SubscriptionPlan | null;
  isCurrentStepValid: boolean;
  isPlanInfoValid: boolean;
  isPricingValid: boolean;
  isReadOnly: boolean;
  isStepAccessible: (step: SubscriptionPlanStepId) => boolean;
  mode: SubscriptionBillingModalMode;
  optionDialog: SubscriptionPlanOptionDialogState;
  planCodeExists: boolean;
  stepRequirements: string[];
  removeFeature: (id: string) => void;
  reorderFeatures: (sourceIndex: number, targetIndex: number) => void;
  setActiveStep: (step: SubscriptionPlanStepId) => void;
  setOptionDialog: React.Dispatch<React.SetStateAction<SubscriptionPlanOptionDialogState>>;
  setDefaultOption: (kind: SubscriptionPlanOptionKind, optionId: string) => void;
  updateFeature: (id: string, label: string) => void;
  updateField: <TKey extends keyof SubscriptionPlanFormValues>(
    key: TKey,
    value: SubscriptionPlanFormValues[TKey],
  ) => void;
  updatePricingOption: <TKey extends keyof Omit<SubscriptionPlanPricingOption, "id">>(
    pricingOptionId: string,
    key: TKey,
    value: SubscriptionPlanPricingOption[TKey],
  ) => void;
  values: SubscriptionPlanFormValues;
}
