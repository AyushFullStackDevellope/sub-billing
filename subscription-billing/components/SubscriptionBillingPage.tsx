import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { type ListingViewMode, useListingViewMode } from "../../../../components/listing";
import { useAuth } from "../../../../context/AuthContext";
import ConfirmationModal from "../../../../shared/components/ConfirmationModal";
import { useAgreementKeys } from "../hooks/useAgreementKeys";
import { useCouponCodes } from "../hooks/useCouponCodes";
import { useInstituteDetail } from "../hooks/useInstituteDetail";
import { useSubscriptionBilling } from "../hooks/useSubscriptionBilling";
import { useSubscriptionPlans } from "../hooks/useSubscriptionPlans";
import { useTenantsInstitutes } from "../hooks/useTenantsInstitutes";
import styles from "../styles/SubscriptionBilling.module.css";
import type {
  AgreementKey,
  AgreementKeyFormValues,
  CouponCode,
  CouponCodeFormValues,
  SubscriptionBillingModalMode,
  SubscriptionBillingTabId,
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../types/subscriptionBilling.types";
import {
  SUBSCRIPTION_BILLING_TABS,
  subscriptionBillingListHeaderConfig,
  subscriptionBillingPermissions,
} from "../utils/subscriptionBilling.constants";
import { CreateSubscriptionBilling, SubscriptionPlanCreate } from "./create";
import { AgreementKeyFormModal } from "./create/agreement-key";
import { CouponCodeFormModal } from "./create/coupon-code";
import { InstituteDetailPage } from "./details";
import {
  AgreementKeysList,
  CouponCodesList,
  SubscriptionPlansList,
  TenantsInstitutesList,
} from "./lists";
import SubscriptionBillingHeader from "./SubscriptionBillingHeader";
import SubscriptionBillingTabs from "./SubscriptionBillingTabs";

type PendingDeleteItem =
  | { id: string; label: string; type: "agreement-key" }
  | { id: string; label: string; type: "coupon-code" }
  | { id: string; label: string; type: "subscription-plan" };

const isSubscriptionBillingTabId = (value: unknown): value is SubscriptionBillingTabId =>
  typeof value === "string" && SUBSCRIPTION_BILLING_TABS.some((tab) => tab.id === value);

const viewModeOrder: ListingViewMode[] = ["table", "card", "compact"];

const SubscriptionBillingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { instituteId, tenantId } = useParams<{ instituteId: string; tenantId: string }>();
  const { hasPermission } = useAuth();
  const routeState = location.state as { subscriptionBillingTab?: unknown } | null;
  const initialTab = isSubscriptionBillingTabId(routeState?.subscriptionBillingTab)
    ? routeState.subscriptionBillingTab
    : undefined;
  const billing = useSubscriptionBilling(initialTab);
  const tenantsInstitutes = useTenantsInstitutes();
  const subscriptionPlans = useSubscriptionPlans();
  const couponCodes = useCouponCodes();
  const agreementKeys = useAgreementKeys();
  const [viewMode, setViewMode] = React.useState<ListingViewMode>("table");
  const responsiveViewMode = useListingViewMode();
  const effectiveViewMode = responsiveViewMode === "table" ? viewMode : responsiveViewMode;
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [couponModalMode, setCouponModalMode] =
    React.useState<SubscriptionBillingModalMode>("create");
  const [selectedCouponCode, setSelectedCouponCode] = React.useState<CouponCode | null>(null);
  const [agreementModalMode, setAgreementModalMode] =
    React.useState<SubscriptionBillingModalMode>("create");
  const [selectedAgreementKey, setSelectedAgreementKey] = React.useState<AgreementKey | null>(null);
  const [planCreateMode, setPlanCreateMode] =
    React.useState<SubscriptionBillingModalMode | null>(null);
  const [selectedSubscriptionPlan, setSelectedSubscriptionPlan] =
    React.useState<SubscriptionPlan | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<PendingDeleteItem | null>(null);
  const instituteDetail = useInstituteDetail(tenantId, instituteId, tenantsInstitutes.items);
  const canCreate = hasPermission(subscriptionBillingPermissions.create);
  const canDelete = hasPermission(subscriptionBillingPermissions.delete);
  const canEdit = hasPermission(subscriptionBillingPermissions.edit);
  const canRevoke = hasPermission(subscriptionBillingPermissions.revoke);
  const canSupportUpdate = hasPermission(subscriptionBillingPermissions.supportUpdate);

  const dynamicPlanOptions = React.useMemo(
    () => subscriptionPlans.items.map((plan) => ({ label: plan.name, value: plan.name })),
    [subscriptionPlans.items],
  );

  const handleCycleViewMode = React.useCallback(() => {
    setViewMode((current) => {
      const index = viewModeOrder.indexOf(current);
      return viewModeOrder[(index + 1) % viewModeOrder.length];
    });
  }, []);

  const openCouponModal = React.useCallback(
    (mode: SubscriptionBillingModalMode, couponCode: CouponCode | null = null) => {
      setCouponModalMode(mode);
      setSelectedCouponCode(couponCode);
      billing.openCouponModal();
    },
    [billing],
  );

  const openAgreementKeyModal = React.useCallback(
    (mode: SubscriptionBillingModalMode, agreementKey: AgreementKey | null = null) => {
      setAgreementModalMode(mode);
      setSelectedAgreementKey(agreementKey);
      billing.openAgreementKeyModal();
    },
    [billing],
  );

  const closeCouponModal = React.useCallback(() => {
    billing.closeCouponModal();
    setSelectedCouponCode(null);
  }, [billing]);

  const closeAgreementKeyModal = React.useCallback(() => {
    billing.closeAgreementKeyModal();
    setSelectedAgreementKey(null);
  }, [billing]);

  const handleCouponSubmit = React.useCallback(
    async (values: CouponCodeFormValues, id?: string) => {
      try {
        if (couponModalMode === "edit" && id) {
          await couponCodes.updateCouponCode(id, values);
        } else {
          await couponCodes.addCouponCode(values);
        }

        closeCouponModal();
      } catch {
        // Toast is handled in the hook; keep the modal open so the user can correct inputs.
      }
    },
    [closeCouponModal, couponCodes, couponModalMode],
  );

  const handleAgreementKeySubmit = React.useCallback(
    async (values: AgreementKeyFormValues, id?: string) => {
      try {
        if (agreementModalMode === "edit" && id) {
          await agreementKeys.updateAgreementKey(id, values);
        } else {
          await agreementKeys.addAgreementKey(values);
        }

        closeAgreementKeyModal();
      } catch {
        // Toast is handled in the hook; keep the modal open so the user can correct inputs.
      }
    },
    [agreementKeys, agreementModalMode, closeAgreementKeyModal],
  );

  const openSubscriptionPlanCreate = React.useCallback(
    (mode: SubscriptionBillingModalMode, plan: SubscriptionPlan | null = null) => {
      if (mode === "create") {
        navigate("/admin/subscription-billing/plans/create");
        return;
      }

      billing.setActiveTab("subscription-plans");
      setPlanCreateMode(mode);
      setSelectedSubscriptionPlan(plan);
    },
    [billing, navigate],
  );

  const closeSubscriptionPlanCreate = React.useCallback(() => {
    setPlanCreateMode(null);
    setSelectedSubscriptionPlan(null);
    billing.setActiveTab("subscription-plans");
  }, [billing]);

  const handleSubscriptionPlanSubmit = React.useCallback(
    async (values: SubscriptionPlanFormValues, id?: string) => {
      if (planCreateMode === "edit" && id) {
        await subscriptionPlans.updateSubscriptionPlan(id, values);
      } else {
        await subscriptionPlans.addSubscriptionPlan(values);
      }

      closeSubscriptionPlanCreate();
    },
    [closeSubscriptionPlanCreate, planCreateMode, subscriptionPlans],
  );

  const closeDeleteConfirmation = React.useCallback(() => {
    setPendingDelete(null);
  }, []);

  const confirmDelete = React.useCallback(async () => {
    if (!pendingDelete) {
      return;
    }

    try {
      if (pendingDelete.type === "subscription-plan") {
        await subscriptionPlans.deleteSubscriptionPlan(pendingDelete.id);
      }

      if (pendingDelete.type === "coupon-code") {
        await couponCodes.deleteCouponCode(pendingDelete.id);
      }

      if (pendingDelete.type === "agreement-key") {
        await agreementKeys.deleteAgreementKey(pendingDelete.id);
      }

      setPendingDelete(null);
    } catch {
      // Toast is handled in the hook; keep confirmation open so the user can retry.
    }
  }, [agreementKeys, couponCodes, pendingDelete, subscriptionPlans]);

  const activeListState = React.useMemo(() => {
    if (billing.activeTab === "subscription-plans") {
      const headerConfig = subscriptionBillingListHeaderConfig["subscription-plans"];
      return {
        currentCount: subscriptionPlans.filteredItems.length,
        placeholder: headerConfig.placeholder,
        searchQuery: subscriptionPlans.searchQuery,
        setSearchQuery: subscriptionPlans.setSearchQuery,
        title: headerConfig.title,
        totalCount: subscriptionPlans.items.length,
      };
    }

    if (billing.activeTab === "coupon-codes") {
      const headerConfig = subscriptionBillingListHeaderConfig["coupon-codes"];
      return {
        currentCount: couponCodes.filteredItems.length,
        placeholder: headerConfig.placeholder,
        searchQuery: couponCodes.searchQuery,
        setSearchQuery: couponCodes.setSearchQuery,
        title: headerConfig.title,
        totalCount: couponCodes.items.length,
      };
    }

    if (billing.activeTab === "agreement-keys") {
      const headerConfig = subscriptionBillingListHeaderConfig["agreement-keys"];
      return {
        currentCount: agreementKeys.filteredItems.length,
        placeholder: headerConfig.placeholder,
        searchQuery: agreementKeys.searchQuery,
        setSearchQuery: agreementKeys.setSearchQuery,
        title: headerConfig.title,
        totalCount: agreementKeys.items.length,
      };
    }

    const headerConfig = subscriptionBillingListHeaderConfig["tenants-institutes"];
    return {
      currentCount: tenantsInstitutes.filteredItems.length,
      placeholder: headerConfig.placeholder,
      searchQuery: tenantsInstitutes.searchQuery,
      setSearchQuery: tenantsInstitutes.setSearchQuery,
      title: headerConfig.title,
      totalCount: tenantsInstitutes.items.length,
    };
  }, [
    agreementKeys.filteredItems.length,
    agreementKeys.items.length,
    agreementKeys.searchQuery,
    agreementKeys.setSearchQuery,
    billing.activeTab,
    couponCodes.filteredItems.length,
    couponCodes.items.length,
    couponCodes.searchQuery,
    couponCodes.setSearchQuery,
    subscriptionPlans.filteredItems.length,
    subscriptionPlans.items.length,
    subscriptionPlans.searchQuery,
    subscriptionPlans.setSearchQuery,
    tenantsInstitutes.filteredItems.length,
    tenantsInstitutes.items.length,
    tenantsInstitutes.searchQuery,
    tenantsInstitutes.setSearchQuery,
  ]);

  if (planCreateMode) {
    return (
      <section className={styles.page}>
        <div className={styles.shell}>
          <SubscriptionPlanCreate
            existingPlanCodes={subscriptionPlans.items
              .map((plan) => plan.planCode ?? "")
              .filter(Boolean)}
            initialValue={selectedSubscriptionPlan}
            mode={planCreateMode}
            onClose={closeSubscriptionPlanCreate}
            onSubmit={handleSubscriptionPlanSubmit}
          />
        </div>
      </section>
    );
  }

  if (tenantId && instituteId) {
    return (
      <InstituteDetailPage
        data={instituteDetail.data}
        isLoading={instituteDetail.isLoading}
        onBack={() =>
          navigate("/admin/subscription-billing", {
            state: { subscriptionBillingTab: "tenants-institutes" },
          })
        }
      />
    );
  }

  return (
    <section className={styles.page}>
      <div className={styles.shell}>
        <SubscriptionBillingHeader
          canCreate={canCreate}
          currentCount={activeListState.currentCount}
          effectiveViewMode={effectiveViewMode}
          onCreate={() => setIsCreateModalOpen(true)}
          onCycleViewMode={handleCycleViewMode}
          placeholder={activeListState.placeholder}
          searchQuery={activeListState.searchQuery}
          setSearchQuery={activeListState.setSearchQuery}
          title={activeListState.title}
          totalCount={activeListState.totalCount}
        />
        <SubscriptionBillingTabs
          activeTab={billing.activeTab}
          tabs={SUBSCRIPTION_BILLING_TABS}
          onTabChange={billing.setActiveTab}
        />

        {billing.activeTab === "tenants-institutes" ? (
          <TenantsInstitutesList
            canAssignUser={canSupportUpdate}
            isLoading={tenantsInstitutes.isLoading}
            items={tenantsInstitutes.filteredItems}
            viewMode={effectiveViewMode}
            onAssignUser={(item, assignedUser) =>
              tenantsInstitutes.assignUser(item.id, assignedUser)
            }
            onView={(item) =>
              navigate(
                `/admin/subscription-billing/institutes/${encodeURIComponent(
                  item.tenantId,
                )}/${encodeURIComponent(item.instituteId)}`,
              )
            }
          />
        ) : null}

        {billing.activeTab === "subscription-plans" ? (
          <SubscriptionPlansList
            canCreate={canCreate}
            canDelete={canDelete}
            canEdit={canEdit}
            isLoading={subscriptionPlans.isLoading}
            items={subscriptionPlans.filteredItems}
            viewMode={effectiveViewMode}
            onCreate={() => openSubscriptionPlanCreate("create")}
            onDelete={(plan) =>
              setPendingDelete({
                id: plan.id,
                label: plan.name,
                type: "subscription-plan",
              })
            }
            onEdit={(plan) => openSubscriptionPlanCreate("edit", plan)}
            onView={(plan) => openSubscriptionPlanCreate("view", plan)}
          />
        ) : null}

        {billing.activeTab === "coupon-codes" ? (
          <CouponCodesList
            canCreate={canCreate}
            canDelete={canDelete}
            canEdit={canEdit}
            isLoading={couponCodes.isLoading}
            items={couponCodes.filteredItems}
            viewMode={effectiveViewMode}
            onCreate={() => openCouponModal("create")}
            onDelete={(couponCode) =>
              setPendingDelete({
                id: couponCode.id,
                label: couponCode.code,
                type: "coupon-code",
              })
            }
            onEdit={(couponCode) => openCouponModal("edit", couponCode)}
            onView={(couponCode) => openCouponModal("view", couponCode)}
          />
        ) : null}

        {billing.activeTab === "agreement-keys" ? (
          <AgreementKeysList
            canCreate={canCreate}
            canDelete={canDelete}
            canEdit={canEdit}
            canRevoke={canRevoke}
            isLoading={agreementKeys.isLoading}
            items={agreementKeys.filteredItems}
            viewMode={effectiveViewMode}
            onCreate={() => openAgreementKeyModal("create")}
            onDelete={(agreementKey) =>
              setPendingDelete({
                id: agreementKey.id,
                label: agreementKey.keyName,
                type: "agreement-key",
              })
            }
            onEdit={(agreementKey) => openAgreementKeyModal("edit", agreementKey)}
            onRevoke={(agreementKey) => agreementKeys.revokeAgreementKey(agreementKey.id)}
            onView={(agreementKey) => openAgreementKeyModal("view", agreementKey)}
          />
        ) : null}

        <CouponCodeFormModal
          initialValue={selectedCouponCode}
          mode={couponModalMode}
          open={billing.isCouponModalOpen}
          planOptions={dynamicPlanOptions}
          onClose={closeCouponModal}
          onSubmit={handleCouponSubmit}
        />
        <AgreementKeyFormModal
          initialValue={selectedAgreementKey}
          mode={agreementModalMode}
          open={billing.isAgreementKeyModalOpen}
          onClose={closeAgreementKeyModal}
          onSubmit={handleAgreementKeySubmit}
        />
        <CreateSubscriptionBilling
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreateAgreementKey={() => openAgreementKeyModal("create")}
          onCreateCoupon={() => openCouponModal("create")}
          onCreatePlan={() => {
            setIsCreateModalOpen(false);
            openSubscriptionPlanCreate("create");
          }}
        />
        <ConfirmationModal
          open={Boolean(pendingDelete)}
          title="Delete item"
          description={`Are you sure you want to delete ${pendingDelete?.label ?? "this item"}?`}
          confirmLabel="Delete"
          onClose={closeDeleteConfirmation}
          onConfirm={confirmDelete}
        />
      </div>
    </section>
  );
};

export default SubscriptionBillingPage;
