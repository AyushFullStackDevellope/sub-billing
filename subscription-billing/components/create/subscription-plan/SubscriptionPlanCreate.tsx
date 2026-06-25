import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import {
  GripVertical,
  MoreVertical,
  Trash2,
  X,
} from "lucide-react";
import React from "react";

import { Text, TextInput } from "../../../../../../components/common";
import { themeColors } from "../../../../../../theme";
import styles from "../../../styles/SubscriptionBilling.module.css";
import type {
  SubscriptionBillingModalMode,
  SubscriptionPlan,
  SubscriptionPlanFormValues,
  SubscriptionPlanOption,
  SubscriptionPlanStepId,
} from "../../../types/subscriptionBilling.types";
import { SUBSCRIPTION_PLAN_CREATE_STEPS, SUBSCRIPTION_PLAN_STEP_ORDER } from "./steps";
import SubscriptionPlanFormShell from "./SubscriptionPlanFormShell";

interface SubscriptionPlanCreateProps {
  existingPlanCodes: string[];
  initialValue?: SubscriptionPlan | null;
  mode: SubscriptionBillingModalMode;
  onClose: () => void;
  onSubmit: (values: SubscriptionPlanFormValues, id?: string) => void;
}

type OptionKind = "storage" | "user" | "ai";

interface OptionDialogState {
  kind: OptionKind;
  open: boolean;
}

const metadataValue = "{ scope:global, platform:web, type:read, critical:false }";

const createOption = (
  value: string,
  extraPrice: string,
  displayLabel: string,
  isDefault = false,
): SubscriptionPlanOption => ({
  id: `${value}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  displayLabel,
  extraPrice,
  isDefault,
  metadata: metadataValue,
  value,
});

const defaultStorageOptions = [
  createOption("15", "0", "15 GB (Included)", true),
  createOption("30", "1000", "30 GB"),
  createOption("50", "2000", "50 GB"),
  createOption("100", "3000", "100 GB"),
];

const defaultUserLimitOptions = [
  createOption("1000", "0", "1000 People", true),
  createOption("2000", "1000", "2000 People"),
  createOption("5000", "2000", "5000 People"),
];

const defaultAiCreditOptions = [
  createOption("5000", "0", "5000 AI Credits", true),
  createOption("10000", "1000", "10000 AI Credits"),
  createOption("25000", "2500", "25000 AI Credits"),
];

const toCode = (value: string) =>
  value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const centsToInput = (value?: number) => (value ? String(value / 100) : "");

const statusToForm = (status: SubscriptionPlan["status"]): SubscriptionPlanFormValues["status"] =>
  status === "inactive" || status === "archived" || status === "expired" ? "Inactive" : "Active";

const getInitialValues = (plan?: SubscriptionPlan | null): SubscriptionPlanFormValues => ({
  aiCreditOptions: plan?.aiCreditOptions ?? defaultAiCreditOptions,
  billingCycle: "monthly",
  country: plan?.country ?? "India",
  currency: plan?.currency === "INR" ? "₹" : plan?.currency ?? "₹",
  description: plan?.description ?? "",
  features:
    plan?.features?.map((feature, index) => ({ id: `feature-${index}-${feature}`, label: feature })) ??
    [
      { id: "feature-storage", label: "15 GB Storage" },
      { id: "feature-people", label: "1000 People Limit" },
      { id: "feature-students", label: "Up to 1,000 students" },
      { id: "feature-support", label: "Priority customer support" },
    ],
  halfYearlyPrice: centsToInput(plan?.halfYearlyPriceCents) || "2990",
  instituteCount: plan?.instituteLimit ? String(plan.instituteLimit) : "",
  monthlyPrice: centsToInput(plan?.monthlyPriceCents) || "990",
  planCode: plan?.planCode ?? toCode(plan?.name ?? ""),
  planName: plan?.name ?? "",
  quarterlyPrice: centsToInput(plan?.quarterlyPriceCents) || "1190",
  status: plan ? statusToForm(plan.status) : "Active",
  storageOptions: plan?.storageOptions ?? defaultStorageOptions,
  subtype: plan?.subtype ?? "",
  trialDays: plan?.trialDays ? String(plan.trialDays) : "15",
  trialEnabled: (plan?.trialDays ?? 15) > 0,
  type: plan?.type ?? "",
  userLimitOptions: plan?.userLimitOptions ?? defaultUserLimitOptions,
  yearlyPrice: centsToInput(plan?.yearlyPriceCents) || "4990",
});

const FieldLabel = ({ children, required = false }: { children: string; required?: boolean }) => (
  <label className={styles.planFieldLabel}>
    {children}
    {required ? <span className={styles.required}>*</span> : null}
  </label>
);

const OptionTable = ({
  actionLabel,
  heading,
  isReadOnly,
  rows,
  valueHeader,
  onAdd,
}: {
  actionLabel: string;
  heading: string;
  isReadOnly: boolean;
  rows: SubscriptionPlanOption[];
  valueHeader: string;
  onAdd: () => void;
}) => (
  <>
    <div className={styles.planOptionTableWrap}>
      <table className={styles.planOptionTable}>
        <thead>
          <tr>
            <th>DEFAULT</th>
            <th>{valueHeader}</th>
            <th>EXTRA PRICE</th>
            <th>DISPLAY LABEL</th>
            <th>META DATA</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <span
                  className={`${styles.planToggle} ${row.isDefault ? styles.planToggleActive : ""}`.trim()}
                />
              </td>
              <td>{row.value}</td>
              <td>{row.extraPrice === "0" ? "0" : `₹${row.extraPrice}`}</td>
              <td>{row.displayLabel}</td>
              <td className={styles.planMetadata}>{row.metadata}</td>
              <td>
                <button type="button" className={styles.planRowActionButton} aria-label={`${heading} actions`}>
                  <MoreVertical size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {!isReadOnly ? (
      <div className={styles.planAddRow}>
        <button type="button" className={styles.planOutlineButton} onClick={onAdd}>
          + {actionLabel}
        </button>
      </div>
    ) : null}
  </>
);

const OptionDialog = ({
  state,
  onClose,
  onSave,
}: {
  state: OptionDialogState;
  onClose: () => void;
  onSave: (option: SubscriptionPlanOption) => void;
}) => {
  const [value, setValue] = React.useState("");
  const [extraPrice, setExtraPrice] = React.useState("");
  const [displayLabel, setDisplayLabel] = React.useState("");
  const [metadata, setMetadata] = React.useState("");

  React.useEffect(() => {
    if (state.open) {
      setValue("");
      setExtraPrice("");
      setDisplayLabel("");
      setMetadata("");
    }
  }, [state.open]);

  const titleByKind = {
    ai: "Add New AI Credit",
    storage: "Add New Storage Option",
    user: "Add New User Limit",
  };
  const labelByKind = {
    ai: "AI Credit",
    storage: "Storage",
    user: "People Limit",
  };
  const placeholderByKind = {
    ai: "Enter AI credit",
    storage: "Enter storage",
    user: "Enter people limit",
  };
  const isDisabled = !value.trim() || !extraPrice.trim();

  return (
    <Dialog
      open={state.open}
      onClose={onClose}
      fullWidth
      maxWidth={false}
      PaperProps={{ className: styles.planSmallDialogPaper }}
    >
      <DialogTitle className={styles.dialogHeader}>
        <Text isBold color={themeColors.inverseText}>
          {titleByKind[state.kind]}
        </Text>
        <button type="button" className={styles.dialogCloseButton} onClick={onClose}>
          <X size={18} />
        </button>
      </DialogTitle>
      <DialogContent className={styles.dialogContent}>
        <div className={styles.planDialogGrid}>
          <div className={styles.planFieldFull}>
            <FieldLabel required>{labelByKind[state.kind]}</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={value}
              size="small"
              margin="none"
              placeholder={placeholderByKind[state.kind]}
              onChange={(event) => setValue(event.target.value)}
            />
          </div>
          <div>
            <FieldLabel required>Extra Price</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={extraPrice}
              size="small"
              margin="none"
              placeholder="Enter extra price"
              onChange={(event) => setExtraPrice(event.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div>
            <FieldLabel>Display Label</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={displayLabel}
              size="small"
              margin="none"
              placeholder="Enter display label"
              onChange={(event) => setDisplayLabel(event.target.value)}
            />
          </div>
          <div className={styles.planFieldFull}>
            <FieldLabel>Meta Data</FieldLabel>
            <textarea
              className={styles.planTextarea}
              value={metadata}
              placeholder="Add meta data"
              onChange={(event) => setMetadata(event.target.value)}
            />
          </div>
        </div>
        <div className={styles.dialogActions}>
          <button
            type="button"
            className={styles.planPrimaryButton}
            disabled={isDisabled}
            onClick={() =>
              onSave({
                id: `${state.kind}-${Date.now()}`,
                displayLabel: displayLabel.trim() || value.trim(),
                extraPrice: extraPrice.trim(),
                isDefault: false,
                metadata: metadata.trim() || metadataValue,
                value: value.trim(),
              })
            }
          >
            Save
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const SubscriptionPlanCreate: React.FC<SubscriptionPlanCreateProps> = ({
  existingPlanCodes,
  initialValue,
  mode,
  onClose,
  onSubmit,
}) => {
  const [activeStep, setActiveStep] = React.useState<SubscriptionPlanStepId>("plan-info");
  const [values, setValues] = React.useState<SubscriptionPlanFormValues>(() =>
    getInitialValues(initialValue),
  );
  const [optionDialog, setOptionDialog] = React.useState<OptionDialogState>({
    kind: "storage",
    open: false,
  });
  const isReadOnly = mode === "view";

  React.useEffect(() => {
    setValues(getInitialValues(initialValue));
    setActiveStep("plan-info");
  }, [initialValue, mode]);

  const updateField = <TKey extends keyof SubscriptionPlanFormValues>(
    key: TKey,
    value: SubscriptionPlanFormValues[TKey],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const planCodeExists = existingPlanCodes
    .map((code) => code.toLowerCase())
    .filter((code) => code !== (initialValue?.planCode ?? "").toLowerCase())
    .includes(values.planCode.trim().toLowerCase());

  const isPlanInfoValid =
    Boolean(values.planName.trim()) &&
    Boolean(values.planCode.trim()) &&
    Boolean(values.type.trim()) &&
    Boolean(values.subtype.trim()) &&
    Boolean(values.instituteCount.trim()) &&
    Boolean(values.status.trim()) &&
    !planCodeExists;

  const isPricingValid =
    Boolean(values.country.trim()) &&
    Boolean(values.currency.trim()) &&
    Boolean(values.monthlyPrice.trim()) &&
    Boolean(values.yearlyPrice.trim()) &&
    Boolean(values.quarterlyPrice.trim()) &&
    Boolean(values.halfYearlyPrice.trim());

  const isCurrentStepValid =
    activeStep === "plan-info" ? isPlanInfoValid : activeStep === "pricing" ? isPricingValid : true;

  const handleSave = () => {
    if (isReadOnly) {
      onClose();
      return;
    }

    if (isPlanInfoValid) {
      onSubmit(values, initialValue?.id);
    }
  };

  const handleContinue = () => {
    if (!isCurrentStepValid) {
      return;
    }

    const currentIndex = SUBSCRIPTION_PLAN_STEP_ORDER.indexOf(activeStep);
    setActiveStep(
      SUBSCRIPTION_PLAN_STEP_ORDER[
        Math.min(currentIndex + 1, SUBSCRIPTION_PLAN_STEP_ORDER.length - 1)
      ],
    );
  };

  const addOption = (option: SubscriptionPlanOption) => {
    if (optionDialog.kind === "storage") {
      updateField("storageOptions", [...values.storageOptions, option]);
    } else if (optionDialog.kind === "user") {
      updateField("userLimitOptions", [...values.userLimitOptions, option]);
    } else {
      updateField("aiCreditOptions", [...values.aiCreditOptions, option]);
    }
    setOptionDialog((current) => ({ ...current, open: false }));
  };

  const renderStepContent = () => {
    if (activeStep === "plan-info") {
      return (
        <div className={styles.planSectionStack}>
          <div className={styles.planSectionHeader}>
            <Text isBold className={styles.planSectionTitle}>
              Plan Info
            </Text>
            <Text className={styles.planSectionSubtitle}>Basic plan details and status</Text>
          </div>
          <div className={styles.planFormGrid}>
            <div>
              <FieldLabel required>Plan Name</FieldLabel>
              <TextInput
                label=""
                className={styles.textInput}
                value={values.planName}
                size="small"
                margin="none"
                placeholder="e.g, Basics, Pro, Enterprise"
                disabled={isReadOnly}
                onChange={(event) => {
                  const nextName = event.target.value;
                  updateField("planName", nextName);
                  updateField("planCode", toCode(nextName));
                }}
              />
            </div>
            <div>
              <FieldLabel>Plan Code</FieldLabel>
              <TextInput
                label=""
                className={styles.textInput}
                value={values.planCode}
                size="small"
                margin="none"
                placeholder="PLAN_CODE"
                disabled={isReadOnly}
                error={planCodeExists}
                helperText={planCodeExists ? "Plan code must be unique" : "Auto-generated from plan name"}
                onChange={(event) => updateField("planCode", toCode(event.target.value))}
              />
            </div>
            <div>
              <FieldLabel required>Institute Type</FieldLabel>
              <TextInput
                label=""
                className={styles.textInput}
                select
                value={values.type}
                size="small"
                margin="none"
                disabled={isReadOnly}
                onChange={(event) => updateField("type", event.target.value)}
              >
                <MenuItem value="">Select institute type</MenuItem>
                <MenuItem value="School">School</MenuItem>
                <MenuItem value="College">College</MenuItem>
                <MenuItem value="Institute">Institute</MenuItem>
                <MenuItem value="University">University</MenuItem>
              </TextInput>
            </div>
            <div>
              <FieldLabel required>Sub Type</FieldLabel>
              <TextInput
                label=""
                className={styles.textInput}
                select
                value={values.subtype}
                size="small"
                margin="none"
                disabled={isReadOnly}
                onChange={(event) => updateField("subtype", event.target.value)}
              >
                <MenuItem value="">Select institute sub type</MenuItem>
                <MenuItem value="General School">General School</MenuItem>
                <MenuItem value="Engineering College">Engineering College</MenuItem>
                <MenuItem value="Degree College">Degree College</MenuItem>
                <MenuItem value="Coaching Institute">Coaching Institute</MenuItem>
              </TextInput>
            </div>
            <div className={styles.planFieldFull}>
              <FieldLabel required>Institute Count</FieldLabel>
              <TextInput
                label=""
                type="number"
                className={styles.textInput}
                value={values.instituteCount}
                size="small"
                margin="none"
                placeholder="Enter institute count"
                disabled={isReadOnly}
                inputProps={{ min: 0, step: 1 }}
                onChange={(event) => updateField("instituteCount", event.target.value)}
              />
            </div>
            <div className={styles.planFieldFull}>
              <FieldLabel>Short Description</FieldLabel>
              <textarea
                className={styles.planTextarea}
                value={values.description}
                placeholder="Short description of the plan"
                disabled={isReadOnly}
                onChange={(event) => updateField("description", event.target.value)}
              />
            </div>
            <div className={styles.planFieldFull}>
              <FieldLabel required>Status</FieldLabel>
              <TextInput
                label=""
                className={styles.textInput}
                select
                value={values.status}
                size="small"
                margin="none"
                disabled={isReadOnly}
                onChange={(event) =>
                  updateField("status", event.target.value as SubscriptionPlanFormValues["status"])
                }
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextInput>
            </div>
          </div>
        </div>
      );
    }

    if (activeStep === "pricing") {
      return (
        <div className={styles.planSectionStack}>
          <div className={styles.planSectionHeader}>
            <Text isBold className={styles.planSectionTitle}>
              Pricing
            </Text>
            <Text className={styles.planSectionSubtitle}>Base price</Text>
          </div>
          <div className={styles.planPricingPanel}>
            <div className={styles.planFormGrid}>
              <div>
                <FieldLabel required>Country</FieldLabel>
                <TextInput
                  label=""
                  className={styles.textInput}
                  select
                  value={values.country}
                  size="small"
                  margin="none"
                  disabled={isReadOnly}
                  onChange={(event) => updateField("country", event.target.value)}
                >
                  <MenuItem value="India">India</MenuItem>
                  <MenuItem value="United States">United States</MenuItem>
                  <MenuItem value="United Kingdom">United Kingdom</MenuItem>
                </TextInput>
              </div>
              <div>
                <FieldLabel required>Currency</FieldLabel>
                <TextInput
                  label=""
                  className={styles.textInput}
                  value={values.currency}
                  size="small"
                  margin="none"
                  disabled={isReadOnly}
                  onChange={(event) => updateField("currency", event.target.value)}
                />
              </div>
              {[
                ["monthlyPrice", "Base Price (Monthly)"],
                ["yearlyPrice", "Base Price (Yearly)"],
                ["quarterlyPrice", "Base Price (Quarterly)"],
                ["halfYearlyPrice", "Base Price (Half Yearly)"],
              ].map(([key, label]) => (
                <div key={key}>
                  <FieldLabel>{label}</FieldLabel>
                  <TextInput
                    label=""
                    type="number"
                    className={styles.textInput}
                    value={values[key as keyof SubscriptionPlanFormValues] as string}
                    size="small"
                    margin="none"
                    disabled={isReadOnly}
                    inputProps={{ min: 0, step: 1 }}
                    onChange={(event) =>
                      updateField(
                        key as keyof SubscriptionPlanFormValues,
                        event.target.value as never,
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>
          {!isReadOnly ? (
            <div className={styles.planAddRow}>
              <button type="button" className={styles.planOutlineButton}>
                + Add New
              </button>
            </div>
          ) : null}
        </div>
      );
    }

    if (activeStep === "storage") {
      return (
        <div className={styles.planSectionStack}>
          <div className={styles.planSectionHeader}>
            <Text isBold className={styles.planSectionTitle}>
              Storage Configuration
            </Text>
            <Text className={styles.planSectionSubtitle}>
              Define selectable storage options of plan.
            </Text>
          </div>
          <OptionTable
            actionLabel="Add New"
            heading="Storage"
            isReadOnly={isReadOnly}
            rows={values.storageOptions}
            valueHeader="STORAGE (GB)"
            onAdd={() => setOptionDialog({ kind: "storage", open: true })}
          />
        </div>
      );
    }

    if (activeStep === "user-limits") {
      return (
        <div className={styles.planSectionStack}>
          <div className={styles.planSectionHeader}>
            <Text isBold className={styles.planSectionTitle}>
              User Limits
            </Text>
            <Text className={styles.planSectionSubtitle}>Configure limits for users and capacity.</Text>
          </div>
          <OptionTable
            actionLabel="Add New"
            heading="User limit"
            isReadOnly={isReadOnly}
            rows={values.userLimitOptions}
            valueHeader="PEOPLE LIMIT"
            onAdd={() => setOptionDialog({ kind: "user", open: true })}
          />
        </div>
      );
    }

    if (activeStep === "ai-credits") {
      return (
        <div className={styles.planSectionStack}>
          <div className={styles.planSectionHeader}>
            <Text isBold className={styles.planSectionTitle}>
              AI Credits
            </Text>
            <Text className={styles.planSectionSubtitle}>Configure AI credit options.</Text>
          </div>
          <OptionTable
            actionLabel="Add New"
            heading="AI credit"
            isReadOnly={isReadOnly}
            rows={values.aiCreditOptions}
            valueHeader="AI CREDITS"
            onAdd={() => setOptionDialog({ kind: "ai", open: true })}
          />
        </div>
      );
    }

    if (activeStep === "trial-days") {
      return (
        <div className={styles.planSectionStack}>
          <div className={styles.planSectionHeader}>
            <Text isBold className={styles.planSectionTitle}>
              Trial Days
            </Text>
            <Text className={styles.planSectionSubtitle}>Set discounts and trial period</Text>
          </div>
          <div className={styles.planTrialPanel}>
            <label className={styles.planCheckRow}>
              <input
                type="checkbox"
                checked={values.trialEnabled}
                disabled={isReadOnly}
                onChange={(event) => updateField("trialEnabled", event.target.checked)}
              />
              <span>Enable Free Trial</span>
            </label>
            <div>
              <FieldLabel>Trial Days</FieldLabel>
              <TextInput
                label=""
                type="number"
                className={styles.textInput}
                value={values.trialDays}
                size="small"
                margin="none"
                disabled={isReadOnly || !values.trialEnabled}
                inputProps={{ min: 0, step: 1 }}
                onChange={(event) => updateField("trialDays", event.target.value)}
              />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={styles.planSectionStack}>
        <div className={styles.planSectionHeader}>
          <Text isBold className={styles.planSectionTitle}>
            Plan Features
          </Text>
          <Text className={styles.planSectionSubtitle}>Manage plan features</Text>
        </div>
        <div className={styles.planFeatureList}>
          {values.features.map((feature) => (
            <div key={feature.id} className={styles.planFeatureRow}>
              <input
                className={styles.planFeatureInput}
                value={feature.label}
                disabled={isReadOnly}
                onChange={(event) =>
                  updateField(
                    "features",
                    values.features.map((item) =>
                      item.id === feature.id ? { ...item, label: event.target.value } : item,
                    ),
                  )
                }
              />
              {!isReadOnly ? (
                <button
                  type="button"
                  className={styles.planDeleteButton}
                  aria-label="Delete feature"
                  onClick={() =>
                    updateField(
                      "features",
                      values.features.filter((item) => item.id !== feature.id),
                    )
                  }
                >
                  <Trash2 size={18} />
                </button>
              ) : null}
              <GripVertical size={20} className={styles.planDragIcon} />
            </div>
          ))}
        </div>
        {!isReadOnly ? (
          <div className={styles.planAddRow}>
            <button
              type="button"
              className={styles.planOutlineButton}
              onClick={() =>
                updateField("features", [
                  ...values.features,
                  { id: `feature-${Date.now()}`, label: "New plan feature" },
                ])
              }
            >
              + Add New
            </button>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <>
      <SubscriptionPlanFormShell
        activeStep={activeStep}
        isSaveDisabled={!isPlanInfoValid}
        mode={mode}
        steps={SUBSCRIPTION_PLAN_CREATE_STEPS}
        onClose={onClose}
        onSave={handleSave}
        onStepChange={setActiveStep}
      >
        {renderStepContent()}
        <div className={styles.planContinueRow}>
          <button
            type="button"
            className={styles.planPrimaryButton}
            disabled={isReadOnly || !isCurrentStepValid}
            onClick={handleContinue}
          >
            Save & Continue →
          </button>
        </div>
      </SubscriptionPlanFormShell>
      <OptionDialog
        state={optionDialog}
        onClose={() => setOptionDialog((current) => ({ ...current, open: false }))}
        onSave={addOption}
      />
    </>
  );
};

export default SubscriptionPlanCreate;
