import React from "react";

import { Text } from "../../../../../../../components/common";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../../styles/SubscriptionBilling.module.css";

interface StepLayoutProps {
  children: React.ReactNode;
  subtitle: string;
  title: string;
}

const StepLayout: React.FC<StepLayoutProps> = ({ children, subtitle, title }) => (
  <div className={moduleStyles.sectionStack}>
    <div className={styles.planStepHeader}>
      <Text variant="title" className={styles.planStepTitle}>
        {title}
      </Text>
      <Text className={styles.planSectionSubtitle}>{subtitle}</Text>
    </div>
    {children}
  </div>
);

export default StepLayout;
