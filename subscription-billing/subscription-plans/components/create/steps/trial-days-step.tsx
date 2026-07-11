/**
 * Trial Days Step
 *
 * Captures the free-trial toggle and trial day count.
 * Values stay local to the Subscription Plan form controller.
 */
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import React from "react";
import { useTranslation } from "react-i18next";

import { Text, TextInput } from "../../../../../../../components/common/index";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../styles/SubscriptionPlans.module.css";
import type { SubscriptionPlanFormController } from "../../../types/subscriptionPlanForm.types";
import { StepLayout } from "../shared/index";

interface TrialDaysStepProps {
  controller: SubscriptionPlanFormController;
}

const TrialDaysStep: React.FC<TrialDaysStepProps> = ({ controller }) => {
  const { t } = useTranslation();
  const { isReadOnly, updateField, values } = controller;

  return (
    <StepLayout
      title={t("app.subscriptionBilling.createPlan.stepHeaders.trial-days.title")}
      subtitle={t("app.subscriptionBilling.createPlan.stepHeaders.trial-days.subtitle")}
    >
      <div className={styles.planTrialSection}>
        <div className={styles.planTrialLabel}>
          {t("app.subscriptionBilling.createPlan.trial.freeTrial")}
        </div>
        <div className={styles.planTrialControlRow}>
          <FormControlLabel
            className={styles.planTrialToggleLabel}
            control={
              <Switch
                checked={values.trialEnabled}
                disabled={isReadOnly}
                size="small"
                inputProps={{
                  "aria-label": t("app.subscriptionBilling.createPlan.trial.enableAria"),
                }}
                onChange={(event) => updateField("trialEnabled", event.target.checked)}
              />
            }
            label={t("app.subscriptionBilling.createPlan.trial.enable")}
          />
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
            <Text as="span" isBold className={styles.planTrialDaysLabel}>
              {t("app.subscriptionBilling.createPlan.trial.days")}
            </Text>
          </div>
        </div>
      </div>
    </StepLayout>
  );
};

export default TrialDaysStep;
