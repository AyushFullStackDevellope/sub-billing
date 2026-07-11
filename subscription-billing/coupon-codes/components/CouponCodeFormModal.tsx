/**
 * Coupon Code Form Modal
 *
 * Handles create, edit, and view UI for coupon codes.
 * Submit actions are passed to the page so API work stays in hooks/services.
 */
import MenuItem from "@mui/material/MenuItem";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text, TextInput } from "../../../../../components/common/index";
import DialogShell from "../../shared/components/DialogShell";
import sharedStyles from "../../shared/styles/SubscriptionBilling.module.css";
import type { SubscriptionBillingModalMode } from "../../shared/types/subscriptionBilling.types";
import {
  getCouponCountryOptions,
  getSubscriptionBillingStatusOptions,
} from "../../shared/utils/index";
import { getCouponModalTitleKey, useCouponCodeForm } from "../hooks/useCouponCodeForm";
import type { CouponCode, CouponCodeFormValues } from "../types/couponCodes.types";

interface CouponCodeFormModalProps {
  initialValue?: CouponCode | null;
  mode: SubscriptionBillingModalMode;
  open: boolean;
  planOptions: Array<{ label: string; value: string }>;
  onClose: () => void;
  onSubmit: (values: CouponCodeFormValues, id?: string) => void;
}

const CouponCodeFormModal: React.FC<CouponCodeFormModalProps> = (props) => {
  const { t } = useTranslation();
  const statusOptions = getSubscriptionBillingStatusOptions(t);
  const countryOptions = getCouponCountryOptions(t);

  const {
    plan,
    setPlan,
    setType,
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
  } = useCouponCodeForm(props);

  return (
    <DialogShell
      open={props.open}
      onClose={props.onClose}
      maxWidth={false}
      paperClassName={sharedStyles.billingFormDialogPaper}
      title={t(getCouponModalTitleKey(props.mode))}
      subtitle={t("app.subscriptionBilling.couponModal.subtitle")}
    >
      <div className={sharedStyles.dialogGrid}>
        <div className={`${sharedStyles.field} ${sharedStyles.fieldFull}`}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.plan")}
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
            value={props.planOptions.length === 0 ? "" : plan}
            select
            size="small"
            margin="none"
            onChange={(event) => setPlan(event.target.value)}
            disabled={isReadOnly || props.planOptions.length === 0}
          >
            {props.planOptions.length === 0 ? (
              <MenuItem value="" disabled>
                {t("app.subscriptionBilling.couponModal.noPlans")}
              </MenuItem>
            ) : (
              props.planOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))
            )}
          </TextInput>
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.type")}
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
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

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.subType")}
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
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

        <div className={`${sharedStyles.field} ${sharedStyles.fieldFull}`}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.country")}
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
            value={country}
            select
            size="small"
            margin="none"
            onChange={(event) => setCountry(event.target.value)}
            disabled={isReadOnly}
          >
            {countryOptions.map((option) => (
              <MenuItem key={option.value || "empty"} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextInput>
        </div>

        <div className={`${sharedStyles.field} ${sharedStyles.fieldFull}`}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.couponCode")}
            <span className={sharedStyles.required}>*</span>
          </Text>
          <div className={sharedStyles.inlineInputShell}>
            <TextInput
              label=""
              className={`${sharedStyles.textInput} ${sharedStyles.inlineTextInput}`.trim()}
              placeholder={t("app.subscriptionBilling.couponModal.generateCodePlaceholder")}
              value={couponCode}
              size="small"
              margin="none"
              onChange={(event) => setCouponCode(event.target.value)}
              disabled={isReadOnly}
            />
            <Button
              type="button"
              className={sharedStyles.inlineActionButton}
              onClick={handleGenerateCode}
              disabled={isReadOnly}
            >
              {t("app.subscriptionBilling.actions.generateCode")}
            </Button>
          </div>
        </div>

        <div className={`${sharedStyles.field} ${sharedStyles.fieldFull}`}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.maxLimit")}
          </Text>
          <TextInput
            label=""
            type="number"
            className={sharedStyles.textInput}
            value={maxLimit}
            size="small"
            margin="none"
            inputProps={{ min: 0, step: 1 }}
            onKeyDown={handleNumberKeyDown}
            onChange={(event) => setMaxLimit(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.discount")}
            <span className={sharedStyles.required}>*</span>
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
            placeholder={t("app.subscriptionBilling.couponModal.discountPlaceholder")}
            value={discount}
            size="small"
            margin="none"
            onChange={(event) => setDiscount(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.status")}
          </Text>
          <TextInput
            label=""
            className={sharedStyles.textInput}
            value={status}
            select
            size="small"
            margin="none"
            onChange={(event) => setStatus(event.target.value as CouponCodeFormValues["status"])}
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
            {t("app.subscriptionBilling.couponModal.fields.validFrom")}
            <span className={sharedStyles.required}>*</span>
          </Text>
          <TextInput
            label=""
            type="date"
            className={sharedStyles.textInput}
            value={validFrom}
            size="small"
            margin="none"
            inputProps={{ "aria-label": t("app.subscriptionBilling.couponModal.fields.validFrom") }}
            onChange={(event) => setValidFrom(event.target.value)}
            disabled={isReadOnly}
          />
        </div>

        <div className={sharedStyles.field}>
          <Text as="span" isBold className={sharedStyles.fieldLabel}>
            {t("app.subscriptionBilling.couponModal.fields.expiryDate")}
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
              "aria-label": t("app.subscriptionBilling.couponModal.fields.expiryDate"),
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

export default CouponCodeFormModal;
