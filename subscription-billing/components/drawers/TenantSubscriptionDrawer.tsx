import Drawer from "@mui/material/Drawer";
import React from "react";

import { Button, Text } from "../../../../../components/common";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { TenantInstituteSubscription } from "../../types/subscriptionBilling.types";
import { formatSubscriptionDate } from "../../utils/subscriptionBilling.transforms";

interface TenantSubscriptionDrawerProps {
  tenantSubscription: TenantInstituteSubscription | null;
  onClose: () => void;
}

const TenantSubscriptionDrawer: React.FC<TenantSubscriptionDrawerProps> = ({
  tenantSubscription,
  onClose,
}) => (
  <Drawer
    anchor="right"
    open={Boolean(tenantSubscription)}
    onClose={onClose}
    PaperProps={{ className: styles.drawerPaper }}
  >
    <div className={styles.drawerBody}>
      <Text variant="h6" isBold>
        Tenant Subscription
      </Text>

      {tenantSubscription ? (
        <div className={styles.placeholderBox}>
          <Text isBold>{tenantSubscription.tenantName}</Text>
          <Text>{tenantSubscription.instituteName}</Text>
          <Text>Plan: {tenantSubscription.planName}</Text>
          <Text>Status: {tenantSubscription.status.replace("_", " ")}</Text>
          <Text>Renewal: {formatSubscriptionDate(tenantSubscription.renewalDate)}</Text>
          <Text>Billing email: {tenantSubscription.billingEmail}</Text>
        </div>
      ) : null}

      <Button variant="secondary" onClick={onClose}>
        Close
      </Button>
    </div>
  </Drawer>
);

export default TenantSubscriptionDrawer;
