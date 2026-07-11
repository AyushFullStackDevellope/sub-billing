/**
 * Step Layout
 *
 * Provides the consistent title, subtitle, and content spacing
 * used by each Subscription Plan create step.
 */
import React from "react";

import { Text } from "../../../../../../../components/common/index";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import sharedStyles from "../../../../shared/styles/SubscriptionBilling.module.css";

interface StepLayoutProps {
  children: React.ReactNode;
  subtitle: string;
  title: string;
}

const StepLayout: React.FC<StepLayoutProps> = ({ children, subtitle, title }) => (
  <div className={moduleStyles.sectionStack}>
    <div className={sharedStyles.planStepHeader}>
      <Text variant="title" className={sharedStyles.planStepTitle}>
        {title}
      </Text>
      <Text className={sharedStyles.planSectionSubtitle}>{subtitle}</Text>
    </div>
    {children}
  </div>
);

export default StepLayout;
