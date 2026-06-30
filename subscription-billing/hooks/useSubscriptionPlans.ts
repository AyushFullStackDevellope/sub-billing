import React from "react";

import { err, success } from "../../../../utils/toastHelper";
import {
  createSubscriptionPlanRequest,
  deleteSubscriptionPlanRequest,
  listSubscriptionPlansRequest,
  updateSubscriptionPlanRequest,
} from "../services/subscriptionBillingApi";
import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../types/subscriptionBilling.types";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Subscription plan action failed.";

export const useSubscriptionPlans = () => {
  const [items, setItems] = React.useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  const fetchPlans = React.useCallback(async () => {
    setIsLoading(true);

    try {
      setItems(await listSubscriptionPlansRequest({ limit: 100, page: 1 }));
    } catch (error) {
      err(getErrorMessage(error));
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  const filteredItems = React.useMemo(
    () =>
      items.filter((item) =>
        matchesSearch(
          [
            item.name,
            item.planCode,
            item.type,
            item.subtype,
            item.defaultStorageLabel,
            item.defaultPeopleLimit.toString(),
            item.status,
          ],
          searchQuery,
        ),
      ),
    [items, searchQuery],
  );

  const addSubscriptionPlan = React.useCallback(
    async (values: SubscriptionPlanFormValues) => {
      try {
        await createSubscriptionPlanRequest(values);
        success("Subscription plan created successfully.");
        await fetchPlans();
      } catch (error) {
        err(getErrorMessage(error));
        throw error;
      }
    },
    [fetchPlans],
  );

  const updateSubscriptionPlan = React.useCallback(
    async (id: string, values: SubscriptionPlanFormValues) => {
      try {
        await updateSubscriptionPlanRequest(id, values);
        success("Subscription plan updated successfully.");
        await fetchPlans();
      } catch (error) {
        err(getErrorMessage(error));
        throw error;
      }
    },
    [fetchPlans],
  );

  const deleteSubscriptionPlan = React.useCallback(async (id: string) => {
    try {
      await deleteSubscriptionPlanRequest(id, "Archived from Subscription Billing.");
      success("Subscription plan deleted successfully.");
      await fetchPlans();
    } catch (error) {
      err(getErrorMessage(error));
      throw error;
    }
  }, [fetchPlans]);

  return {
    addSubscriptionPlan,
    deleteSubscriptionPlan,
    filteredItems,
    isLoading,
    items,
    searchQuery,
    setSearchQuery,
    updateSubscriptionPlan,
  };
};
