import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import { CalendarDays, X } from "lucide-react";
import React from "react";

import { Button, Text, TextInput } from "../../../../../../components/common";
import { themeColors } from "../../../../../../theme";
import styles from "../../../styles/SubscriptionBilling.module.css";
import type {
  AgreementKey,
  AgreementKeyFormValues,
  SubscriptionBillingModalMode,
} from "../../../types/subscriptionBilling.types";
import {
  subscriptionBillingFormDefaults,
  subscriptionBillingLabels,
  subscriptionBillingStatusOptions,
} from "../../../utils";

interface AgreementKeyFormModalProps {
  initialValue?: AgreementKey | null;
  mode: SubscriptionBillingModalMode;
  open: boolean;
  onClose: () => void;
  onSubmit: (values: AgreementKeyFormValues, id?: string) => void;
}

const FieldLabel = ({ children, required = false }: { children: string; required?: boolean }) => (
  <label className={styles.fieldLabel}>
    {children}
    {required ? <span className={styles.required}>*</span> : null}
  </label>
);

interface DateFieldProps {
  disabled?: boolean;
  value: string;
  onChange: (value: string) => void;
}

const DateField: React.FC<DateFieldProps> = ({ disabled = false, value, onChange }) => {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const openPicker = () => {
    if (disabled) {
      return;
    }

    inputRef.current?.showPicker?.();
    inputRef.current?.focus();
  };

  return (
    <div className={styles.dateInputShell} onClick={openPicker}>
      <input
        ref={inputRef}
        type="date"
        className={styles.dateNativeInput}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Select date"
      />
      <button
        type="button"
        className={styles.datePickerButton}
        disabled={disabled}
        aria-label="Open date picker"
        onClick={(event) => {
          event.stopPropagation();
          openPicker();
        }}
      >
        <CalendarDays size={18} />
      </button>
    </div>
  );
};

const statusFromAgreement = (status: AgreementKey["status"]): AgreementKeyFormValues["status"] =>
  status === "inactive" ? "Inactive" : subscriptionBillingFormDefaults.activeStatus;

const getInitialValues = (initialValue?: AgreementKey | null): AgreementKeyFormValues => ({
  aiCredits: initialValue ? String(initialValue.aiCredits) : "",
  branchCount: initialValue ? String(initialValue.branchCount) : "",
  expiresAt: initialValue?.expiresAt ?? "",
  issuedAt: initialValue?.issuedAt ?? "",
  keyName: initialValue?.keyName ?? "",
  peopleLimit: initialValue ? String(initialValue.peopleLimit) : "",
  status: initialValue
    ? statusFromAgreement(initialValue.status)
    : subscriptionBillingFormDefaults.activeStatus,
  storageLimitLabel: initialValue?.storageLimitLabel ?? "",
  userCount: initialValue ? String(initialValue.userCount) : "",
});

const getAgreementModalTitle = (mode: SubscriptionBillingModalMode) => {
  if (mode === "view") {
    return "View Agreement Key";
  }

  if (mode === "edit") {
    return "Edit Agreement Key";
  }

  return "Create Agreement Key";
};

const AgreementKeyFormModal: React.FC<AgreementKeyFormModalProps> = ({
  initialValue,
  mode,
  open,
  onClose,
  onSubmit,
}) => {
  const [agreementKey, setAgreementKey] = React.useState<string>("");
  const [userCount, setUserCount] = React.useState("");
  const [branchCount, setBranchCount] = React.useState("");
  const [storageLimit, setStorageLimit] = React.useState("");
  const [peopleLimit, setPeopleLimit] = React.useState("");
  const [aiCredits, setAiCredits] = React.useState("");
  const [status, setStatus] = React.useState<AgreementKeyFormValues["status"]>(
    subscriptionBillingFormDefaults.activeStatus,
  );
  const [validFrom, setValidFrom] = React.useState("");
  const [expiryDate, setExpiryDate] = React.useState("");
  const isReadOnly = mode === "view";

  React.useEffect(() => {
    const nextValues = getInitialValues(initialValue);
    setAgreementKey(nextValues.keyName);
    setUserCount(nextValues.userCount);
    setBranchCount(nextValues.branchCount);
    setStorageLimit(nextValues.storageLimitLabel);
    setPeopleLimit(nextValues.peopleLimit);
    setAiCredits(nextValues.aiCredits);
    setStatus(nextValues.status);
    setValidFrom(nextValues.issuedAt);
    setExpiryDate(nextValues.expiresAt);
  }, [initialValue, open]);

  const handleGenerateKey = () => {
    setAgreementKey(`AGREEMENT-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const handleNumberKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(event.key)) {
      event.preventDefault();
    }
  };

  const currentValues: AgreementKeyFormValues = React.useMemo(
    () => ({
      aiCredits,
      branchCount,
      expiresAt: expiryDate,
      issuedAt: validFrom,
      keyName: agreementKey,
      peopleLimit,
      status,
      storageLimitLabel: storageLimit,
      userCount,
    }),
    [
      agreementKey,
      aiCredits,
      branchCount,
      expiryDate,
      peopleLimit,
      status,
      storageLimit,
      userCount,
      validFrom,
    ],
  );

  const isSaveDisabled =
    mode !== "view" &&
    [
      currentValues.keyName,
      currentValues.userCount,
      currentValues.branchCount,
      currentValues.peopleLimit,
      currentValues.storageLimitLabel,
      currentValues.aiCredits,
      currentValues.status,
      currentValues.issuedAt,
      currentValues.expiresAt,
    ].some((value) => value.trim().length === 0);

  const handleSubmit = () => {
    if (mode === "view") {
      onClose();
      return;
    }

    if (!isSaveDisabled) {
      onSubmit(currentValues, initialValue?.id);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={false}
      PaperProps={{ className: `${styles.dialogPaper} ${styles.billingFormDialogPaper}`.trim() }}
    >
      <DialogTitle className={styles.dialogHeader}>
        <div>
          <Text isBold color={themeColors.inverseText}>
            {getAgreementModalTitle(mode)}
          </Text>
          <Text as="span" className={styles.dialogSubtitle} color={themeColors.inverseTextMuted}>
            Create agreement keys for enterprise onboarding
          </Text>
        </div>
        <button type="button" className={styles.dialogCloseButton} onClick={onClose}>
          <X size={18} />
        </button>
      </DialogTitle>

      <DialogContent className={styles.dialogContent}>
        <div className={styles.dialogGrid}>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <FieldLabel>Agreement Key</FieldLabel>
            <div className={styles.inlineInputShell}>
              <input
                className={styles.inlineNativeInput}
                placeholder="Click Generate Key"
                value={agreementKey}
                onChange={(event) => setAgreementKey(event.target.value)}
                disabled={isReadOnly}
              />
              <button
                type="button"
                className={styles.inlineNativeButton}
                onClick={handleGenerateKey}
                disabled={isReadOnly}
              >
                Generate Key
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <FieldLabel>No. of Users</FieldLabel>
            <TextInput
              label=""
              type="number"
              className={styles.textInput}
              placeholder="Enter no. of users"
              value={userCount}
              size="small"
              margin="none"
              inputProps={{ min: 0, step: 1 }}
              onKeyDown={handleNumberKeyDown}
              onChange={(event) => setUserCount(event.target.value)}
              disabled={isReadOnly}
            />
          </div>

          <div className={styles.field}>
            <FieldLabel>No. of Branches</FieldLabel>
            <TextInput
              label=""
              type="number"
              className={styles.textInput}
              placeholder="Enter no. of branches"
              value={branchCount}
              size="small"
              margin="none"
              inputProps={{ min: 0, step: 1 }}
              onKeyDown={handleNumberKeyDown}
              onChange={(event) => setBranchCount(event.target.value)}
              disabled={isReadOnly}
            />
          </div>

          <div className={styles.field}>
            <FieldLabel>Storage Limit</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              placeholder="Enter storage limit"
              value={storageLimit}
              size="small"
              margin="none"
              onChange={(event) => setStorageLimit(event.target.value)}
              disabled={isReadOnly}
            />
          </div>

          <div className={styles.field}>
            <FieldLabel>People Limit</FieldLabel>
            <TextInput
              label=""
              type="number"
              className={styles.textInput}
              placeholder="Enter people limit"
              value={peopleLimit}
              size="small"
              margin="none"
              inputProps={{ min: 0, step: 1 }}
              onKeyDown={handleNumberKeyDown}
              onChange={(event) => setPeopleLimit(event.target.value)}
              disabled={isReadOnly}
            />
          </div>

          <div className={styles.field}>
            <FieldLabel>AI Credits</FieldLabel>
            <TextInput
              label=""
              type="number"
              className={styles.textInput}
              placeholder="Enter AI credits"
              value={aiCredits}
              size="small"
              margin="none"
              inputProps={{ min: 0, step: 1 }}
              onKeyDown={handleNumberKeyDown}
              onChange={(event) => setAiCredits(event.target.value)}
              disabled={isReadOnly}
            />
          </div>

          <div className={styles.field}>
            <FieldLabel>Status</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={status}
              select
              size="small"
              margin="none"
              onChange={(event) => setStatus(event.target.value as AgreementKeyFormValues["status"])}
              disabled={isReadOnly}
            >
              {subscriptionBillingStatusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextInput>
          </div>

          <div className={styles.field}>
            <FieldLabel required>Valid From</FieldLabel>
            <DateField value={validFrom} onChange={setValidFrom} disabled={isReadOnly} />
          </div>

          <div className={styles.field}>
            <FieldLabel required>Expiry Date</FieldLabel>
            <DateField value={expiryDate} onChange={setExpiryDate} disabled={isReadOnly} />
          </div>
        </div>

        <div className={styles.dialogActions}>
          <Button
            className={styles.saveButton}
            disabled={isSaveDisabled}
            onClick={handleSubmit}
          >
            {mode === "view" ? subscriptionBillingLabels.done : subscriptionBillingLabels.save}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AgreementKeyFormModal;
