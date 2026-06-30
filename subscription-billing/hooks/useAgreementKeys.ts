import React from "react";

import { err, success } from "../../../../utils/toastHelper";
import {
  createAgreementKeyRequest,
  deleteAgreementKeyRequest,
  listAgreementKeysRequest,
  revokeAgreementKeyRequest,
  updateAgreementKeyRequest,
} from "../services/subscriptionBillingApi";
import type { AgreementKey, AgreementKeyFormValues } from "../types/subscriptionBilling.types";
import { matchesSearch } from "../utils/subscriptionBilling.transforms";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Agreement key action failed.";

export const useAgreementKeys = () => {
  const [items, setItems] = React.useState<AgreementKey[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  const fetchAgreementKeys = React.useCallback(async () => {
    setIsLoading(true);

    try {
      setItems(await listAgreementKeysRequest({ limit: 100, page: 1 }));
    } catch (error) {
      err(getErrorMessage(error));
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchAgreementKeys();
  }, [fetchAgreementKeys]);

  const filteredItems = React.useMemo(
    () =>
      items.filter((item) =>
        matchesSearch(
          [
            item.keyName,
            item.tenantName,
            item.userLimit.toString(),
            item.branchCount.toString(),
            item.storageLimitLabel,
            item.aiCredits.toString(),
            item.status,
          ],
          searchQuery,
        ),
      ),
    [items, searchQuery],
  );

  const addAgreementKey = React.useCallback(
    async (values: AgreementKeyFormValues) => {
      try {
        const createdAgreementKey = await createAgreementKeyRequest(values);
        if (createdAgreementKey.rawAgreementKey && navigator.clipboard) {
          try {
            await navigator.clipboard.writeText(createdAgreementKey.rawAgreementKey);
            success("Agreement key created and copied. It will not be shown again.");
          } catch {
            success("Agreement key created successfully.");
          }
        } else {
          success("Agreement key created successfully.");
        }
        await fetchAgreementKeys();
      } catch (error) {
        err(getErrorMessage(error));
        throw error;
      }
    },
    [fetchAgreementKeys],
  );

  const updateAgreementKey = React.useCallback(
    async (id: string, values: AgreementKeyFormValues) => {
      try {
        await updateAgreementKeyRequest(id, values);
        success("Agreement key updated successfully.");
        await fetchAgreementKeys();
      } catch (error) {
        err(getErrorMessage(error));
        throw error;
      }
    },
    [fetchAgreementKeys],
  );

  const deleteAgreementKey = React.useCallback(async (id: string) => {
    try {
      await deleteAgreementKeyRequest(id);
      success("Agreement key deleted successfully.");
      await fetchAgreementKeys();
    } catch (error) {
      err(getErrorMessage(error));
      throw error;
    }
  }, [fetchAgreementKeys]);

  const revokeAgreementKey = React.useCallback(async (id: string) => {
    try {
      await revokeAgreementKeyRequest(id);
      success("Agreement key revoked successfully.");
      await fetchAgreementKeys();
    } catch (error) {
      err(getErrorMessage(error));
      throw error;
    }
  }, [fetchAgreementKeys]);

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
