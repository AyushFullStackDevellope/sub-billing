import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text, TextInput } from "../../../../../../../../components/common/index";
import DialogShell from "../../../../../shared/components/DialogShell";
import sharedStyles from "../../../../../shared/styles/SubscriptionBilling.module.css";
import {
  formatJsonObjectString,
  isValidJsonObjectString,
  normalizeNumber,
  subscriptionPlanOptionMetadata,
} from "../../../../../shared/utils/index";
import type { SubscriptionPlanFormController } from "../../../../types/subscriptionPlanForm.types";

interface CreateProps {
  controller: SubscriptionPlanFormController;
}

const Create: React.FC<CreateProps> = ({ controller }) => {
  const { t } = useTranslation();
  const state = controller.optionDialog;
  const kind = "storage";

  const [value, setValue] = React.useState("");
  const [extraPrice, setExtraPrice] = React.useState("");
  const [displayLabel, setDisplayLabel] = React.useState("");
  const [metadata, setMetadata] = React.useState("");

  React.useEffect(() => {
    if (state.open && state.kind === kind) {
      setValue(state.option?.value ?? "");
      setExtraPrice(state.option?.extraPrice ?? "");
      setDisplayLabel(state.option?.displayLabel ?? "");
      setMetadata(state.option?.metadata ?? "");
    }
  }, [state.open, state.option, state.kind]);

  if (state.kind !== kind) return null;

  const isMetaDataValid = isValidJsonObjectString(metadata);
  const isDisabled = !value.trim() || !extraPrice.trim() || !isMetaDataValid;
  const isReadOnly = state.mode === "view";
  const fieldLabel = t(`app.subscriptionBilling.createPlan.optionDialog.${kind}.label`);

  return (
    <DialogShell
      open={state.open}
      onClose={controller.closeOptionDialog}
      maxWidth="sm"
      title={t(`app.subscriptionBilling.createPlan.optionDialog.${kind}.title.${state.mode}`)}
      subtitle={t(`app.subscriptionBilling.createPlan.optionDialog.${kind}.subtitle`)}
    >
      <div className={sharedStyles.dialogGrid}>
        <div className={`${sharedStyles.field} ${sharedStyles.fieldFull}`.trim()}>
          <Text className={sharedStyles.fieldLabel}>
            {fieldLabel}
            <span className={sharedStyles.required}>*</span>
          </Text>
          <TextInput
            label=" "
            margin="none"
            className={sharedStyles.textInput}
            value={value}
            disabled={isReadOnly}
            onChange={(event) => setValue(normalizeNumber(event.target.value))}
            placeholder={t(`app.subscriptionBilling.createPlan.optionDialog.${kind}.placeholder`)}
            InputLabelProps={{ shrink: false }}
            type="number"
            inputProps={{ min: 0, step: 1 }}
          />
        </div>
        <div className={sharedStyles.field}>
          <Text className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.createPlan.optionDialog.extraPrice.label")}
            <span className={sharedStyles.required}>*</span>
          </Text>
          <TextInput
            label=" "
            margin="none"
            className={sharedStyles.textInput}
            value={extraPrice}
            disabled={isReadOnly}
            onChange={(event) => setExtraPrice(normalizeNumber(event.target.value))}
            placeholder={t(
              "app.subscriptionBilling.createPlan.optionDialog.extraPrice.placeholder",
            )}
            InputLabelProps={{ shrink: false }}
            type="number"
            inputProps={{ min: 0, step: 1 }}
          />
        </div>
        <div className={sharedStyles.field}>
          <Text className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.createPlan.optionDialog.displayLabel.label")}
          </Text>
          <TextInput
            label=" "
            margin="none"
            className={sharedStyles.textInput}
            value={displayLabel}
            disabled={isReadOnly}
            onChange={(event) => setDisplayLabel(event.target.value)}
            placeholder={t(
              "app.subscriptionBilling.createPlan.optionDialog.displayLabel.placeholder",
            )}
            InputLabelProps={{ shrink: false }}
          />
        </div>
        <div className={`${sharedStyles.field} ${sharedStyles.fieldFull}`.trim()}>
          <Text className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.createPlan.optionDialog.metadata.label")}
          </Text>
          <TextInput
            label=" "
            margin="none"
            className={sharedStyles.textInput}
            value={metadata}
            disabled={isReadOnly}
            onChange={(event) => setMetadata(event.target.value)}
            placeholder={t("app.subscriptionBilling.createPlan.optionDialog.metadata.placeholder")}
            InputLabelProps={{ shrink: false }}
            multiline
            rows={5}
            error={!isReadOnly && !isMetaDataValid}
            helperText={
              !isReadOnly && !isMetaDataValid
                ? t("app.subscriptionBilling.createPlan.optionDialog.metadata.invalid")
                : " "
            }
            onBlur={() => setMetadata((current) => formatJsonObjectString(current))}
          />
        </div>
      </div>
      {!isReadOnly ? (
        <div className={sharedStyles.dialogActions}>
          <Button
            className={sharedStyles.saveButton}
            disabled={isDisabled}
            onClick={() =>
              controller.addOption({
                id: state.option?.id ?? `${kind}-${Date.now()}`,
                displayLabel: displayLabel.trim() || value.trim(),
                extraPrice: extraPrice.trim(),
                isDefault: state.option?.isDefault ?? false,
                metadata: metadata.trim() || subscriptionPlanOptionMetadata,
                value: value.trim(),
              })
            }
          >
            {t("app.subscriptionBilling.actions.save")}
          </Button>
        </div>
      ) : null}
    </DialogShell>
  );
};

export default Create;
