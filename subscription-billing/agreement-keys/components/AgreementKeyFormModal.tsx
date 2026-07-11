/**
 * Agreement Key Form Modal
 *
 * Handles create, edit, and view UI for agreement keys.
 * Raw key entry stays in form state and is submitted through the parent hook flow.
 */
import MenuItem from "@mui/material/MenuItem";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text, TextInput } from "../../../../../components/common/index";
import DialogShell from "../../shared/components/DialogShell";
import sharedStyles from "../../shared/styles/SubscriptionBilling.module.css";
import type { SubscriptionBillingModalMode } from "../../shared/types/subscriptionBilling.types";
import { getSubscriptionBillingStatusOptions } from "../../shared/utils/index";
import { getAgreementModalTitleKey, useAgreementKeyForm } from "../hooks/useAgreementKeyForm";
import type { AgreementKey, AgreementKeyFormValues } from "../types/agreementKeys.types";

interface AgreementKeyFormModalProps {
  initialValue?: AgreementKey | null;
  mode: SubscriptionBillingModalMode;
  open: boolean;
  onClose: () => void;
  onSubmit: (values: AgreementKeyFormValues, id?: string) => void;
}

const AgreementKeyFormModal: React.FC<AgreementKeyFormModalProps> = (props) => {
  const { t } = useTranslation();
  const statusOptions = getSubscriptionBillingStatusOptions(t);

  const {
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
  } = useAgreementKeyForm(props);

  return (
    <DialogShell
      open={props.open}
      onClose={props.onClose}
      maxWidth={false}
      paperClassName={sharedStyles.billingFormDialogPaper}
      title={t(getAgreementModalTitleKey(props.mode))}
      subtitle={t("app.subscriptionBilling.agreementModal.subtitle")}
    >
      <div className={sharedStyles.dialogGrid}>
        <div className={`${sharedStyles.field} ${sharedStyles.fieldFull}`}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.agreementKey")}
          </Text>
          <div className={sharedStyles.inlineInputShell}>
            <TextInput
              label=""
              className={`${sharedStyles.textInput} ${sharedStyles.inlineTextInput}`.trim()}
              placeholder={t("app.subscriptionBilling.agreementModal.generateKeyPlaceholder")}
              value={agreementKey}
              size="small"
              margin="none"
              onChange={(event) => setAgreementKey(event.target.value)}
              disabled={isReadOnly}
            />
            <Button
              type="button"
              className={sharedStyles.inlineActionButton}
              onClick={handleGenerateKey}
              disabled={isReadOnly}
            >
              {t("app.subscriptionBilling.actions.generateKey")}
            </Button>
          </div>
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.userLimit")}
          </Text>
          <TextInput
            label=""
            type="number"
            className={sharedStyles.textInput}
            placeholder={t("app.subscriptionBilling.agreementModal.userLimitPlaceholder")}
            value={userLimit}
            size="small"
            margin="none"
            inputProps={{ min: 0, step: 1 }}
            onKeyDown={handleNumberKeyDown}
            onChange={(event) => setUserLimit(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.branches")}
          </Text>
          <TextInput
            label=""
            type="number"
            className={sharedStyles.textInput}
            placeholder={t("app.subscriptionBilling.agreementModal.branchesPlaceholder")}
            value={branchCount}
            size="small"
            margin="none"
            inputProps={{ min: 0, step: 1 }}
            onKeyDown={handleNumberKeyDown}
            onChange={(event) => setBranchCount(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.storageLimit")}
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
            placeholder={t("app.subscriptionBilling.agreementModal.storageLimitPlaceholder")}
            value={storageLimit}
            size="small"
            margin="none"
            onChange={(event) => setStorageLimit(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.aiCredits")}
          </Text>
          <TextInput
            label=""
            type="number"
            className={sharedStyles.textInput}
            placeholder={t("app.subscriptionBilling.agreementModal.aiCreditsPlaceholder")}
            value={aiCredits}
            size="small"
            margin="none"
            inputProps={{ min: 0, step: 1 }}
            onKeyDown={handleNumberKeyDown}
            onChange={(event) => setAiCredits(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.status")}
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
            value={status}
            select
            size="small"
            margin="none"
            onChange={(event) => setStatus(event.target.value as AgreementKeyFormValues["status"])}
            disabled={isReadOnly}
          >
            {statusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextInput>
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.validFrom")}
            <span className={sharedStyles.required}>*</span>
          </Text>
          <TextInput
            label=""
            type="date"
            className={sharedStyles.textInput}
            value={validFrom}
            size="small"
            margin="none"
            inputProps={{
              "aria-label": t("app.subscriptionBilling.agreementModal.fields.validFrom"),
            }}
            onChange={(event) => setValidFrom(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.agreementModal.fields.expiryDate")}
            <span className={sharedStyles.required}>*</span>
          </Text>
          <TextInput
            label=""
            type="date"
            className={sharedStyles.textInput}
            value={expiryDate}
            size="small"
            margin="none"
            inputProps={{
              "aria-label": t("app.subscriptionBilling.agreementModal.fields.expiryDate"),
            }}
            onChange={(event) => setExpiryDate(event.target.value)}
            disabled={isReadOnly}
          />
        </div>
      </div>

      <div className={sharedStyles.dialogActions}>
        <Button
          className={sharedStyles.saveButton}
          disabled={isSaveDisabled}
          onClick={handleSubmit}
        >
          {props.mode === "view"
            ? t("app.subscriptionBilling.actions.done")
            : t("app.subscriptionBilling.actions.save")}
        </Button>
      </div>
    </DialogShell>
  );
};

export default AgreementKeyFormModal;
