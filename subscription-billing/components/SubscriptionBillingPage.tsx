import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ConfirmationModal from "../../../../shared/components/ConfirmationModal";
import { useAgreementKeys } from "../hooks/useAgreementKeys";
import { useCouponCodes } from "../hooks/useCouponCodes";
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
} from "../utils/subscriptionBilling.constants";
import { CreateSubscriptionBilling, SubscriptionPlanCreate } from "./create";
import { AgreementKeyFormModal } from "./create/agreement-key";
import { CouponCodeFormModal } from "./create/coupon-code";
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

const SubscriptionBillingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as { subscriptionBillingTab?: unknown } | null;
  const initialTab = isSubscriptionBillingTabId(routeState?.subscriptionBillingTab)
    ? routeState.subscriptionBillingTab
    : undefined;
  const billing = useSubscriptionBilling(initialTab);
  const tenantsInstitutes = useTenantsInstitutes();
  const subscriptionPlans = useSubscriptionPlans();
  const couponCodes = useCouponCodes();
  const agreementKeys = useAgreementKeys();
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

  const dynamicPlanOptions = React.useMemo(
    () => subscriptionPlans.items.map((plan) => ({ label: plan.name, value: plan.name })),
    [subscriptionPlans.items],
  );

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
    (values: CouponCodeFormValues, id?: string) => {
      if (couponModalMode === "edit" && id) {
        couponCodes.updateCouponCode(id, values);
      } else {
        couponCodes.addCouponCode(values);
      }

      closeCouponModal();
    },
    [closeCouponModal, couponCodes, couponModalMode],
  );

  const handleAgreementKeySubmit = React.useCallback(
    (values: AgreementKeyFormValues, id?: string) => {
      if (agreementModalMode === "edit" && id) {
        agreementKeys.updateAgreementKey(id, values);
      } else {
        agreementKeys.addAgreementKey(values);
      }

      closeAgreementKeyModal();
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

  const confirmDelete = React.useCallback(() => {
    if (!pendingDelete) {
      return;
    }

    if (pendingDelete.type === "subscription-plan") {
      subscriptionPlans.deleteSubscriptionPlan(pendingDelete.id);
    }

    if (pendingDelete.type === "coupon-code") {
      couponCodes.deleteCouponCode(pendingDelete.id);
    }

    if (pendingDelete.type === "agreement-key") {
      agreementKeys.deleteAgreementKey(pendingDelete.id);
    }

    setPendingDelete(null);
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

  return (
    <section className={styles.page}>
      <div className={styles.shell}>
        {/* TODO(EPIC-6 permissions): Wrap header/create triggers with PermissionGuard / check authContext */}
        <SubscriptionBillingHeader
          currentCount={activeListState.currentCount}
          onCreate={() => setIsCreateModalOpen(true)}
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
            isLoading={tenantsInstitutes.isLoading}
            items={tenantsInstitutes.filteredItems}
          />
        ) : null}

        {/* TODO(EPIC-6 permissions): Integrate PermissionGuard to restrict edit/delete options in plans list */}
        {billing.activeTab === "subscription-plans" ? (
          <SubscriptionPlansList
            isLoading={subscriptionPlans.isLoading}
            items={subscriptionPlans.filteredItems}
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

        {/* TODO(EPIC-6 permissions): Integrate PermissionGuard to restrict edit/delete options in coupons list */}
        {billing.activeTab === "coupon-codes" ? (
          <CouponCodesList
            isLoading={couponCodes.isLoading}
            items={couponCodes.filteredItems}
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

        {/* TODO(EPIC-6 permissions): Integrate PermissionGuard to restrict edit/delete/revoke options in agreement keys list */}
        {billing.activeTab === "agreement-keys" ? (
          <AgreementKeysList
            isLoading={agreementKeys.isLoading}
            items={agreementKeys.filteredItems}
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
          description={`Are you sure you want to delete ${pendingDelete?.label ?? "this item"}? This action only removes the local item until backend delete is connected.`}
          confirmLabel="Delete"
          onClose={closeDeleteConfirmation}
          onConfirm={confirmDelete}
        />
      </div>
    </section>
  );
};

export default SubscriptionBillingPage;
