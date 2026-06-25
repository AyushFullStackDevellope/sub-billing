import Drawer from "@mui/material/Drawer";
import React from "react";

import { Button, Text } from "../../../../../components/common";
import styles from "../../styles/SubscriptionBilling.module.css";
import type {
  AgreementKey,
  CouponCode,
  SubscriptionPlan,
  TenantInstituteSubscription,
} from "../../types/subscriptionBilling.types";

type AuditTarget =
  | AgreementKey
  | CouponCode
  | SubscriptionPlan
  | TenantInstituteSubscription
  | null;

interface AuditTimelineDrawerProps {
  auditTarget: AuditTarget;
  onClose: () => void;
}

const getAuditTargetLabel = (auditTarget: AuditTarget) => {
  if (!auditTarget) {
    return "Selected record";
  }

  if ("tenantName" in auditTarget && "instituteName" in auditTarget) {
    return auditTarget.tenantName;
  }

  if ("code" in auditTarget) {
    return auditTarget.code;
  }

  if ("keyName" in auditTarget) {
    return auditTarget.keyName;
  }

  return auditTarget.name;
};

const AuditTimelineDrawer: React.FC<AuditTimelineDrawerProps> = ({ auditTarget, onClose }) => (
  <Drawer
    anchor="right"
    open={Boolean(auditTarget)}
    onClose={onClose}
    PaperProps={{ className: styles.drawerPaper }}
  >
    <div className={styles.drawerBody}>
      <Text variant="h6" isBold>
        Audit Timeline
      </Text>
      <div className={styles.placeholderBox}>
        <Text isBold>{getAuditTargetLabel(auditTarget)}</Text>
        <Text>Audit events will be displayed after the EPIC-6 audit API is connected.</Text>
      </div>
      <ul className={styles.timeline}>
        <li className={styles.timelineItem}>
          <Text isBold>Placeholder event</Text>
          <Text>No persisted billing audit entries are loaded yet.</Text>
        </li>
      </ul>
      <Button variant="secondary" onClick={onClose}>
        Close
      </Button>
    </div>
  </Drawer>
);

export default AuditTimelineDrawer;
