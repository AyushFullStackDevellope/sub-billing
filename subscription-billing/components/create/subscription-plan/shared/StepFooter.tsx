import Tooltip from "@mui/material/Tooltip";
import { Info } from "lucide-react";
import React from "react";

import { Button } from "../../../../../../../components/common";
import { primaryActionSx } from "../../../../../modules/styles/actionButtonStyles";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import { subscriptionBillingLabels } from "../../../../utils";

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
  label = subscriptionBillingLabels.saveAndContinue,
  requirements,
  onContinue,
}) => (
  <div className={moduleStyles.footerActions}>
    <span />
    <div className={moduleStyles.footerActionGroup}>
      {requirements.length > 0 ? (
        <Tooltip
          placement="top"
          arrow
          title={
            <div className={moduleStyles.infoTooltipContent}>
              <ul className={moduleStyles.infoTooltipList}>
                {requirements.map((requirement) => (
                  <li key={requirement}>{requirement}</li>
                ))}
              </ul>
            </div>
          }
        >
          <button
            type="button"
            className={moduleStyles.infoActionButton}
            aria-label="Pending subscription plan requirements"
          >
            <Info size={16} />
          </button>
        </Tooltip>
      ) : null}
      <Button
        className={moduleStyles.primaryAction}
        sx={primaryActionSx}
        disabled={isReadOnly || disabled}
        onClick={onContinue}
      >
        {label}
      </Button>
    </div>
  </div>
);

export default StepFooter;
