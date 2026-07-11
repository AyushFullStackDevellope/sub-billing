/**
 * Pricing Step
 *
 * Captures one or more country-based price sections.
 * Currency is derived from the selected country in the form controller state.
 */
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import { Plus, Trash2 } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text, TextInput } from "../../../../../../../components/common/index";
import { listingFooterActionButtonSx } from "../../../../../../../components/listing/styles/index";
import listingStyles from "../../../../../../../shared/styles/listing.module.css";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import {
  subscriptionPlanCountryCurrencyOptions,
  subscriptionPlanCurrencyByCountry,
  subscriptionPlanPriceFieldKeys,
} from "../../../../shared/utils/index";
import styles from "../../../styles/SubscriptionPlans.module.css";
import type { SubscriptionPlanFormController } from "../../../types/subscriptionPlanForm.types";
import type {
  SubscriptionPlanFormValues,
  SubscriptionPlanPricingOption,
} from "../../../types/subscriptionPlans.types";
import { StepLayout } from "../shared/index";

interface PricingStepProps {
  controller: SubscriptionPlanFormController;
}

type PricingFieldKey = keyof Pick<SubscriptionPlanFormValues, "monthlyPrice" | "yearlyPrice">;

type PricingSectionValues = Pick<
  SubscriptionPlanFormValues,
  "country" | "currency" | "monthlyPrice" | "yearlyPrice"
>;

const PricingStep: React.FC<PricingStepProps> = ({ controller }) => {
  const { t } = useTranslation();
  const {
    addPricingOption,
    deletePricingOption,
    isReadOnly,
    updateField,
    updatePricingOption,
    values,
  } = controller;

  const renderPricingFields = (
    sectionValues: PricingSectionValues,
    onCountryChange: (country: string) => void,
    onPriceChange: (key: PricingFieldKey, value: string) => void,
  ) => (
    <div className={moduleStyles.fields}>
      <div className={moduleStyles.fieldRow}>
        <div className={moduleStyles.field}>
          <Text as="span" className={moduleStyles.fieldLabel}>
            {t("app.subscriptionBilling.createPlan.pricing.country")}
            <span className={moduleStyles.required}>*</span>
          </Text>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            select
            value={sectionValues.country}
            margin="none"
            disabled={isReadOnly}
            onChange={(event) => onCountryChange(event.target.value)}
          >
            {subscriptionPlanCountryCurrencyOptions.map((option) => (
              <MenuItem key={option.country} value={option.country}>
                {option.country}
              </MenuItem>
            ))}
          </TextInput>
        </div>
        <div className={moduleStyles.field}>
          <Text as="span" className={moduleStyles.fieldLabel}>
            {t("app.subscriptionBilling.createPlan.pricing.currency")}
            <span className={moduleStyles.required}>*</span>
          </Text>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            value={sectionValues.currency}
            margin="none"
            disabled
          />
        </div>
      </div>
      <div className={moduleStyles.fieldRow}>
        {subscriptionPlanPriceFieldKeys.map(({ key, labelKey }) => (
          <div key={key} className={moduleStyles.field}>
            <Text as="span" className={moduleStyles.fieldLabel}>
              {t(labelKey)}
            </Text>
            <TextInput
              label=""
              type="number"
              className={moduleStyles.textInput}
              value={sectionValues[key]}
              margin="none"
              disabled={isReadOnly}
              inputProps={{ min: 0, step: 1 }}
              onChange={(event) => onPriceChange(key, event.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <StepLayout
      title={t("app.subscriptionBilling.createPlan.stepHeaders.pricing.title")}
      subtitle={t("app.subscriptionBilling.createPlan.stepHeaders.pricing.subtitle")}
    >
      <div className={styles.planPricingPanel}>
        {renderPricingFields(
          values,
          (country) => {
            updateField("country", country);
            updateField("currency", subscriptionPlanCurrencyByCountry[country] ?? "");
          },
          (key, value) => updateField(key, value),
        )}
      </div>
      {values.pricingOptions.map((pricingOption: SubscriptionPlanPricingOption, index) => (
        <div key={pricingOption.id} className={styles.planPricingPanel}>
          <div className={styles.planPricingPanelHeader}>
            <Text isBold className={styles.planPricingPanelTitle}>
              {t("app.subscriptionBilling.createPlan.pricing.sectionTitle", { index: index + 2 })}
            </Text>
            {!isReadOnly ? (
              <IconButton
                className={styles.planPricingDeleteButton}
                aria-label={t("app.subscriptionBilling.createPlan.pricing.deleteAria", {
                  index: index + 2,
                })}
                onClick={() => deletePricingOption(pricingOption.id)}
              >
                <Trash2 size={18} />
              </IconButton>
            ) : null}
          </div>
          {renderPricingFields(
            pricingOption,
            (country) => {
              updatePricingOption(pricingOption.id, "country", country);
              updatePricingOption(
                pricingOption.id,
                "currency",
                subscriptionPlanCurrencyByCountry[country] ?? "",
              );
            },
            (key, value) => updatePricingOption(pricingOption.id, key, value),
          )}
        </div>
      ))}
      {!isReadOnly ? (
        <div className={styles.planAddActionRow}>
          <Button
            variant="secondary"
            className={listingStyles.footerActionButton}
            startIcon={<Plus size={14} />}
            sx={listingFooterActionButtonSx}
            onClick={addPricingOption}
          >
            {t("app.subscriptionBilling.actions.addNew")}
          </Button>
        </div>
      ) : null}
    </StepLayout>
  );
};

export default PricingStep;
