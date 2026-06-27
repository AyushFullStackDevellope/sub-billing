import React from "react";

import {
  createAgreementKeyRequest,
  deleteAgreementKeyRequest,
  listAgreementKeysRequest,
  revokeAgreementKeyRequest,
  updateAgreementKeyRequest,
} from "../services/subscriptionBillingApi";
import type { AgreementKey, AgreementKeyFormValues } from "../types/subscriptionBilling.types";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

let localAgreementKeyItems: AgreementKey[] = [];

export const useAgreementKeys = () => {
  const [items, setItems] = React.useState<AgreementKey[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const fetchAgreementKeys = async () => {
      setIsLoading(true);

      try {
        if (localAgreementKeyItems.length > 0) {
          setItems(localAgreementKeyItems);
          return;
        }

        const agreementKeys = await listAgreementKeysRequest();
        localAgreementKeyItems = agreementKeys;
        setItems(agreementKeys);
      } catch (error) {
        console.error("Failed to fetch agreement keys:", error);
        setItems([]);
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
            item.aiCredits.toString(),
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
      aiCredits: Number(values.aiCredits),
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
    async (values: AgreementKeyFormValues) => {
      const nextAgreementKey = mapFormValuesToAgreementKey(values);

      try {
        // TODO(EPIC-6 backend): Use the returned agreement key from the API response instead of locally mapped key.
        await createAgreementKeyRequest(values);
      } catch (error) {
        console.error("Failed to create agreement key via API, using local fallback:", error);
      }

      // TODO(EPIC-6 backend): Remove local fallback once backend create is confirmed working.
      setItems((currentItems) => [nextAgreementKey, ...currentItems]);
      localAgreementKeyItems = [nextAgreementKey, ...localAgreementKeyItems];
    },
    [mapFormValuesToAgreementKey],
  );

  const updateAgreementKey = React.useCallback(
    async (id: string, values: AgreementKeyFormValues) => {
      try {
        // TODO(EPIC-6 backend): Use the returned agreement key from the API response instead of locally mapped key.
        await updateAgreementKeyRequest(id, values);
      } catch (error) {
        console.error("Failed to update agreement key via API, using local fallback:", error);
      }

      // TODO(EPIC-6 backend): Remove local fallback once backend update is confirmed working.
      setItems((currentItems) => {
        const nextItems = currentItems.map((item) =>
          item.id === id ? mapFormValuesToAgreementKey(values, item) : item,
        );
        localAgreementKeyItems = nextItems;
        return nextItems;
      });
    },
    [mapFormValuesToAgreementKey],
  );

  const deleteAgreementKey = React.useCallback(async (id: string) => {
    try {
      // TODO(EPIC-6 backend): Replace with backend delete/archive API confirmation.
      await deleteAgreementKeyRequest(id);
    } catch (error) {
      console.error("Failed to delete agreement key via API, using local fallback:", error);
    }

    // TODO(EPIC-6 backend): Remove local fallback once backend delete is confirmed working.
    setItems((currentItems) => {
      const nextItems = currentItems.filter((item) => item.id !== id);
      localAgreementKeyItems = nextItems;
      return nextItems;
    });
  }, []);

  const revokeAgreementKey = React.useCallback(async (id: string) => {
    try {
      // TODO(EPIC-6 backend): Replace with backend revoke API confirmation.
      await revokeAgreementKeyRequest(id);
    } catch (error) {
      console.error("Failed to revoke agreement key via API, using local fallback:", error);
    }

    // TODO(EPIC-6 backend): Remove local fallback once backend revoke is confirmed working.
    setItems((currentItems) => {
      const nextItems = currentItems.map((item) =>
        item.id === id ? { ...item, status: "revoked" as const } : item,
      );
      localAgreementKeyItems = nextItems;
      return nextItems;
    });
  }, []);

  return {
    addAgreementKey,
    deleteAgreementKey,
    filteredItems,
    isLoading,
    items,
    revokeAgreementKey,
    searchQuery,
    setSearchQuery,
    updateAgreementKey,
  };
};
