import React from "react";

import { Text } from "../../../../../components/common";
import EmptyState from "../../../../../shared/components/EmptyState";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { TenantInstituteSubscription } from "../../types/subscriptionBilling.types";
import { formatSubscriptionDate } from "../../utils/subscriptionBilling.transforms";

interface TenantsInstitutesListProps {
  isLoading: boolean;
  items: TenantInstituteSubscription[];
}

const TenantsInstitutesList: React.FC<TenantsInstitutesListProps> = ({
  isLoading,
  items,
}) => {
  if (isLoading) {
    return (
      <section className={styles.panel}>
        <div className={styles.loadingState}>
          <Text isBold>Loading tenant subscriptions...</Text>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="No tenants or institutes found"
        subtitle="Tenant and institute subscription records will appear here once subscriptions are assigned."
      />
    );
  }

  return (
    <section className={styles.panel}>
      <div className={styles.rows}>
        {items.map((item) => (
          <div key={item.id} className={styles.row}>
            <div className={styles.rowMeta}>
              <Text isBold>{item.tenantName}</Text>
              <Text className={styles.rowValue}>{item.instituteName}</Text>
            </div>
            <Text className={styles.rowValue}>{item.planName}</Text>
            <span className={styles.statusPill}>{item.status.replace("_", " ")}</span>
            <Text className={styles.rowValue}>
              Renewal: {formatSubscriptionDate(item.renewalDate)}
            </Text>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TenantsInstitutesList;
