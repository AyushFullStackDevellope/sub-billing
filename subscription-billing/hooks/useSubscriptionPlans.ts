import React from "react";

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

const toCents = (value: string) => Math.round(Number(value || 0) * 100);
let localSubscriptionPlanItems: SubscriptionPlan[] = [];

const getDefaultOptionValue = (options: SubscriptionPlanFormValues["storageOptions"]) =>
  options.find((option) => option.isDefault)?.value ?? options[0]?.value ?? "";

export const useSubscriptionPlans = () => {
  const [items, setItems] = React.useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const fetchPlans = async () => {
      setIsLoading(true);

      try {
        if (localSubscriptionPlanItems.length > 0) {
          setItems(localSubscriptionPlanItems);
          return;
        }

        const plans = await listSubscriptionPlansRequest();
        localSubscriptionPlanItems = plans;
        setItems(plans);
      } catch (error) {
        console.error("Failed to fetch subscription plans:", error);
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchPlans();
  }, []);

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

  const mapFormValuesToPlan = React.useCallback(
    (values: SubscriptionPlanFormValues, existing?: SubscriptionPlan): SubscriptionPlan => {
      const defaultStorage = getDefaultOptionValue(values.storageOptions);
      const defaultPeopleLimit = getDefaultOptionValue(values.userLimitOptions);
      const defaultAiCredits = getDefaultOptionValue(values.aiCreditOptions);

      // TODO: Backend update should be version-safe so existing tenant plan snapshots are not broken.
      return {
        id: existing?.id ?? `plan-${Date.now()}`,
        aiCreditLimit: Number(defaultAiCredits || 0),
        billingCycle: values.billingCycle === "yearly" ? "yearly" : "monthly",
        country: values.country,
        currency: values.currency === "₹" ? "INR" : values.currency,
        defaultPeopleLimit: Number(defaultPeopleLimit || 0),
        defaultStorageLabel: defaultStorage ? `${defaultStorage} GB` : "",
        description: values.description.trim(),
        displayOrder: existing?.displayOrder ?? items.length + 1,
        features: values.features.map((feature) => feature.label.trim()).filter(Boolean),
        halfYearlyPriceCents: toCents(values.halfYearlyPrice),
        instituteLimit: Number(values.instituteCount || 0),
        monthlyPriceCents: toCents(values.monthlyPrice),
        name: values.planName.trim(),
        planCode: values.planCode.trim(),
        priceCents: toCents(values.monthlyPrice),
        quarterlyPriceCents: toCents(values.quarterlyPrice),
        status: values.status.toLowerCase() as SubscriptionPlan["status"],
        storageOptions: values.storageOptions,
        subtype: values.subtype,
        trialDays: values.trialEnabled ? Number(values.trialDays || 0) : 0,
        type: values.type,
        userLimitOptions: values.userLimitOptions,
        yearlyPriceCents: toCents(values.yearlyPrice),
        aiCreditOptions: values.aiCreditOptions,
      };
    },
    [items.length],
  );

  const addSubscriptionPlan = React.useCallback(
    async (values: SubscriptionPlanFormValues) => {
      const nextPlan = mapFormValuesToPlan(values);

      try {
        // TODO(EPIC-6 backend): Use the returned plan from the API response instead of locally mapped plan.
        await createSubscriptionPlanRequest(values);
      } catch (error) {
        console.error("Failed to create subscription plan via API, using local fallback:", error);
      }

      // TODO(EPIC-6 backend): Remove local fallback once backend create is confirmed working.
      setItems((currentItems) => [nextPlan, ...currentItems]);
      localSubscriptionPlanItems = [nextPlan, ...localSubscriptionPlanItems];
    },
    [mapFormValuesToPlan],
  );

  const updateSubscriptionPlan = React.useCallback(
    async (id: string, values: SubscriptionPlanFormValues) => {
      try {
        // TODO(EPIC-6 backend): Use the returned plan from the API response instead of locally mapped plan.
        await updateSubscriptionPlanRequest(id, values);
      } catch (error) {
        console.error("Failed to update subscription plan via API, using local fallback:", error);
      }

      // TODO(EPIC-6 backend): Remove local fallback once backend update is confirmed working.
      setItems((currentItems) => {
        const nextItems = currentItems.map((item) =>
          item.id === id ? mapFormValuesToPlan(values, item) : item,
        );
        localSubscriptionPlanItems = nextItems;

        return nextItems;
      });
    },
    [mapFormValuesToPlan],
  );

  const deleteSubscriptionPlan = React.useCallback(async (id: string) => {
    try {
      // TODO(EPIC-6 backend): Replace with backend delete/archive API confirmation.
      await deleteSubscriptionPlanRequest(id);
    } catch (error) {
      console.error("Failed to delete subscription plan via API, using local fallback:", error);
    }

    // TODO(EPIC-6 backend): Remove local fallback once backend delete is confirmed working.
    setItems((currentItems) => {
      const nextItems = currentItems.filter((item) => item.id !== id);
      localSubscriptionPlanItems = nextItems;
      return nextItems;
    });
  }, []);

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
