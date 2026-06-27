import MenuItem from "@mui/material/MenuItem";
import React from "react";

import { TextInput } from "../../../../../../../../components/common";
import moduleStyles from "../../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlanFormValues } from "../../../../../types/subscriptionBilling.types";
import type { SubscriptionPlanFormController } from "../../../../../types/subscriptionPlanForm.types";
import {
  subscriptionBillingStatusOptions,
  subscriptionPlanInfoPlaceholders,
  subscriptionPlanInstituteTypeOptions,
  subscriptionPlanSubtypeOptions,
  toPlanCode,
} from "../../../../../utils";
import { FieldLabel, StepLayout } from "../../shared";

interface PlanInfoStepProps {
  controller: SubscriptionPlanFormController;
}

const PlanInfoStep: React.FC<PlanInfoStepProps> = ({ controller }) => {
  const { isReadOnly, planCodeExists, updateField, values } = controller;

  return (
    <StepLayout title="Plan Info" subtitle="Basic plan details and status">
      <div className={moduleStyles.fields}>
        <div className={moduleStyles.fieldRow}>
        <div className={moduleStyles.field}>
          <FieldLabel required>Plan Name</FieldLabel>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            value={values.planName}
            size="small"
            margin="none"
            placeholder={subscriptionPlanInfoPlaceholders.planName}
            disabled={isReadOnly}
            onChange={(event) => {
              const nextName = event.target.value;
              updateField("planName", nextName);
              updateField("planCode", toPlanCode(nextName));
            }}
          />
        </div>
        <div className={moduleStyles.field}>
          <FieldLabel>Plan Code</FieldLabel>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            value={values.planCode}
            size="small"
            margin="none"
            placeholder={subscriptionPlanInfoPlaceholders.planCode}
            disabled={isReadOnly}
            error={planCodeExists}
            helperText={
              planCodeExists
                ? subscriptionPlanInfoPlaceholders.planCodeUniqueError
                : subscriptionPlanInfoPlaceholders.planCodeHelper
            }
            onChange={(event) => updateField("planCode", toPlanCode(event.target.value))}
          />
        </div>
        </div>
        <div className={moduleStyles.fieldRow}>
        <div className={moduleStyles.field}>
          <FieldLabel required>Institute Type</FieldLabel>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            select
            value={values.type}
            size="small"
            margin="none"
            disabled={isReadOnly}
            onChange={(event) => updateField("type", event.target.value)}
          >
            {subscriptionPlanInstituteTypeOptions.map((option) => (
              <MenuItem key={option.value || "empty"} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextInput>
        </div>
        <div className={moduleStyles.field}>
          <FieldLabel required>Sub Type</FieldLabel>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            select
            value={values.subtype}
            size="small"
            margin="none"
            disabled={isReadOnly}
            onChange={(event) => updateField("subtype", event.target.value)}
          >
            {subscriptionPlanSubtypeOptions.map((option) => (
              <MenuItem key={option.value || "empty"} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextInput>
        </div>
        </div>
        <div className={moduleStyles.fieldRow}>
        <div className={moduleStyles.field}>
          <FieldLabel required>Institute Count</FieldLabel>
          <TextInput
            label=""
            type="number"
            className={moduleStyles.textInput}
            value={values.instituteCount}
            size="small"
            margin="none"
            placeholder={subscriptionPlanInfoPlaceholders.instituteCount}
            disabled={isReadOnly}
            inputProps={{ min: 0, step: 1 }}
            onChange={(event) => updateField("instituteCount", event.target.value)}
          />
        </div>
        <div className={moduleStyles.field}>
          <FieldLabel required>Status</FieldLabel>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            select
            value={values.status}
            size="small"
            margin="none"
            disabled={isReadOnly}
            onChange={(event) =>
              updateField("status", event.target.value as SubscriptionPlanFormValues["status"])
            }
          >
            {subscriptionBillingStatusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextInput>
        </div>
        </div>
        <div className={`${moduleStyles.field} ${moduleStyles.fieldFull}`.trim()}>
          <FieldLabel>Short Description</FieldLabel>
          <textarea
            className={styles.planTextarea}
            value={values.description}
            placeholder={subscriptionPlanInfoPlaceholders.description}
            disabled={isReadOnly}
            onChange={(event) => updateField("description", event.target.value)}
          />
        </div>
      </div>
    </StepLayout>
  );
};

export default PlanInfoStep;
