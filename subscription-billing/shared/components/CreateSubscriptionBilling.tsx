/**
 * Create Subscription Billing Dialog
 *
 * Shows the create choices for plans, coupons, and agreement keys.
 * It delegates the selected flow back to the page coordinator.
 */
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text } from "../../../../../components/common/index";
import { useAuth } from "../../../../../context/AuthContext";
import {
  createSubscriptionBillingOptions,
  subscriptionBillingCreateOptionPermissionKeys,
} from "../constants/subscriptionBilling.constants";
import styles from "../styles/SubscriptionBilling.module.css";
import DialogShell from "./DialogShell";

interface CreateSubscriptionBillingProps {
  open: boolean;
  onClose: () => void;
  onCreateAgreementKey: () => void;
  onCreateCoupon: () => void;
  onCreatePlan: () => void;
}

const CreateSubscriptionBilling: React.FC<CreateSubscriptionBillingProps> = ({
  open,
  onClose,
  onCreateAgreementKey,
  onCreateCoupon,
  onCreatePlan,
}) => {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();

  const handleSelect = (onSelect: () => void) => {
    onClose();
    onSelect();
  };

  const createOptions = createSubscriptionBillingOptions({
    onCreateAgreementKey,
    onCreateCoupon,
    onCreatePlan,
  }).filter((option) => hasPermission(subscriptionBillingCreateOptionPermissionKeys[option.id]));

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      maxWidth={false}
      paperSx={{
        width: "min(720px, calc(100vw - 48px))",
      }}
      contentClassName={styles.createDialogContent}
      title={t("app.subscriptionBilling.create.title")}
      subtitle={t("app.subscriptionBilling.create.subtitle")}
    >
      <div className={styles.createOptions}>
        {createOptions.map((option) => (
          <Button
            key={option.id}
            variant="ghost"
            className={styles.createOption}
            onClick={() => handleSelect(option.onSelect)}
          >
            <span className={styles.createOptionIcon}>{option.icon}</span>
            <span className={styles.createOptionContent}>
              <Text as="span" isBold className={styles.createOptionTitle}>
                {t(option.labelKey)}
              </Text>
              <Text as="span" className={styles.createOptionDescription}>
                {t(option.descriptionKey)}
              </Text>
            </span>
          </Button>
        ))}
      </div>
    </DialogShell>
  );
};

export default CreateSubscriptionBilling;
