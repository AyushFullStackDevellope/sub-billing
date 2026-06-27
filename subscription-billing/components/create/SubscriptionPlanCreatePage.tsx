import React from "react";
import { useNavigate } from "react-router-dom";

import { useSubscriptionPlans } from "../../hooks";
import styles from "../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlanFormValues } from "../../types/subscriptionBilling.types";
import SubscriptionPlanCreate from "./subscription-plan";

const SubscriptionPlanCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const subscriptionPlans = useSubscriptionPlans();

  const closeCreate = React.useCallback(() => {
    navigate("/admin/subscription-billing", {
      state: { subscriptionBillingTab: "subscription-plans" },
    });
  }, [navigate]);

  const handleSubmit = React.useCallback(
    async (values: SubscriptionPlanFormValues) => {
      await subscriptionPlans.addSubscriptionPlan(values);
      navigate("/admin/subscription-billing", {
        state: { subscriptionBillingTab: "subscription-plans" },
      });
    },
    [navigate, subscriptionPlans],
  );

  return (
    <section className={styles.planCreateStandalone}>
      <div className={styles.shell}>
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
