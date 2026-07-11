import React from "react";

import type { SubscriptionBillingModalMode } from "../../shared/types/subscriptionBilling.types";
import {
  subscriptionBillingDefaultFormStatus,
  subscriptionBillingFormStatusValues,
} from "../../shared/utils/index";
import type { AgreementKey, AgreementKeyFormValues } from "../types/agreementKeys.types";

interface UseAgreementKeyFormProps {
  initialValue?: AgreementKey | null;
  mode: SubscriptionBillingModalMode;
  open: boolean;
  onClose: () => void;
  onSubmit: (values: AgreementKeyFormValues, id?: string) => void;
}

const statusFromAgreement = (status: AgreementKey["status"]): AgreementKeyFormValues["status"] =>
  status === "inactive"
    ? subscriptionBillingFormStatusValues.inactive
    : subscriptionBillingDefaultFormStatus;

const getInitialValues = (initialValue?: AgreementKey | null): AgreementKeyFormValues => ({
  aiCredits: initialValue ? String(initialValue.aiCredits) : "",
  branchCount: initialValue ? String(initialValue.branchCount) : "",
  expiresAt: initialValue?.expiresAt ?? "",
  issuedAt: initialValue?.issuedAt ?? "",
  keyName: initialValue?.keyName ?? "",
  status: initialValue
    ? statusFromAgreement(initialValue.status)
    : subscriptionBillingDefaultFormStatus,
  storageLimitLabel: initialValue?.storageLimitLabel ?? "",
  userLimit: initialValue ? String(initialValue.userLimit) : "",
});

export const getAgreementModalTitleKey = (mode: SubscriptionBillingModalMode) => {
  if (mode === "view") {
    return "app.subscriptionBilling.agreementModal.title.view";
  }

  if (mode === "edit") {
    return "app.subscriptionBilling.agreementModal.title.edit";
  }

  return "app.subscriptionBilling.agreementModal.title.create";
};

export const useAgreementKeyForm = ({
  initialValue,
  mode,
  open,
  onClose,
  onSubmit,
}: UseAgreementKeyFormProps) => {
  const [agreementKey, setAgreementKey] = React.useState<string>("");
  const [userLimit, setUserLimit] = React.useState("");
  const [branchCount, setBranchCount] = React.useState("");
  const [storageLimit, setStorageLimit] = React.useState("");
  const [aiCredits, setAiCredits] = React.useState("");
  const [status, setStatus] = React.useState<AgreementKeyFormValues["status"]>(
    subscriptionBillingDefaultFormStatus,
  );
  const [validFrom, setValidFrom] = React.useState("");
  const [expiryDate, setExpiryDate] = React.useState("");

  const isReadOnly = mode === "view";

  React.useEffect(() => {
    const nextValues = getInitialValues(initialValue);
    setAgreementKey(nextValues.keyName);
    setUserLimit(nextValues.userLimit);
    setBranchCount(nextValues.branchCount);
    setStorageLimit(nextValues.storageLimitLabel);
    setAiCredits(nextValues.aiCredits);
    setStatus(nextValues.status);
    setValidFrom(nextValues.issuedAt);
    setExpiryDate(nextValues.expiresAt);
  }, [initialValue, open]);

  const handleGenerateKey = React.useCallback(() => {
    setAgreementKey(`AGREEMENT-${Math.floor(1000 + Math.random() * 9000)}`);
  }, []);

  const handleNumberKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(event.key)) {
      event.preventDefault();
    }
  }, []);

  const currentValues: AgreementKeyFormValues = React.useMemo(
    () => ({
      aiCredits,
      branchCount,
      expiresAt: expiryDate,
      issuedAt: validFrom,
      keyName: agreementKey,
      status,
      storageLimitLabel: storageLimit,
      userLimit,
    }),
    [agreementKey, aiCredits, branchCount, expiryDate, status, storageLimit, userLimit, validFrom],
  );

  const isSaveDisabled =
    mode !== "view" &&
    [
      currentValues.keyName,
      currentValues.userLimit,
      currentValues.branchCount,
      currentValues.storageLimitLabel,
      currentValues.aiCredits,
      currentValues.status,
      currentValues.issuedAt,
      currentValues.expiresAt,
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
    agreementKey,
    setAgreementKey,
    userLimit,
    setUserLimit,
    branchCount,
    setBranchCount,
    storageLimit,
    setStorageLimit,
    aiCredits,
    setAiCredits,
    status,
    setStatus,
    validFrom,
    setValidFrom,
    expiryDate,
    setExpiryDate,
    isReadOnly,
    isSaveDisabled,
    handleGenerateKey,
    handleNumberKeyDown,
    handleSubmit,
  };
};
