import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { X } from "lucide-react";
import React from "react";

import { Text } from "../../../../../components/common";
import { themeColors } from "../../../../../theme";
import styles from "../../styles/SubscriptionBilling.module.css";
import { createSubscriptionBillingOptions } from "./createOptions";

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
  const handleSelect = (onSelect: () => void) => {
    onClose();
    onSelect();
  };

  const createOptions = createSubscriptionBillingOptions({
    onCreateAgreementKey,
    onCreateCoupon,
    onCreatePlan,
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={false}
      PaperProps={{
        className: styles.createDialogPaper,
        sx: {
          width: "min(720px, calc(100vw - 48px))",
        },
      }}
    >
      <DialogTitle className={styles.dialogHeader}>
        <div>
          <Text variant="h4" isBold color={themeColors.inverseText}>
            Create New
          </Text>
          <Text as="span" className={styles.dialogSubtitle} color={themeColors.inverseText}>
            What would you like to create?
          </Text>
        </div>
        <button type="button" className={styles.dialogCloseButton} onClick={onClose}>
          <X size={34} />
        </button>
      </DialogTitle>
      <DialogContent className={styles.createDialogContent}>
        <div className={styles.createOptions}>
          {createOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={styles.createOption}
              onClick={() => handleSelect(option.onSelect)}
            >
              <span className={styles.createOptionIcon}>{option.icon}</span>
              <span className={styles.createOptionContent}>
                <Text as="span" isBold className={styles.createOptionTitle}>
                  {option.label}
                </Text>
                <Text as="span" className={styles.createOptionDescription}>
                  {option.description}
                </Text>
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateSubscriptionBilling;
