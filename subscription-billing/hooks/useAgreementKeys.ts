import React from "react";

import { listAgreementKeysRequest } from "../services/subscriptionBillingApi";
import type { AgreementKey, AgreementKeyFormValues } from "../types/subscriptionBilling.types";
import { DUMMY_AGREEMENT_KEYS } from "../utils/subscriptionBilling.constants";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

export const useAgreementKeys = () => {
  const [items, setItems] = React.useState<AgreementKey[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const fetchAgreementKeys = async () => {
      setIsLoading(true);

      try {
        const agreementKeys = await listAgreementKeysRequest();
        setItems(agreementKeys.length > 0 ? agreementKeys : DUMMY_AGREEMENT_KEYS);
      } catch (error) {
        console.error("Failed to fetch agreement keys:", error);
        setItems(DUMMY_AGREEMENT_KEYS);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchAgreementKeys();
  }, []);

  const filteredItems = React.useMemo(
    () =>
      items.filter((item) =>
        matchesSearch(
          [
            item.keyName,
            item.tenantName,
            item.userCount.toString(),
            item.branchCount.toString(),
            item.peopleLimit.toString(),
            item.storageLimitLabel,
            item.status,
          ],
          searchQuery,
        ),
      ),
    [items, searchQuery],
  );

  const mapFormValuesToAgreementKey = React.useCallback(
    (values: AgreementKeyFormValues, existing?: AgreementKey): AgreementKey => ({
      id: existing?.id ?? `agreement-${Date.now()}`,
      branchCount: Number(values.branchCount),
      expiresAt: values.expiresAt || null,
      issuedAt: values.issuedAt || null,
      keyName: values.keyName.trim(),
      peopleLimit: Number(values.peopleLimit),
      status: values.status.toLowerCase() as AgreementKey["status"],
      storageLimitLabel: values.storageLimitLabel.trim(),
      tenantName: existing?.tenantName ?? "Enterprise Onboarding",
      userCount: Number(values.userCount),
    }),
    [],
  );

  const addAgreementKey = React.useCallback(
    (values: AgreementKeyFormValues) => {
      setItems((currentItems) => [mapFormValuesToAgreementKey(values), ...currentItems]);
    },
    [mapFormValuesToAgreementKey],
  );

  const updateAgreementKey = React.useCallback(
    (id: string, values: AgreementKeyFormValues) => {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === id ? mapFormValuesToAgreementKey(values, item) : item,
        ),
      );
    },
    [mapFormValuesToAgreementKey],
  );

  return {
    addAgreementKey,
    filteredItems,
    isLoading,
    items,
    searchQuery,
    setSearchQuery,
    updateAgreementKey,
  };
};
