import React from "react";

import { listTenantsInstitutesRequest } from "../services/subscriptionBillingApi";
import type { TenantInstituteSubscription } from "../types/subscriptionBilling.types";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

export const useTenantsInstitutes = () => {
  const [items, setItems] = React.useState<TenantInstituteSubscription[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const fetchTenantsInstitutes = async () => {
      setIsLoading(true);

      try {
        setItems(await listTenantsInstitutesRequest());
      } catch (error) {
        console.error("Failed to fetch tenant institute subscriptions:", error);
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchTenantsInstitutes();
  }, []);

  const filteredItems = React.useMemo(
    () =>
      items.filter((item) =>
        matchesSearch(
          [item.tenantName, item.instituteName, item.planName, item.billingEmail, item.status],
          searchQuery,
        ),
      ),
    [items, searchQuery],
  );

  return {
    filteredItems,
    isLoading,
    items,
    searchQuery,
    setSearchQuery,
  };
};
