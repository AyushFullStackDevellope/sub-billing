import { Clock3, Eye } from "lucide-react";
import React from "react";

import { Button, Text } from "../../../../../components/common";
import EmptyState from "../../../../../shared/components/EmptyState";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { TenantInstituteSubscription } from "../../types/subscriptionBilling.types";
import { formatSubscriptionDate } from "../../utils/subscriptionBilling.transforms";

interface TenantsInstitutesListProps {
  isLoading: boolean;
  items: TenantInstituteSubscription[];
  onAudit: (item: TenantInstituteSubscription) => void;
  onViewSubscription: (item: TenantInstituteSubscription) => void;
}

const TenantsInstitutesList: React.FC<TenantsInstitutesListProps> = ({
  isLoading,
  items,
  onAudit,
  onViewSubscription,
}) => (
  <section className={styles.panel}>
    {isLoading ? (
      <div className={styles.loadingState}>
        <Text isBold>Loading tenant subscriptions...</Text>
      </div>
    ) : null}

    {!isLoading && items.length === 0 ? (
      <EmptyState
        title="No tenant subscriptions found"
        subtitle="Subscription records will appear here after EPIC-6 APIs are connected."
      />
    ) : null}

    {!isLoading && items.length > 0 ? (
      <div className={styles.rows}>
        {items.map((item) => (
          <div key={item.id} className={styles.row}>
            <div className={styles.rowMeta}>
              <Text isBold>{item.tenantName}</Text>
              <Text className={styles.rowValue}>{item.instituteName}</Text>
            </div>
            <Text className={styles.rowValue}>{item.planName}</Text>
            <span className={styles.statusPill}>{item.status.replace("_", " ")}</span>
            <div className={styles.panelActions}>
              <Button
                variant="secondary"
                startIcon={<Clock3 size={16} />}
                onClick={() => onAudit(item)}
              >
                Audit
              </Button>
              <Button
                variant="secondary"
                startIcon={<Eye size={16} />}
                onClick={() => onViewSubscription(item)}
              >
                View
              </Button>
            </div>
            <Text className={styles.rowValue}>
              Renewal: {formatSubscriptionDate(item.renewalDate)}
            </Text>
          </div>
        ))}
      </div>
    ) : null}
  </section>
);

export default TenantsInstitutesList;
