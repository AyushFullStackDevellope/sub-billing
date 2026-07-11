/**
 * Step Footer
 *
 * Renders the Save & Next action and pending-requirements tooltip
 * for editable Subscription Plan steps.
 */
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { Info } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../../../../../../components/common/index";
import { primaryActionSx } from "../../../../../modules/styles/actionButtonStyles";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";

interface StepFooterProps {
  disabled: boolean;
  isReadOnly: boolean;
  label?: string;
  requirements: string[];
  onContinue: () => void;
}

const StepFooter: React.FC<StepFooterProps> = ({
  disabled,
  isReadOnly,
  label,
  requirements,
  onContinue,
}) => {
  const { t } = useTranslation();

  return (
    <div className={moduleStyles.footerActions}>
      <div aria-hidden />
      <div className={moduleStyles.footerActionGroup}>
        {requirements.length > 0 ? (
          <Tooltip
            placement="top"
            arrow
            title={
              <div className={moduleStyles.infoTooltipContent}>
                <ul className={moduleStyles.infoTooltipList}>
                  {requirements.map((requirement) => (
                    <li key={requirement}>{t(requirement)}</li>
                  ))}
                </ul>
              </div>
            }
          >
            <IconButton
              className={moduleStyles.infoActionButton}
              aria-label={t("app.subscriptionBilling.createPlan.pendingRequirements")}
            >
              <Info size={16} />
            </IconButton>
          </Tooltip>
        ) : null}
        <Button
          className={moduleStyles.primaryAction}
          sx={primaryActionSx}
          disabled={isReadOnly || disabled}
          onClick={onContinue}
        >
          {label ?? t("app.subscriptionBilling.actions.saveAndNext")}
        </Button>
      </div>
    </div>
  );
};

export default StepFooter;
