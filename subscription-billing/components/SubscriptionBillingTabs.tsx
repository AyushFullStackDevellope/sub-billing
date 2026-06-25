import React from "react";

import styles from "../styles/SubscriptionBilling.module.css";
import type {
  SubscriptionBillingTab,
  SubscriptionBillingTabId,
} from "../types/subscriptionBilling.types";

interface SubscriptionBillingTabsProps {
  activeTab: SubscriptionBillingTabId;
  tabs: SubscriptionBillingTab[];
  onTabChange: (tabId: SubscriptionBillingTabId) => void;
}

const SubscriptionBillingTabs: React.FC<SubscriptionBillingTabsProps> = ({
  activeTab,
  tabs,
  onTabChange,
}) => (
  <nav className={styles.tabs} aria-label="Subscription billing sections">
    {tabs.map((tab) => {
      const isActive = tab.id === activeTab;

      return (
        <button
          key={tab.id}
          type="button"
          className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`}
          aria-current={isActive ? "page" : undefined}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      );
    })}
  </nav>
);

export default SubscriptionBillingTabs;