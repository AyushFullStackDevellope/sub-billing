/**
 * Subscription Billing Dialog Shell
 *
 * Shared dialog chrome (header, subtitle, close control, scroll body) for the
 * Subscription & Billing create modals. Reuses the shared create-flow styles.
 */
import type { DialogProps } from "@mui/material/Dialog";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import type { SxProps, Theme } from "@mui/material/styles";
import { X } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Text } from "../../../../../components/common/index";
import { themeColors } from "../../../../../theme/index";
import moduleStyles from "../../../modules/styles/ModuleForm.module.css";

interface DialogShellProps {
  children: React.ReactNode;
  open: boolean;
  title: React.ReactNode;
  contentClassName?: string;
  maxWidth?: DialogProps["maxWidth"];
  paperClassName?: string;
  paperSx?: SxProps<Theme>;
  subtitle?: React.ReactNode;
  onClose: () => void;
}

const DialogShell: React.FC<DialogShellProps> = ({
  children,
  open,
  title,
  contentClassName,
  maxWidth = "sm",
  paperClassName,
  paperSx,
  subtitle,
  onClose,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{
        className: `${moduleStyles.dialogPaper} ${paperClassName ?? ""}`.trim(),
        sx: paperSx,
      }}
    >
      <DialogTitle className={moduleStyles.dialogHeader}>
        <div>
          <Text variant="title" color={themeColors.inverseText}>
            {title}
          </Text>
          {subtitle ? (
            <Text
              as="span"
              className={moduleStyles.dialogSubtitle}
              color={themeColors.inverseTextMuted}
            >
              {subtitle}
            </Text>
          ) : null}
        </div>
        <IconButton
          className={moduleStyles.dialogCloseButton}
          aria-label={t("app.subscriptionBilling.actions.close")}
          onClick={onClose}
        >
          <X size={18} />
        </IconButton>
      </DialogTitle>
      <DialogContent className={`${moduleStyles.dialogContent} ${contentClassName ?? ""}`.trim()}>
        {children}
      </DialogContent>
    </Dialog>
  );
};

export default DialogShell;
