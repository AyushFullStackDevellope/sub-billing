/**
 * Plan Info Step
 *
 * Captures required plan identity, count, and status.
 */
import MenuItem from "@mui/material/MenuItem";
import React from "react";
import { useTranslation } from "react-i18next";

import { Text, TextInput } from "../../../../../../../components/common/index";
import { useModuleSetupOptions } from "../../../../../modules/hooks/index";
import { getCachedInstituteOptionDetails } from "../../../../../modules/services/index";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import { getSubscriptionBillingStatusOptions, toPlanCode } from "../../../../shared/utils/index";
import styles from "../../../styles/SubscriptionPlans.module.css";
import type { SubscriptionPlanFormController } from "../../../types/subscriptionPlanForm.types";
import type { SubscriptionPlanFormValues } from "../../../types/subscriptionPlans.types";
import { StepLayout } from "../shared/index";

interface PlanInfoStepProps {
  controller: SubscriptionPlanFormController;
}

const PlanInfoStep: React.FC<PlanInfoStepProps> = ({ controller }) => {
  const { t } = useTranslation();
  const { isReadOnly, planCodeExists, updateField, values } = controller;
  const statusOptions = getSubscriptionBillingStatusOptions(t);
  const { ensureInstituteSubtypeOptions, instituteTypeOptions } = useModuleSetupOptions();
  const optionDetails = getCachedInstituteOptionDetails();

  React.useEffect(() => {
    void ensureInstituteSubtypeOptions();
  }, [ensureInstituteSubtypeOptions]);

  const normalizedType = values.type.trim().toLowerCase();
  const selectedTypeValue =
    instituteTypeOptions.find(
      (option) =>
        option.value === values.type ||
        option.label === values.type ||
        option.label.trim().toLowerCase() === normalizedType ||
        optionDetails.typeIdByValue[option.value] === values.type,
    )?.value ?? values.type;
  const selectedTypeId =
    optionDetails.typeIdByValue[selectedTypeValue] || (values.type ? values.type : "");
  const subtypeOptions = React.useMemo(
    () => (selectedTypeId ? (optionDetails.subtypeOptionsByTypeId[selectedTypeId] ?? []) : []),
    [optionDetails.subtypeOptionsByTypeId, selectedTypeId],
  );
  const normalizedSubtype = values.subtype.trim().toLowerCase();
  const selectedSubtypeOption = subtypeOptions.find(
    (option) =>
      option.value === values.subtype ||
      option.label === values.subtype ||
      option.label.trim().toLowerCase() === normalizedSubtype ||
      optionDetails.subtypeIdByValue[option.value] === values.subtype,
  );
  const selectedSubtypeValue = selectedSubtypeOption?.value ?? "";

  React.useEffect(() => {
    if (
      !values.subtype ||
      !selectedTypeId ||
      Object.keys(optionDetails.subtypeIdByValue).length === 0
    ) {
      return;
    }

    const hasSelectedSubtype = subtypeOptions.some(
      (option) =>
        option.value === values.subtype ||
        option.label === values.subtype ||
        option.label.trim().toLowerCase() === normalizedSubtype ||
        optionDetails.subtypeIdByValue[option.value] === values.subtype,
    );

    if (!hasSelectedSubtype) {
      updateField("subtype", "");
    }
  }, [
    normalizedSubtype,
    optionDetails.subtypeIdByValue,
    selectedTypeId,
    subtypeOptions,
    updateField,
    values.subtype,
  ]);

  return (
    <StepLayout
      title={t("app.subscriptionBilling.createPlan.stepHeaders.plan-info.title")}
      subtitle={t("app.subscriptionBilling.createPlan.stepHeaders.plan-info.subtitle")}
    >
      <div className={moduleStyles.fields}>
        <div className={moduleStyles.fieldRow}>
          <div className={moduleStyles.field}>
            <Text as="span" className={moduleStyles.fieldLabel}>
              {t("app.subscriptionBilling.createPlan.planInfo.planName")}
              <span className={moduleStyles.required}>*</span>
            </Text>
            <TextInput
              label=""
              className={moduleStyles.textInput}
              value={values.planName}
              margin="none"
              placeholder={t("app.subscriptionBilling.createPlan.planInfo.planNamePlaceholder")}
              disabled={isReadOnly}
              onChange={(event) => {
                const nextName = event.target.value;
                updateField("planName", nextName);
                updateField("planCode", toPlanCode(nextName));
              }}
            />
          </div>
          <div className={moduleStyles.field}>
            <Text as="span" className={moduleStyles.fieldLabel}>
              {t("app.subscriptionBilling.createPlan.planInfo.planCode")}
            </Text>
            <TextInput
              label=""
              className={moduleStyles.textInput}
              value={values.planCode}
              margin="none"
              placeholder={t("app.subscriptionBilling.createPlan.planInfo.planCodePlaceholder")}
              disabled={isReadOnly}
              error={planCodeExists}
              helperText={
                planCodeExists
                  ? t("app.subscriptionBilling.createPlan.planInfo.planCodeUnique")
                  : t("app.subscriptionBilling.createPlan.planInfo.planCodeHelper")
              }
              onChange={(event) => updateField("planCode", toPlanCode(event.target.value))}
            />
          </div>
        </div>
        <div className={moduleStyles.fieldRow}>
          <div className={moduleStyles.field}>
            <Text as="span" className={moduleStyles.fieldLabel}>
              {t("app.subscriptionBilling.createPlan.planInfo.instituteType")}
              <span className={moduleStyles.required}>*</span>
            </Text>
            <TextInput
              label=""
              className={moduleStyles.textInput}
              select
              value={selectedTypeValue}
              margin="none"
              disabled={isReadOnly}
              onChange={(event) => updateField("type", event.target.value)}
            >
              {instituteTypeOptions.map((option) => (
                <MenuItem key={option.value || "empty"} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextInput>
          </div>
          <div className={moduleStyles.field}>
            <Text as="span" className={moduleStyles.fieldLabel}>
              {t("app.subscriptionBilling.createPlan.planInfo.subType")}
              <span className={moduleStyles.required}>*</span>
            </Text>
            <TextInput
              label=""
              className={moduleStyles.textInput}
              select
              value={selectedSubtypeValue}
              margin="none"
              disabled={isReadOnly}
              onChange={(event) => updateField("subtype", event.target.value)}
            >
              {subtypeOptions.map((option) => (
                <MenuItem key={option.value || "empty"} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextInput>
          </div>
        </div>
        <div className={moduleStyles.fieldRow}>
          <div className={moduleStyles.field}>
            <Text as="span" className={moduleStyles.fieldLabel}>
              {t("app.subscriptionBilling.createPlan.planInfo.instituteCount")}
              <span className={moduleStyles.required}>*</span>
            </Text>
            <TextInput
              label=""
              type="number"
              className={moduleStyles.textInput}
              value={values.instituteCount}
              margin="none"
              placeholder={t(
                "app.subscriptionBilling.createPlan.planInfo.instituteCountPlaceholder",
              )}
              disabled={isReadOnly}
              inputProps={{ min: 0, step: 1 }}
              onChange={(event) => updateField("instituteCount", event.target.value)}
            />
          </div>
          <div className={moduleStyles.field}>
            <Text as="span" className={moduleStyles.fieldLabel}>
              {t("app.subscriptionBilling.createPlan.planInfo.status")}
              <span className={moduleStyles.required}>*</span>
            </Text>
            <TextInput
              label=""
              className={moduleStyles.textInput}
              select
              value={values.status}
              margin="none"
              disabled={isReadOnly}
              onChange={(event) =>
                updateField("status", event.target.value as SubscriptionPlanFormValues["status"])
              }
            >
              {statusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextInput>
          </div>
        </div>
        <div className={`${moduleStyles.field} ${moduleStyles.fieldFull}`.trim()}>
          <Text as="span" className={moduleStyles.fieldLabel}>
            {t("app.subscriptionBilling.createPlan.planInfo.shortDescription")}
          </Text>
          <TextInput
            label=""
            multiline
            rows={4}
            className={`${moduleStyles.textInput} ${styles.planDescriptionInput}`.trim()}
            value={values.description}
            placeholder={t("app.subscriptionBilling.createPlan.planInfo.descriptionPlaceholder")}
            disabled={isReadOnly}
            onChange={(event) => updateField("description", event.target.value)}
          />
        </div>
      </div>
    </StepLayout>
  );
};

export default PlanInfoStep;
