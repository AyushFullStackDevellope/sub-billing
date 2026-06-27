import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { X } from "lucide-react";
import React from "react";

import { Button, Text } from "../../../../../../../components/common";
import { themeColors } from "../../../../../../../theme";
import ModuleTextInput from "../../../../../modules/components/create/ModuleTextInput";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlanOption } from "../../../../types/subscriptionBilling.types";
import type { SubscriptionPlanOptionDialogState } from "../../../../types/subscriptionPlanForm.types";
import { subscriptionPlanOptionMetadata } from "../../../../utils";

interface OptionDialogProps {
  state: SubscriptionPlanOptionDialogState;
  onClose: () => void;
  onSave: (option: SubscriptionPlanOption) => void;
}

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

const subtitleByKind = {
  ai: "Configure AI credit option details",
  storage: "Configure storage option details",
  user: "Configure people limit option details",
};

const normalizeNumber = (value: string) => value.replace(/\D/g, "");

const isValidJsonObjectString = (value: string) => {
  const normalized = value.trim();

  if (!normalized) {
    return true;
  }

  try {
    const parsed = JSON.parse(normalized) as unknown;
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
  } catch {
    return false;
  }
};

const formatJsonObjectString = (value: string) => {
  const normalized = value.trim();

  if (!normalized) {
    return "{}";
  }

  try {
    const parsed = JSON.parse(normalized) as unknown;
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? JSON.stringify(parsed, null, 2)
      : value;
  } catch {
    return value;
  }
};

const OptionDialog: React.FC<OptionDialogProps> = ({ state, onClose, onSave }) => {
  const [value, setValue] = React.useState("");
  const [extraPrice, setExtraPrice] = React.useState("");
  const [displayLabel, setDisplayLabel] = React.useState("");
  const [metadata, setMetadata] = React.useState("");

  React.useEffect(() => {
    if (state.open) {
      setValue(state.option?.value ?? "");
      setExtraPrice(state.option?.extraPrice ?? "");
      setDisplayLabel(state.option?.displayLabel ?? "");
      setMetadata(state.option?.metadata ?? "");
    }
  }, [state.open, state.option]);

  const isMetaDataValid = isValidJsonObjectString(metadata);
  const isDisabled = !value.trim() || !extraPrice.trim() || !isMetaDataValid;
  const isReadOnly = state.mode === "view";
  const dialogTitle =
    state.mode === "edit"
      ? titleByKind[state.kind].replace("Add New", "Edit")
      : state.mode === "view"
        ? titleByKind[state.kind].replace("Add New", "View")
        : titleByKind[state.kind];

  return (
    <Dialog
      open={state.open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ className: `${moduleStyles.dialogPaper} ${styles.createDialogPaper}` }}
    >
      <DialogTitle className={styles.dialogHeader}>
        <div>
          <Text isBold color={themeColors.inverseText}>
            {dialogTitle}
          </Text>
          <Text as="span" className={styles.dialogSubtitle} color={themeColors.inverseTextMuted}>
            {subtitleByKind[state.kind]}
          </Text>
        </div>
        <button type="button" className={styles.dialogCloseButton} onClick={onClose}>
          <X size={18} />
        </button>
      </DialogTitle>
      <DialogContent className={`${styles.dialogContent} ${moduleStyles.dialogContent}`.trim()}>
        <div className={moduleStyles.dialogGrid}>
          <div className={`${moduleStyles.field} ${moduleStyles.fieldFull}`.trim()}>
            <Text className={moduleStyles.fieldLabel}>
              {labelByKind[state.kind]}
              <span className={moduleStyles.required}>*</span>
            </Text>
            <ModuleTextInput
              label={labelByKind[state.kind]}
              value={value}
              disabled={isReadOnly}
              onChange={(nextValue) => setValue(normalizeNumber(nextValue))}
              options={{
                placeholder: placeholderByKind[state.kind],
                type: "number",
                inputProps: { min: 0, step: 1 },
              }}
            />
          </div>
          <div className={moduleStyles.field}>
            <Text className={moduleStyles.fieldLabel}>
              Extra Price
              <span className={moduleStyles.required}>*</span>
            </Text>
            <ModuleTextInput
              label="Extra Price"
              value={extraPrice}
              disabled={isReadOnly}
              onChange={(nextValue) => setExtraPrice(normalizeNumber(nextValue))}
              options={{
                placeholder: "Enter extra price",
                type: "number",
                inputProps: { min: 0, step: 1 },
              }}
            />
          </div>
          <div className={moduleStyles.field}>
            <Text className={moduleStyles.fieldLabel}>Display Label</Text>
            <ModuleTextInput
              label="Display Label"
              value={displayLabel}
              disabled={isReadOnly}
              onChange={setDisplayLabel}
              options={{ placeholder: "Enter display label" }}
            />
          </div>
          <div className={`${moduleStyles.field} ${moduleStyles.fieldFull}`.trim()}>
            <Text className={moduleStyles.fieldLabel}>Meta Data</Text>
            <ModuleTextInput
              label="Meta Data"
              value={metadata}
              disabled={isReadOnly}
              onChange={setMetadata}
              options={{
                multiline: true,
                rows: 5,
                placeholder: "Add meta data",
                error: !isReadOnly && !isMetaDataValid,
                helperText:
                  !isReadOnly && !isMetaDataValid ? "Enter valid JSON object, e.g. {}" : " ",
                onBlur: () => setMetadata((current) => formatJsonObjectString(current)),
              }}
            />
          </div>
        </div>
        {!isReadOnly ? (
          <div className={moduleStyles.dialogActions}>
            <Button
              className={styles.saveButton}
              disabled={isDisabled}
              onClick={() =>
                onSave({
                  id: state.option?.id ?? `${state.kind}-${Date.now()}`,
                  displayLabel: displayLabel.trim() || value.trim(),
                  extraPrice: extraPrice.trim(),
                  isDefault: state.option?.isDefault ?? false,
                  metadata: metadata.trim() || subscriptionPlanOptionMetadata,
                  value: value.trim(),
                })
              }
            >
              Save
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

export default OptionDialog;
