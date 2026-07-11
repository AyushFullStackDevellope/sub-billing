import React from "react";

import { useModuleSetupOptions } from "../../../modules/hooks/index";
import { getCachedInstituteOptionDetails } from "../../../modules/services/index";
import type { SubscriptionBillingModalMode } from "../../shared/types/subscriptionBilling.types";
import {
  subscriptionBillingDefaultFormStatus,
  subscriptionBillingFormStatusValues,
} from "../../shared/utils/index";
import type { CouponCode, CouponCodeFormValues } from "../types/couponCodes.types";

interface UseCouponCodeFormProps {
  initialValue?: CouponCode | null;
  mode: SubscriptionBillingModalMode;
  open: boolean;
  planOptions: Array<{ label: string; value: string }>;
  onClose: () => void;
  onSubmit: (values: CouponCodeFormValues, id?: string) => void;
}

const statusFromCoupon = (status: CouponCode["status"]): CouponCodeFormValues["status"] =>
  status === "inactive"
    ? subscriptionBillingFormStatusValues.inactive
    : subscriptionBillingDefaultFormStatus;

const emptyCouponCodeFormValues: CouponCodeFormValues = {
  code: "",
  country: "",
  discountLabel: "",
  maxLimit: "",
  planName: "",
  status: subscriptionBillingDefaultFormStatus,
  subtype: "",
  type: "",
  validFrom: "",
  validUntil: "",
};

const getInitialValues = (initialValue?: CouponCode | null): CouponCodeFormValues => ({
  code: initialValue?.code ?? emptyCouponCodeFormValues.code,
  country: initialValue?.country ?? emptyCouponCodeFormValues.country,
  discountLabel: initialValue?.discountLabel ?? emptyCouponCodeFormValues.discountLabel,
  maxLimit:
    initialValue?.maxLimit === null || initialValue?.maxLimit === undefined
      ? emptyCouponCodeFormValues.maxLimit
      : String(initialValue.maxLimit).padStart(2, "0"),
  planName: initialValue?.planName ?? emptyCouponCodeFormValues.planName,
  status: initialValue ? statusFromCoupon(initialValue.status) : emptyCouponCodeFormValues.status,
  subtype: initialValue?.subtype ?? emptyCouponCodeFormValues.subtype,
  type: initialValue?.type ?? emptyCouponCodeFormValues.type,
  validFrom: initialValue?.validFrom ?? emptyCouponCodeFormValues.validFrom,
  validUntil: initialValue?.validUntil ?? emptyCouponCodeFormValues.validUntil,
});

export const getCouponModalTitleKey = (mode: SubscriptionBillingModalMode) => {
  if (mode === "view") {
    return "app.subscriptionBilling.couponModal.title.view";
  }

  if (mode === "edit") {
    return "app.subscriptionBilling.couponModal.title.edit";
  }

  return "app.subscriptionBilling.couponModal.title.create";
};

export const useCouponCodeForm = ({
  initialValue,
  mode,
  open,
  planOptions,
  onClose,
  onSubmit,
}: UseCouponCodeFormProps) => {
  const [plan, setPlan] = React.useState<string>(emptyCouponCodeFormValues.planName);
  const [type, setType] = React.useState("");
  const [subType, setSubType] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [couponCode, setCouponCode] = React.useState("");
  const [maxLimit, setMaxLimit] = React.useState<string>(emptyCouponCodeFormValues.maxLimit);
  const [discount, setDiscount] = React.useState("");
  const [status, setStatus] = React.useState<CouponCodeFormValues["status"]>(
    emptyCouponCodeFormValues.status,
  );
  const [validFrom, setValidFrom] = React.useState("");
  const [expiryDate, setExpiryDate] = React.useState("");
  const isReadOnly = mode === "view";

  const { ensureInstituteSubtypeOptions, instituteTypeOptions } = useModuleSetupOptions();
  const optionDetails = getCachedInstituteOptionDetails();

  React.useEffect(() => {
    if (open) {
      void ensureInstituteSubtypeOptions();
    }
  }, [ensureInstituteSubtypeOptions, open]);

  const normalizedType = type.trim().toLowerCase();
  const selectedTypeValue =
    instituteTypeOptions.find(
      (option) =>
        option.value === type ||
        option.label === type ||
        option.label.trim().toLowerCase() === normalizedType ||
        optionDetails.typeIdByValue[option.value] === type,
    )?.value ?? type;

  const selectedTypeId = optionDetails.typeIdByValue[selectedTypeValue] || type;
  const subtypeOptions = React.useMemo(
    () => (selectedTypeId ? (optionDetails.subtypeOptionsByTypeId[selectedTypeId] ?? []) : []),
    [optionDetails.subtypeOptionsByTypeId, selectedTypeId],
  );

  const normalizedSubtype = subType.trim().toLowerCase();
  const selectedSubtypeOption = subtypeOptions.find(
    (option) =>
      option.value === subType ||
      option.label === subType ||
      option.label.trim().toLowerCase() === normalizedSubtype ||
      optionDetails.subtypeIdByValue[option.value] === subType,
  );
  const selectedSubtypeValue = selectedSubtypeOption?.value ?? "";

  React.useEffect(() => {
    if (!subType || !selectedTypeId || Object.keys(optionDetails.subtypeIdByValue).length === 0) {
      return;
    }

    const hasSelectedSubtype = subtypeOptions.some(
      (option) =>
        option.value === subType ||
        option.label === subType ||
        option.label.trim().toLowerCase() === normalizedSubtype ||
        optionDetails.subtypeIdByValue[option.value] === subType,
    );

    if (!hasSelectedSubtype) {
      setSubType("");
    }
  }, [normalizedSubtype, optionDetails.subtypeIdByValue, selectedTypeId, subType, subtypeOptions]);

  React.useEffect(() => {
    const nextValues = getInitialValues(initialValue);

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

  const handleGenerateCode = React.useCallback(() => {
    setCouponCode(`COUPON${Math.floor(1000 + Math.random() * 9000)}`);
  }, []);

  const handleNumberKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(event.key)) {
      event.preventDefault();
    }
  }, []);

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

  const handleSubmit = React.useCallback(() => {
    if (mode === "view") {
      onClose();
      return;
    }

    if (!isSaveDisabled) {
      onSubmit(currentValues, initialValue?.id);
    }
  }, [mode, isSaveDisabled, onClose, onSubmit, currentValues, initialValue?.id]);

  return {
    plan,
    setPlan,
    type,
    setType,
    subType,
    setSubType,
    country,
    setCountry,
    couponCode,
    setCouponCode,
    maxLimit,
    setMaxLimit,
    discount,
    setDiscount,
    status,
    setStatus,
    validFrom,
    setValidFrom,
    expiryDate,
    setExpiryDate,
    isReadOnly,
    isSaveDisabled,
    instituteTypeOptions,
    subtypeOptions,
    selectedTypeValue,
    selectedSubtypeValue,
    handleGenerateCode,
    handleNumberKeyDown,
    handleSubmit,
  };
};
