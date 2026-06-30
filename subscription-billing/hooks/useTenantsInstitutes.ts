import React from "react";

import { listTenantsInstitutesRequest } from "../services";
import type { TenantInstituteSubscription } from "../types/subscriptionBilling.types";
import { fallbackTenantsInstitutes } from "../utils";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

type AssignedUserInput = TenantInstituteSubscription["assignedUser"];

export const useTenantsInstitutes = () => {
  const [items, setItems] = React.useState<TenantInstituteSubscription[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    let isMounted = true;

    setIsLoading(true);
    listTenantsInstitutesRequest({ limit: 100, page: 1 })
      .then((rows) => {
        if (isMounted) {
          // TODO(EPIC-6 institutes API): remove fallback once backend listing returns tenant/institute rows.
          setItems(rows.length > 0 ? rows : fallbackTenantsInstitutes);
        }
      })
      .catch(() => {
        if (isMounted) {
          // TODO(EPIC-6 institutes API): remove fallback once backend listing is finalized.
          setItems(fallbackTenantsInstitutes);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const assignUser = React.useCallback((id: string, assignedUser: AssignedUserInput) => {
    // TODO(EPIC-6 institutes API): replace local assign user update with middleware API later.
    setItems((currentItems) =>
      currentItems.map((item) => (item.id === id ? { ...item, assignedUser } : item)),
    );
  }, []);

  const filteredItems = React.useMemo(
    () =>
      items.filter((item) =>
        matchesSearch(
          [
            item.tenantName,
            item.tenantType,
            item.instituteName,
            item.instituteType,
            item.instituteSubtype,
            item.planName,
            item.signupProgress,
            item.billingEmail,
            item.assignedUser.name,
            item.assignedUser.email,
            item.assignedUser.phone,
            item.status,
          ],
          searchQuery,
        ),
      ),
    [items, searchQuery],
  );

  return {
    assignUser,
    filteredItems,
    isLoading,
    items,
    searchQuery,
    setSearchQuery,
  };
};
