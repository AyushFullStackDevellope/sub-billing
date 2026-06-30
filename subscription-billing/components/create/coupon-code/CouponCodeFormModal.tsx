import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import { CalendarDays, X } from "lucide-react";
import React from "react";

import { Button, Text, TextInput } from "../../../../../../components/common";
import { themeColors } from "../../../../../../theme";
import { useModuleSetupOptions } from "../../../../modules/hooks";
import { getCachedInstituteOptionDetails } from "../../../../modules/services";
import styles from "../../../styles/SubscriptionBilling.module.css";
import type {
  CouponCode,
  CouponCodeFormValues,
  SubscriptionBillingModalMode,
} from "../../../types/subscriptionBilling.types";
import {
  couponCountryOptions,
  subscriptionBillingFormDefaults,
  subscriptionBillingLabels,
  subscriptionBillingStatusOptions,
} from "../../../utils";

interface CouponCodeFormModalProps {
  initialValue?: CouponCode | null;
  mode: SubscriptionBillingModalMode;
  open: boolean;
  planOptions: Array<{ label: string; value: string }>;
  onClose: () => void;
  onSubmit: (values: CouponCodeFormValues, id?: string) => void;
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

const statusFromCoupon = (status: CouponCode["status"]): CouponCodeFormValues["status"] =>
  status === "inactive" ? "Inactive" : subscriptionBillingFormDefaults.activeStatus;

const getInitialValues = (initialValue?: CouponCode | null): CouponCodeFormValues => ({
  code: initialValue?.code ?? "",
  country: initialValue?.country ?? "",
  discountLabel: initialValue?.discountLabel ?? "",
  maxLimit: initialValue?.maxLimit === null || initialValue?.maxLimit === undefined
    ? subscriptionBillingFormDefaults.couponMaxLimit
    : String(initialValue.maxLimit).padStart(2, "0"),
  planName: initialValue?.planName ?? subscriptionBillingFormDefaults.defaultPlanName,
  status: initialValue ? statusFromCoupon(initialValue.status) : subscriptionBillingFormDefaults.activeStatus,
  subtype: initialValue?.subtype ?? "",
  type: initialValue?.type ?? "",
  validFrom: initialValue?.validFrom ?? "",
  validUntil: initialValue?.validUntil ?? "",
});

const getCouponModalTitle = (mode: SubscriptionBillingModalMode) => {
  if (mode === "view") {
    return "View Coupon Code";
  }

  if (mode === "edit") {
    return "Edit Coupon Code";
  }

  return "Create Coupon Code";
};

const CouponCodeFormModal: React.FC<CouponCodeFormModalProps> = ({
  initialValue,
  mode,
  open,
  planOptions,
  onClose,
  onSubmit,
}) => {
  const [plan, setPlan] = React.useState<string>(subscriptionBillingFormDefaults.defaultPlanName);
  const [type, setType] = React.useState("");
  const [subType, setSubType] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [couponCode, setCouponCode] = React.useState("");
  const [maxLimit, setMaxLimit] = React.useState<string>(
    subscriptionBillingFormDefaults.couponMaxLimit,
  );
  const [discount, setDiscount] = React.useState("");
  const [status, setStatus] = React.useState<CouponCodeFormValues["status"]>(
    subscriptionBillingFormDefaults.activeStatus,
  );
  const [validFrom, setValidFrom] = React.useState("");
  const [expiryDate, setExpiryDate] = React.useState("");
  const isReadOnly = mode === "view";
  const { instituteSubtypeOptions, instituteTypeOptions } = useModuleSetupOptions();
  const optionDetails = getCachedInstituteOptionDetails();
  const normalizedType = type.trim().toLowerCase();
  const selectedTypeValue =
    instituteTypeOptions.find(
      (option) =>
        option.value === type ||
        option.label === type ||
        option.label.trim().toLowerCase() === normalizedType ||
        optionDetails.typeIdByValue[option.value] === type,
    )?.value ??
    type;
  const selectedTypeId =
    optionDetails.typeIdByValue[selectedTypeValue] ||
    optionDetails.typeIdByLabel[normalizedType] ||
    type;
  const filteredSubtypeOptions = selectedTypeId
    ? instituteSubtypeOptions.filter(
        (option) => optionDetails.subtypeTypeIdByValue[option.value] === selectedTypeId,
      )
    : instituteSubtypeOptions;
  const subtypeOptions =
    filteredSubtypeOptions.length > 0 ? filteredSubtypeOptions : instituteSubtypeOptions;
  const normalizedSubtype = subType.trim().toLowerCase();
  const selectedSubtypeValue =
    subtypeOptions.find(
      (option) =>
        option.value === subType ||
        option.label === subType ||
        option.label.trim().toLowerCase() === normalizedSubtype ||
        optionDetails.subtypeIdByValue[option.value] === subType,
    )?.value ??
    subType;

  React.useEffect(() => {
    const nextValues = getInitialValues(initialValue);
    
    // Choose selected plan value safely based on options
    let selectedPlan = nextValues.planName;
    if (planOptions.length === 0) {
      selectedPlan = "";
    } else {
      const exists = planOptions.some((opt) => opt.value === selectedPlan);
      if (!exists) {
        selectedPlan = planOptions[0]?.value ?? "";
      }
    }

    setPlan(selectedPlan);
    setType(nextValues.type);
    setSubType(nextValues.subtype);
    setCountry(nextValues.country);
    setCouponCode(nextValues.code);
    setMaxLimit(nextValues.maxLimit);
    setDiscount(nextValues.discountLabel);
    setStatus(nextValues.status);
    setValidFrom(nextValues.validFrom);
    setExpiryDate(nextValues.validUntil);
  }, [initialValue, open, planOptions]);

  const handleGenerateCode = () => {
    setCouponCode(`COUPON${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const handleNumberKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(event.key)) {
      event.preventDefault();
    }
  };

  const currentValues: CouponCodeFormValues = React.useMemo(
    () => ({
      code: couponCode,
      country,
      discountLabel: discount,
      maxLimit,
      planName: plan,
      status,
      subtype: subType,
      type,
      validFrom,
      validUntil: expiryDate,
    }),
    [couponCode, country, discount, expiryDate, maxLimit, plan, status, subType, type, validFrom],
  );

  const isSaveDisabled =
    mode !== "view" &&
    [
      currentValues.planName,
      currentValues.type,
      currentValues.subtype,
      currentValues.code,
      currentValues.discountLabel,
      currentValues.validFrom,
      currentValues.validUntil,
      currentValues.status,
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
            {getCouponModalTitle(mode)}
          </Text>
          <Text as="span" className={styles.dialogSubtitle} color={themeColors.inverseTextMuted}>
            Create discount codes and promotional offers
          </Text>
        </div>
        <button type="button" className={styles.dialogCloseButton} onClick={onClose}>
          <X size={18} />
        </button>
      </DialogTitle>

      <DialogContent className={styles.dialogContent}>
        <div className={styles.dialogGrid}>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <FieldLabel>Plan</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={planOptions.length === 0 ? "" : plan}
              select
              size="small"
              margin="none"
              onChange={(event) => setPlan(event.target.value)}
              disabled={isReadOnly || planOptions.length === 0}
            >
              {planOptions.length === 0 ? (
                <MenuItem value="" disabled>
                  No subscription plans available
                </MenuItem>
              ) : (
                planOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))
              )}
            </TextInput>
          </div>

          <div className={styles.field}>
              <FieldLabel>Type</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={selectedTypeValue}
              select
              size="small"
              margin="none"
              onChange={(event) => {
                setType(event.target.value);
                setSubType("");
              }}
              disabled={isReadOnly}
            >
              {instituteTypeOptions.map((option) => (
                <MenuItem key={option.value || "empty"} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextInput>
          </div>

          <div className={styles.field}>
              <FieldLabel>Sub Type</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={selectedSubtypeValue}
              select
              size="small"
              margin="none"
              onChange={(event) => setSubType(event.target.value)}
              disabled={isReadOnly}
            >
              {subtypeOptions.map((option) => (
                <MenuItem key={option.value || "empty"} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextInput>
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <FieldLabel>Country</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              value={country}
              select
              size="small"
              margin="none"
              onChange={(event) => setCountry(event.target.value)}
              disabled={isReadOnly}
            >
              {couponCountryOptions.map((option) => (
                <MenuItem key={option.value || "empty"} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextInput>
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <FieldLabel required>Coupon Code</FieldLabel>
            <div className={styles.inlineInputShell}>
              <input
                className={styles.inlineNativeInput}
                placeholder="Click Generate Code"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                disabled={isReadOnly}
              />
              <button
                type="button"
                className={styles.inlineNativeButton}
                onClick={handleGenerateCode}
                disabled={isReadOnly}
              >
                Generate Code
              </button>
            </div>
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <FieldLabel>Max Limit</FieldLabel>
            <TextInput
              label=""
              type="number"
              className={styles.textInput}
              value={maxLimit}
              size="small"
              margin="none"
              inputProps={{ min: 0, step: 1 }}
              onKeyDown={handleNumberKeyDown}
              onChange={(event) => setMaxLimit(event.target.value)}
              disabled={isReadOnly}
            />
          </div>

          <div className={styles.field}>
            <FieldLabel required>Discount</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              placeholder="Enter discount %"
              value={discount}
              size="small"
              margin="none"
              onChange={(event) => setDiscount(event.target.value)}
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
              onChange={(event) => setStatus(event.target.value as CouponCodeFormValues["status"])}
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

export default CouponCodeFormModal;
