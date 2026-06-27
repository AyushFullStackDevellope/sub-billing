import Switch from "@mui/material/Switch";
import React from "react";

import { TextInput } from "../../../../../../../../components/common";
import moduleStyles from "../../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlanFormController } from "../../../../../types/subscriptionPlanForm.types";
import { StepLayout } from "../../shared";

interface TrialDaysStepProps {
  controller: SubscriptionPlanFormController;
}

const TrialDaysStep: React.FC<TrialDaysStepProps> = ({ controller }) => {
  const { isReadOnly, updateField, values } = controller;

  return (
    <StepLayout title="Trial Days" subtitle="Set Trial period">
      <div className={styles.planTrialSection}>
        <div className={styles.planTrialLabel}>Free Trial</div>
        <div className={styles.planTrialControlRow}>
          <label className={styles.planTrialToggleLabel}>
            <Switch
              checked={values.trialEnabled}
              disabled={isReadOnly}
              size="small"
              inputProps={{ "aria-label": "Enable free trial" }}
              onChange={(event) => updateField("trialEnabled", event.target.checked)}
            />
            <span>Enable Free Trial</span>
          </label>
          <div className={styles.planTrialDaysControl}>
            <TextInput
              label=""
              type="number"
              className={`${moduleStyles.textInput} ${styles.planTrialDaysInput}`.trim()}
              value={values.trialDays}
              size="small"
              margin="none"
              disabled={isReadOnly || !values.trialEnabled}
              inputProps={{ min: 0, step: 1 }}
              onChange={(event) => updateField("trialDays", event.target.value)}
            />
            <span>Days</span>
          </div>
        </div>
      </div>
    </StepLayout>
  );
};

export default TrialDaysStep;
