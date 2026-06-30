import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { X } from "lucide-react";
import React from "react";

import { Button, Text, TextInput } from "../../../../../components/common";
import { themeColors } from "../../../../../theme";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { TenantInstituteSubscription } from "../../types/subscriptionBilling.types";

type AssignedUser = TenantInstituteSubscription["assignedUser"];

interface AssignUserDialogProps {
  initialValue: AssignedUser | null;
  isReadOnly?: boolean;
  open: boolean;
  subtitle?: string;
  title?: string;
  onClose: () => void;
  onSave?: (assignedUser: AssignedUser) => void;
}

const FieldLabel = ({ children, required = false }: { children: string; required?: boolean }) => (
  <label className={styles.fieldLabel}>
    {children}
    {required ? <span className={styles.required}>*</span> : null}
  </label>
);

const AssignUserDialog: React.FC<AssignUserDialogProps> = ({
  initialValue,
  isReadOnly = false,
  open,
  subtitle,
  title = "Assign User",
  onClose,
  onSave,
}) => {
  const [assignedName, setAssignedName] = React.useState("");
  const [assignedEmail, setAssignedEmail] = React.useState("");
  const [assignedPhone, setAssignedPhone] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      return;
    }

    setAssignedName(initialValue?.name ?? "");
    setAssignedEmail(initialValue?.email ?? "");
    setAssignedPhone(initialValue?.phone ?? "");
  }, [initialValue, open]);

  const handleSave = () => {
    if (assignedName.trim().length === 0 || assignedEmail.trim().length === 0) {
      return;
    }

    onSave?.({
      email: assignedEmail.trim(),
      name: assignedName.trim(),
      phone: assignedPhone.trim(),
    });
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
            {title}
          </Text>
          {subtitle ? (
            <Text as="span" className={styles.dialogSubtitle} color={themeColors.inverseTextMuted}>
              {subtitle}
            </Text>
          ) : null}
        </div>
        <button type="button" className={styles.dialogCloseButton} onClick={onClose}>
          <X size={18} />
        </button>
      </DialogTitle>

      <DialogContent className={styles.dialogContent}>
        <div className={styles.dialogGrid}>
          <div className={styles.field}>
            <FieldLabel required>Name</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              placeholder="Enter assigned user name"
              value={assignedName}
              size="small"
              margin="none"
              InputProps={{ readOnly: isReadOnly }}
              onChange={(event) => setAssignedName(event.target.value)}
            />
          </div>
          <div className={styles.field}>
            <FieldLabel required>Email</FieldLabel>
            <TextInput
              label=""
              type="email"
              className={styles.textInput}
              placeholder="Enter assigned user email"
              value={assignedEmail}
              size="small"
              margin="none"
              InputProps={{ readOnly: isReadOnly }}
              onChange={(event) => setAssignedEmail(event.target.value)}
            />
          </div>
          <div className={styles.field}>
            <FieldLabel>Phone</FieldLabel>
            <TextInput
              label=""
              className={styles.textInput}
              placeholder="Enter assigned user phone"
              value={assignedPhone}
              size="small"
              margin="none"
              InputProps={{ readOnly: isReadOnly }}
              onChange={(event) => setAssignedPhone(event.target.value)}
            />
          </div>
        </div>
        {!isReadOnly ? (
          <div className={styles.dialogActions}>
            <Button
              className={styles.saveButton}
              disabled={assignedName.trim().length === 0 || assignedEmail.trim().length === 0}
              onClick={handleSave}
            >
              Save
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

export default AssignUserDialog;
