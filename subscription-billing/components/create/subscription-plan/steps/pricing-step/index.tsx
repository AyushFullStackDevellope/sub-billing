import MenuItem from "@mui/material/MenuItem";
import { Plus, Trash2 } from "lucide-react";
import React from "react";

import { Button, Text, TextInput } from "../../../../../../../../components/common";
import moduleStyles from "../../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../../../styles/SubscriptionBilling.module.css";
import type {
  SubscriptionPlanFormValues,
  SubscriptionPlanPricingOption,
} from "../../../../../types/subscriptionBilling.types";
import type { SubscriptionPlanFormController } from "../../../../../types/subscriptionPlanForm.types";
import {
  subscriptionBillingLabels,
  subscriptionPlanCountryCurrencyOptions,
  subscriptionPlanCurrencyByCountry,
  subscriptionPlanPriceFields,
} from "../../../../../utils";
import { FieldLabel, StepLayout } from "../../shared";

interface PricingStepProps {
  controller: SubscriptionPlanFormController;
}

type PricingFieldKey = keyof Pick<
  SubscriptionPlanFormValues,
  "halfYearlyPrice" | "monthlyPrice" | "quarterlyPrice" | "yearlyPrice"
>;

type PricingSectionValues = Pick<
  SubscriptionPlanFormValues,
  "country" | "currency" | "halfYearlyPrice" | "monthlyPrice" | "quarterlyPrice" | "yearlyPrice"
>;

const PricingStep: React.FC<PricingStepProps> = ({ controller }) => {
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
          <FieldLabel required>Country</FieldLabel>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            select
            value={sectionValues.country}
            size="small"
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
          <FieldLabel required>Currency</FieldLabel>
          <TextInput
            label=""
            className={moduleStyles.textInput}
            value={sectionValues.currency}
            size="small"
            margin="none"
            disabled
          />
        </div>
      </div>
      <div className={moduleStyles.fieldRow}>
        {subscriptionPlanPriceFields.slice(0, 2).map(({ key, label }) => (
          <div key={key} className={moduleStyles.field}>
            <FieldLabel>{label}</FieldLabel>
            <TextInput
              label=""
              type="number"
              className={moduleStyles.textInput}
              value={sectionValues[key]}
              size="small"
              margin="none"
              disabled={isReadOnly}
              inputProps={{ min: 0, step: 1 }}
              onChange={(event) => onPriceChange(key, event.target.value)}
            />
          </div>
        ))}
      </div>
      <div className={moduleStyles.fieldRow}>
        {subscriptionPlanPriceFields.slice(2).map(({ key, label }) => (
          <div key={key} className={moduleStyles.field}>
            <FieldLabel>{label}</FieldLabel>
            <TextInput
              label=""
              type="number"
              className={moduleStyles.textInput}
              value={sectionValues[key]}
              size="small"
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
    <StepLayout title="Pricing" subtitle="Base price">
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
              Pricing {index + 2}
            </Text>
            {!isReadOnly ? (
              <button
                type="button"
                className={styles.planPricingDeleteButton}
                aria-label={`Delete pricing ${index + 2}`}
                onClick={() => deletePricingOption(pricingOption.id)}
              >
                <Trash2 size={18} />
              </button>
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
        <div className={`${moduleStyles.cardFooterBar} ${styles.planAddActionRow}`.trim()}>
          <Button
            variant="secondary"
            className={`${moduleStyles.addRowButton} ${styles.planAddButton}`.trim()}
            startIcon={<Plus size={14} />}
            onClick={addPricingOption}
          >
            {subscriptionBillingLabels.addNew}
          </Button>
        </div>
      ) : null}
    </StepLayout>
  );
};

export default PricingStep;
