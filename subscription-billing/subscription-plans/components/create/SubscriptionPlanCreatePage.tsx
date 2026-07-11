/**
 * Subscription Plan Create Route
 *
 * Provides the full-page create flow for Subscription Plans.
 * Persistence is delegated to useSubscriptionPlans.
 */
import React from "react";
import { useNavigate } from "react-router-dom";

import sharedStyles from "../../../shared/styles/SubscriptionBilling.module.css";
import { useSubscriptionPlans } from "../../hooks/useSubscriptionPlans";
import styles from "../../styles/SubscriptionPlans.module.css";
import type { SubscriptionPlanFormValues } from "../../types/subscriptionPlans.types";
import SubscriptionPlanCreate from "./SubscriptionPlanCreate";

const SubscriptionPlanCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const subscriptionPlans = useSubscriptionPlans();

  const closeCreate = React.useCallback(() => {
    navigate("/admin/subscription-billing/subscription-plans");
  }, [navigate]);

  const handleSubmit = React.useCallback(
    async (values: SubscriptionPlanFormValues) => {
      await subscriptionPlans.addSubscriptionPlan(values);
      navigate("/admin/subscription-billing/subscription-plans");
    },
    [navigate, subscriptionPlans],
  );

  return (
    <section className={styles.planCreateStandalone}>
      <div className={sharedStyles.shell}>
        <SubscriptionPlanCreate
          existingPlanCodes={subscriptionPlans.items
            .map((plan) => plan.planCode ?? "")
            .filter(Boolean)}
          mode="create"
          onClose={closeCreate}
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
};

export default SubscriptionPlanCreatePage;
