/**
 * useSubscriptionPlanForm
 *
 * Owns local Subscription Plan form state, step navigation, option editing,
 * and client-side step validation for create/edit/view modes.
 */
import React from "react";

import {
  getSubscriptionPlanStepRequirements,
  hasDuplicatePlanCode,
  isSubscriptionPlanInfoValid,
  isSubscriptionPlanStepValid,
  isSubscriptionPricingValid,
  SUBSCRIPTION_PLAN_STEP_ORDER,
} from "../../shared/utils/index";
import {
  createSubscriptionPlanPricingOption,
  getInitialSubscriptionPlanValues,
} from "../services/subscriptionPlanForm.service";
import type {
  SubscriptionPlanCreateProps,
  SubscriptionPlanFormController,
  SubscriptionPlanOptionDialogState,
  SubscriptionPlanOptionKind,
} from "../types/subscriptionPlanForm.types";
import type {
  SubscriptionPlanFormValues,
  SubscriptionPlanOption,
  SubscriptionPlanPricingOption,
  SubscriptionPlanStepId,
} from "../types/subscriptionPlans.types";

export const useSubscriptionPlanForm = ({
  existingPlanCodes,
  initialValue,
  mode,
  onClose,
  onSubmit,
}: SubscriptionPlanCreateProps): SubscriptionPlanFormController => {
  const [activeStep, setActiveStep] = React.useState<SubscriptionPlanStepId>("plan-info");
  const [values, setValues] = React.useState<SubscriptionPlanFormValues>(() =>
    getInitialSubscriptionPlanValues(initialValue),
  );
  const [optionDialog, setOptionDialog] = React.useState<SubscriptionPlanOptionDialogState>({
    kind: "storage",
    mode: "create",
    open: false,
  });
  const [completedSteps, setCompletedSteps] = React.useState<
    Partial<Record<SubscriptionPlanStepId, boolean>>
  >({});
  const [maxAccessibleStepIndex, setMaxAccessibleStepIndex] = React.useState(
    mode === "create" ? 0 : SUBSCRIPTION_PLAN_STEP_ORDER.length - 1,
  );
  const isReadOnly = mode === "view";

  React.useEffect(() => {
    setValues(getInitialSubscriptionPlanValues(initialValue));
    setActiveStep("plan-info");
    setCompletedSteps({});
    setMaxAccessibleStepIndex(mode === "create" ? 0 : SUBSCRIPTION_PLAN_STEP_ORDER.length - 1);
  }, [initialValue, mode]);

  const updateField = React.useCallback(
    <TKey extends keyof SubscriptionPlanFormValues>(
      key: TKey,
      value: SubscriptionPlanFormValues[TKey],
    ) => {
      setValues((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const getOptionField = React.useCallback((kind: SubscriptionPlanOptionKind) => {
    if (kind === "storage") {
      return "storageOptions";
    }

    if (kind === "user") {
      return "userLimitOptions";
    }

    return "aiCreditOptions";
  }, []);

  const planCodeExists = hasDuplicatePlanCode(values, existingPlanCodes, initialValue);
  const isPlanInfoValid = isSubscriptionPlanInfoValid(values, existingPlanCodes, initialValue);
  const isPricingValid = isSubscriptionPricingValid(values);
  const isCurrentStepValid = isSubscriptionPlanStepValid(
    activeStep,
    values,
    existingPlanCodes,
    initialValue,
  );
  const stepRequirements = getSubscriptionPlanStepRequirements(
    activeStep,
    values,
    existingPlanCodes,
    initialValue,
  );

  const isStepAccessible = React.useCallback(
    (candidateStep: SubscriptionPlanStepId) => {
      if (mode !== "create") {
        return true;
      }

      return SUBSCRIPTION_PLAN_STEP_ORDER.indexOf(candidateStep) <= maxAccessibleStepIndex;
    },
    [maxAccessibleStepIndex, mode],
  );

  const goToStep = React.useCallback(
    (candidateStep: SubscriptionPlanStepId) => {
      if (isStepAccessible(candidateStep)) {
        setActiveStep(candidateStep);
      }
    },
    [isStepAccessible],
  );

  const handleSave = React.useCallback(() => {
    if (isReadOnly) {
      onClose();
      return;
    }

    if (isPlanInfoValid) {
      onSubmit(values, initialValue?.id);
    }
  }, [initialValue?.id, isPlanInfoValid, isReadOnly, onClose, onSubmit, values]);

  const handleContinue = React.useCallback(() => {
    if (!isCurrentStepValid) {
      return;
    }

    const currentIndex = SUBSCRIPTION_PLAN_STEP_ORDER.indexOf(activeStep);
    const nextStepIndex = Math.min(currentIndex + 1, SUBSCRIPTION_PLAN_STEP_ORDER.length - 1);

    if (mode === "create") {
      setCompletedSteps((current) => ({
        ...current,
        [activeStep]: true,
      }));
      setMaxAccessibleStepIndex((current) => Math.max(current, nextStepIndex));
    }

    setActiveStep(SUBSCRIPTION_PLAN_STEP_ORDER[nextStepIndex]);
  }, [activeStep, isCurrentStepValid, mode]);

  const addOption = React.useCallback(
    (option: SubscriptionPlanOption) => {
      const field = getOptionField(optionDialog.kind);

      updateField(
        field,
        optionDialog.mode === "edit" && optionDialog.option
          ? values[field].map((item) => (item.id === optionDialog.option?.id ? option : item))
          : [...values[field], { ...option, isDefault: values[field].length === 0 }],
      );
      setOptionDialog((current) => ({
        kind: current.kind,
        mode: "create",
        open: false,
      }));
    },
    [
      getOptionField,
      optionDialog.kind,
      optionDialog.mode,
      optionDialog.option,
      updateField,
      values,
    ],
  );

  const closeOptionDialog = React.useCallback(() => {
    setOptionDialog((current) => ({
      kind: current.kind,
      mode: "create",
      open: false,
    }));
  }, []);

  const setDefaultOption = React.useCallback(
    (kind: SubscriptionPlanOptionKind, optionId: string) => {
      const field = getOptionField(kind);

      updateField(
        field,
        values[field].map((option) => ({
          ...option,
          isDefault: option.id === optionId,
        })),
      );
    },
    [getOptionField, updateField, values],
  );

  const deleteOption = React.useCallback(
    (kind: SubscriptionPlanOptionKind, optionId: string) => {
      const field = getOptionField(kind);
      const nextOptions = values[field].filter((option) => option.id !== optionId);

      updateField(
        field,
        nextOptions.some((option) => option.isDefault) || nextOptions.length === 0
          ? nextOptions
          : nextOptions.map((option, index) => ({ ...option, isDefault: index === 0 })),
      );
    },
    [getOptionField, updateField, values],
  );

  const addFeature = React.useCallback(() => {
    updateField("features", [
      ...values.features,
      { id: `feature-${Date.now()}`, label: "New plan feature" },
    ]);
  }, [updateField, values.features]);

  const removeFeature = React.useCallback(
    (id: string) => {
      updateField(
        "features",
        values.features.filter((item) => item.id !== id),
      );
    },
    [updateField, values.features],
  );

  const reorderFeatures = React.useCallback(
    (sourceIndex: number, targetIndex: number) => {
      if (sourceIndex === targetIndex) {
        return;
      }

      const nextFeatures = [...values.features];
      const [movedFeature] = nextFeatures.splice(sourceIndex, 1);

      if (!movedFeature) {
        return;
      }

      nextFeatures.splice(targetIndex, 0, movedFeature);
      updateField("features", nextFeatures);
    },
    [updateField, values.features],
  );

  const updateFeature = React.useCallback(
    (id: string, label: string) => {
      updateField(
        "features",
        values.features.map((item) => (item.id === id ? { ...item, label } : item)),
      );
    },
    [updateField, values.features],
  );

  const addPricingOption = React.useCallback(() => {
    updateField("pricingOptions", [
      ...values.pricingOptions,
      createSubscriptionPlanPricingOption(),
    ]);
  }, [updateField, values.pricingOptions]);

  const deletePricingOption = React.useCallback(
    (pricingOptionId: string) => {
      updateField(
        "pricingOptions",
        values.pricingOptions.filter((pricingOption) => pricingOption.id !== pricingOptionId),
      );
    },
    [updateField, values.pricingOptions],
  );

  const updatePricingOption = React.useCallback(
    <TKey extends keyof Omit<SubscriptionPlanPricingOption, "id">>(
      pricingOptionId: string,
      key: TKey,
      value: SubscriptionPlanPricingOption[TKey],
    ) => {
      setValues((current) => ({
        ...current,
        pricingOptions: current.pricingOptions.map((pricingOption) =>
          pricingOption.id === pricingOptionId ? { ...pricingOption, [key]: value } : pricingOption,
        ),
      }));
    },
    [],
  );

  return {
    activeStep,
    addFeature,
    addOption,
    addPricingOption,
    closeOptionDialog,
    completedSteps,
    deleteOption,
    deletePricingOption,
    existingPlanCodes,
    handleContinue,
    handleSave,
    initialValue,
    isCurrentStepValid,
    isPlanInfoValid,
    isPricingValid,
    isReadOnly,
    isStepAccessible,
    mode,
    optionDialog,
    planCodeExists,
    removeFeature,
    reorderFeatures,
    setActiveStep: goToStep,
    setOptionDialog,
    setDefaultOption,
    stepRequirements,
    updateFeature,
    updateField,
    updatePricingOption,
    values,
  };
};
