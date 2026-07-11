/**
 * Subscription Billing Tabs
 *
 * Displays the top-level Subscription Billing sections.
 * The active tab state is owned by the page coordinator.
 */
import React from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../../../../components/common/index";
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
}) => {
  const { t } = useTranslation();

  return (
    <nav className={styles.tabs} aria-label={t("app.subscriptionBilling.tabs.ariaLabel")}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <Button
            key={tab.id}
            variant="ghost"
            className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`}
            aria-current={isActive ? "page" : undefined}
            onClick={() => onTabChange(tab.id)}
          >
            {t(`app.subscriptionBilling.tabs.${tab.id}`)}
          </Button>
        );
      })}
    </nav>
  );
};

export default SubscriptionBillingTabs;
