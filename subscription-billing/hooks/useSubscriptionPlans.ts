import React from "react";

import { listSubscriptionPlansRequest } from "../services/subscriptionBillingApi";
import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../types/subscriptionBilling.types";
import { DUMMY_SUBSCRIPTION_PLANS } from "../utils/subscriptionBilling.constants";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

const toCents = (value: string) => Math.round(Number(value || 0) * 100);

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
        const plans = await listSubscriptionPlansRequest();
        setItems(plans.length > 0 ? plans : DUMMY_SUBSCRIPTION_PLANS);
      } catch (error) {
        console.error("Failed to fetch subscription plans:", error);
        setItems(DUMMY_SUBSCRIPTION_PLANS);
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
    (values: SubscriptionPlanFormValues) => {
      setItems((currentItems) => [mapFormValuesToPlan(values), ...currentItems]);
    },
    [mapFormValuesToPlan],
  );

  const updateSubscriptionPlan = React.useCallback(
    (id: string, values: SubscriptionPlanFormValues) => {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === id ? mapFormValuesToPlan(values, item) : item,
        ),
      );
    },
    [mapFormValuesToPlan],
  );

  return {
    addSubscriptionPlan,
    filteredItems,
    isLoading,
    items,
    searchQuery,
    setSearchQuery,
    updateSubscriptionPlan,
  };
};
