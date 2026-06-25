import React from "react";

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
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../types/subscriptionBilling.types";
import { SUBSCRIPTION_BILLING_TABS } from "../utils/subscriptionBilling.constants";
import { CreateSubscriptionBilling, SubscriptionPlanCreate } from "./create";
import { AgreementKeyFormModal } from "./create/agreement-key";
import { CouponCodeFormModal } from "./create/coupon-code";
import { AuditTimelineDrawer, TenantSubscriptionDrawer } from "./drawers";
import {
  AgreementKeysList,
  CouponCodesList,
  SubscriptionPlansList,
  TenantsInstitutesList,
} from "./lists";
import SubscriptionBillingHeader from "./SubscriptionBillingHeader";
import SubscriptionBillingTabs from "./SubscriptionBillingTabs";

const SubscriptionBillingPage: React.FC = () => {
  const billing = useSubscriptionBilling();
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
      billing.setActiveTab("subscription-plans");
      setPlanCreateMode(mode);
      setSelectedSubscriptionPlan(plan);
    },
    [billing],
  );

  const closeSubscriptionPlanCreate = React.useCallback(() => {
    setPlanCreateMode(null);
    setSelectedSubscriptionPlan(null);
    billing.setActiveTab("subscription-plans");
  }, [billing]);

  const handleSubscriptionPlanSubmit = React.useCallback(
    (values: SubscriptionPlanFormValues, id?: string) => {
      if (planCreateMode === "edit" && id) {
        subscriptionPlans.updateSubscriptionPlan(id, values);
      } else {
        subscriptionPlans.addSubscriptionPlan(values);
      }

      closeSubscriptionPlanCreate();
    },
    [closeSubscriptionPlanCreate, planCreateMode, subscriptionPlans],
  );

  const activeListState = React.useMemo(() => {
    if (billing.activeTab === "subscription-plans") {
      return {
        currentCount: subscriptionPlans.filteredItems.length,
        placeholder: "Search plans",
        searchQuery: subscriptionPlans.searchQuery,
        setSearchQuery: subscriptionPlans.setSearchQuery,
        title: "Subscription Plans",
        totalCount: subscriptionPlans.items.length,
      };
    }

    if (billing.activeTab === "coupon-codes") {
      return {
        currentCount: couponCodes.filteredItems.length,
        placeholder: "Search coupons",
        searchQuery: couponCodes.searchQuery,
        setSearchQuery: couponCodes.setSearchQuery,
        title: "Coupon Codes",
        totalCount: couponCodes.items.length,
      };
    }

    if (billing.activeTab === "agreement-keys") {
      return {
        currentCount: agreementKeys.filteredItems.length,
        placeholder: "Search agreement keys",
        searchQuery: agreementKeys.searchQuery,
        setSearchQuery: agreementKeys.setSearchQuery,
        title: "Agreement Keys",
        totalCount: agreementKeys.items.length,
      };
    }

    return {
      currentCount: tenantsInstitutes.filteredItems.length,
      placeholder: "Search tenants, institutes, plans",
      searchQuery: tenantsInstitutes.searchQuery,
      setSearchQuery: tenantsInstitutes.setSearchQuery,
      title: "Tenants & Institutes",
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
            onAudit={billing.openAuditTimeline}
            onViewSubscription={billing.openTenantSubscription}
          />
        ) : null}

        {billing.activeTab === "subscription-plans" ? (
          <SubscriptionPlansList
            isLoading={subscriptionPlans.isLoading}
            items={subscriptionPlans.filteredItems}
            onEdit={(plan) => openSubscriptionPlanCreate("edit", plan)}
            onView={(plan) => openSubscriptionPlanCreate("view", plan)}
          />
        ) : null}

        {billing.activeTab === "coupon-codes" ? (
          <CouponCodesList
            isLoading={couponCodes.isLoading}
            items={couponCodes.filteredItems}
            onEdit={(couponCode) => openCouponModal("edit", couponCode)}
            onView={(couponCode) => openCouponModal("view", couponCode)}
          />
        ) : null}

        {billing.activeTab === "agreement-keys" ? (
          <AgreementKeysList
            isLoading={agreementKeys.isLoading}
            items={agreementKeys.filteredItems}
            onEdit={(agreementKey) => openAgreementKeyModal("edit", agreementKey)}
            onView={(agreementKey) => openAgreementKeyModal("view", agreementKey)}
          />
        ) : null}

        <CouponCodeFormModal
          initialValue={selectedCouponCode}
          mode={couponModalMode}
          open={billing.isCouponModalOpen}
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
          onCreatePlan={() => openSubscriptionPlanCreate("create")}
        />
        <TenantSubscriptionDrawer
          tenantSubscription={billing.tenantSubscription}
          onClose={billing.closeTenantSubscription}
        />
        <AuditTimelineDrawer
          auditTarget={billing.auditTarget}
          onClose={billing.closeAuditTimeline}
        />
      </div>
    </section>
  );
};

export default SubscriptionBillingPage;
