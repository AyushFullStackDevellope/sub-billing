// Route-level page coordinator for EPIC-6 Subscription & Billing.
// It composes hooks/components and keeps API calls inside hooks/services.
import useMediaQuery from "@mui/material/useMediaQuery";
import { ChartNoAxesColumn, LayoutGrid, List, Plus, Rows3, Undo2 } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { Button } from "../../../../../components/common/index";
import HeaderBar from "../../../../../components/listing/HeaderBar";
import {
  type ListingFilterConfig,
  type ListingViewMode,
  useListingViewMode,
} from "../../../../../components/listing/index";
import MobileOverflowMenu from "../../../../../components/listing/MobileOverflowMenu";
import {
  listingHeaderIconButtonActiveSx,
  listingHeaderIconButtonSx,
} from "../../../../../components/listing/styles/index";
import { useAuth } from "../../../../../context/AuthContext";
import ConfirmationModal from "../../../../../shared/components/ConfirmationModal";
import AgreementKeyFormModal from "../../agreement-keys/components/AgreementKeyFormModal";
import AgreementKeysList from "../../agreement-keys/components/AgreementKeysList";
import { useAgreementKeys } from "../../agreement-keys/hooks/useAgreementKeys";
import type {
  AgreementKey,
  AgreementKeyFormValues,
} from "../../agreement-keys/types/agreementKeys.types";
import CouponCodeFormModal from "../../coupon-codes/components/CouponCodeFormModal";
import CouponCodesList from "../../coupon-codes/components/CouponCodesList";
import { useCouponCodes } from "../../coupon-codes/hooks/useCouponCodes";
import type { CouponCode, CouponCodeFormValues } from "../../coupon-codes/types/couponCodes.types";
import SubscriptionPlanCreate from "../../subscription-plans/components/create/SubscriptionPlanCreate";
import SubscriptionPlansList from "../../subscription-plans/components/SubscriptionPlansList";
import { useSubscriptionPlans } from "../../subscription-plans/hooks/useSubscriptionPlans";
import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../../subscription-plans/types/subscriptionPlans.types";
import InstituteDetailPage from "../../tenant-institutes/components/InstituteDetailPage";
import TenantsInstitutesList from "../../tenant-institutes/components/TenantsInstitutesList";
import { useInstituteDetail } from "../../tenant-institutes/hooks/useInstituteDetail";
import { useTenantsInstitutes } from "../../tenant-institutes/hooks/useTenantsInstitutes";
import {
  SUBSCRIPTION_BILLING_TABS,
  subscriptionBillingCreateOptionPermissionKeys,
  subscriptionBillingPermissions,
  subscriptionBillingTabPermissionKeys,
} from "../constants/subscriptionBilling.constants";
import { useSubscriptionBilling } from "../hooks/useSubscriptionBilling";
import { useSubscriptionBillingDeleteActions } from "../hooks/useSubscriptionBillingDeleteActions";
import styles from "../styles/SubscriptionBilling.module.css";
import type {
  SubscriptionBillingModalMode,
  SubscriptionBillingTabId,
} from "../types/subscriptionBilling.types";
import CreateSubscriptionBilling from "./CreateSubscriptionBilling";
import SubscriptionBillingTabs from "./SubscriptionBillingTabs";

const isSubscriptionBillingTabId = (value: unknown): value is SubscriptionBillingTabId =>
  typeof value === "string" && SUBSCRIPTION_BILLING_TABS.some((tab) => tab.id === value);

const viewModeOrder: ListingViewMode[] = ["table", "card", "compact"];

const listKeyPrefixByTab: Record<SubscriptionBillingTabId, string> = {
  "tenants-institutes": "tenants",
  "subscription-plans": "plans",
  "coupon-codes": "coupons",
  "agreement-keys": "agreementKeys",
};

const SubscriptionBillingPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { instituteId, tenantId } = useParams<{ instituteId: string; tenantId: string }>();
  const { hasPermission } = useAuth();
  const pathTabSegment = location.pathname.split("/").pop();
  const activeTab = isSubscriptionBillingTabId(pathTabSegment)
    ? pathTabSegment
    : SUBSCRIPTION_BILLING_TABS[0].id;
  const setActiveTab = React.useCallback(
    (tabId: SubscriptionBillingTabId) => navigate(`/admin/subscription-billing/${tabId}`),
    [navigate],
  );
  const visibleTabs = React.useMemo(
    () =>
      SUBSCRIPTION_BILLING_TABS.filter((tab) =>
        hasPermission(subscriptionBillingTabPermissionKeys[tab.id]),
      ),
    [hasPermission],
  );
  const billing = useSubscriptionBilling();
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
  const [planCreateMode, setPlanCreateMode] = React.useState<SubscriptionBillingModalMode | null>(
    null,
  );
  const [selectedSubscriptionPlan, setSelectedSubscriptionPlan] =
    React.useState<SubscriptionPlan | null>(null);
  const {
    pendingDelete,
    setPendingDelete,
    pendingRevoke,
    setPendingRevoke,
    closeDeleteConfirmation,
    closeRevokeConfirmation,
    confirmDelete,
    confirmRevoke,
    deleteConfirmationLabel,
    revokeConfirmationLabel,
  } = useSubscriptionBillingDeleteActions({ agreementKeys, couponCodes, subscriptionPlans });
  const instituteDetail = useInstituteDetail(tenantId, instituteId, tenantsInstitutes.items);
  const canCreate = hasPermission(subscriptionBillingPermissions.create);
  const canOpenCreateModal = Object.values(subscriptionBillingCreateOptionPermissionKeys).some(
    (permissionKey) => hasPermission(permissionKey),
  );
  const canDelete = hasPermission(subscriptionBillingPermissions.delete);
  const canEdit = hasPermission(subscriptionBillingPermissions.edit);
  const canRevoke = hasPermission(subscriptionBillingPermissions.revoke);
  const canSupportUpdate = hasPermission(subscriptionBillingPermissions.supportUpdate);
  const isMobile = useMediaQuery("(max-width: 640px)");
  const viewModeIcon =
    effectiveViewMode === "table" ? (
      <List size={18} />
    ) : effectiveViewMode === "card" ? (
      <LayoutGrid size={18} />
    ) : (
      <Rows3 size={18} />
    );
  const viewModeLabel =
    effectiveViewMode === "table"
      ? t("app.subscriptionBilling.page.viewMode.list")
      : effectiveViewMode === "card"
        ? t("app.subscriptionBilling.page.viewMode.card")
        : t("app.subscriptionBilling.page.viewMode.compact");
  const mobileOverflowActions = React.useMemo(
    () => [
      {
        id: "analytics",
        label: t("app.subscriptionBilling.page.actions.analytics"),
        icon: <ChartNoAxesColumn size={16} />,
      },
      {
        id: "history",
        label: t("app.subscriptionBilling.page.actions.history"),
        icon: <Undo2 size={16} />,
      },
    ],
    [t],
  );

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

      setActiveTab("subscription-plans");
      setPlanCreateMode(mode);
      setSelectedSubscriptionPlan(plan);
    },
    [navigate, setActiveTab],
  );

  const closeSubscriptionPlanCreate = React.useCallback(() => {
    setPlanCreateMode(null);
    setSelectedSubscriptionPlan(null);
    setActiveTab("subscription-plans");
  }, [setActiveTab]);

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

  const activeListState = React.useMemo(() => {
    const keyPrefix = listKeyPrefixByTab[activeTab];
    const base = {
      placeholder: t(`app.subscriptionBilling.${keyPrefix}.searchPlaceholder`),
      title: t(`app.subscriptionBilling.${keyPrefix}.title`),
    };

    if (activeTab === "subscription-plans") {
      return {
        ...base,
        currentCount: subscriptionPlans.filteredItems.length,
        searchQuery: subscriptionPlans.searchQuery,
        setSearchQuery: subscriptionPlans.setSearchQuery,
        totalCount: subscriptionPlans.items.length,
      };
    }

    if (activeTab === "coupon-codes") {
      return {
        ...base,
        currentCount: couponCodes.filteredItems.length,
        searchQuery: couponCodes.searchQuery,
        setSearchQuery: couponCodes.setSearchQuery,
        totalCount: couponCodes.items.length,
      };
    }

    if (activeTab === "agreement-keys") {
      return {
        ...base,
        currentCount: agreementKeys.filteredItems.length,
        searchQuery: agreementKeys.searchQuery,
        setSearchQuery: agreementKeys.setSearchQuery,
        totalCount: agreementKeys.items.length,
      };
    }

    return {
      ...base,
      currentCount: tenantsInstitutes.filteredItems.length,
      searchQuery: tenantsInstitutes.searchQuery,
      setSearchQuery: tenantsInstitutes.setSearchQuery,
      totalCount: tenantsInstitutes.items.length,
    };
  }, [
    agreementKeys.filteredItems.length,
    agreementKeys.items.length,
    agreementKeys.searchQuery,
    agreementKeys.setSearchQuery,
    activeTab,
    couponCodes.filteredItems.length,
    couponCodes.items.length,
    couponCodes.searchQuery,
    couponCodes.setSearchQuery,
    subscriptionPlans.filteredItems.length,
    subscriptionPlans.items.length,
    subscriptionPlans.searchQuery,
    subscriptionPlans.setSearchQuery,
    t,
    tenantsInstitutes.filteredItems.length,
    tenantsInstitutes.items.length,
    tenantsInstitutes.searchQuery,
    tenantsInstitutes.setSearchQuery,
  ]);

  const activeFilterConfig: ListingFilterConfig = React.useMemo(() => {
    const source =
      activeTab === "subscription-plans"
        ? subscriptionPlans
        : activeTab === "coupon-codes"
          ? couponCodes
          : activeTab === "agreement-keys"
            ? agreementKeys
            : tenantsInstitutes;

    return {
      config: source.filterConfig,
      draftState: source.draftFilters,
      chips: source.filterChips,
      drawerOpen: source.isFilterDrawerOpen,
      onOpenDrawer: source.openFilterDrawer,
      onCloseDrawer: source.closeFilterDrawer,
      onChange: source.setDraftFilterValue,
      onSetGroupBy: source.setDraftGroupBy,
      onSetSortBy: source.setDraftSortBy,
      onApply: source.applyFilters,
      onCancel: source.cancelFilterDraft,
      onClearAll: source.clearAllFilters,
      onRemoveChip: source.removeAppliedFilter,
      hasDraftChanges: source.hasDraftChanges,
      hasAppliedValues: source.hasAppliedValues,
    };
  }, [activeTab, agreementKeys, couponCodes, subscriptionPlans, tenantsInstitutes]);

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
        onBack={() => navigate("/admin/subscription-billing/tenants-institutes")}
      />
    );
  }

  return (
    <section className={styles.page}>
      <div className={styles.shell}>
        <HeaderBar
          header={{
            title: activeListState.title,
            count: {
              current: activeListState.currentCount,
              total: activeListState.totalCount,
            },
            search: {
              value: activeListState.searchQuery,
              onChange: activeListState.setSearchQuery,
              placeholder: activeListState.placeholder,
              ariaLabel: activeListState.placeholder,
            },
            filter: {
              label: t("app.subscriptionBilling.actions.filter"),
              onClick: activeFilterConfig.onOpenDrawer,
              activeCount: activeFilterConfig.chips.length,
            },
            extraControls: (
              <>
                {!isMobile ? (
                  <>
                    <Button
                      variant="secondary"
                      aria-label={t("app.subscriptionBilling.page.actions.analytics")}
                      sx={listingHeaderIconButtonSx}
                    >
                      <ChartNoAxesColumn size={18} />
                    </Button>
                    <Button
                      variant="secondary"
                      aria-label={t("app.subscriptionBilling.page.actions.history")}
                      sx={listingHeaderIconButtonSx}
                    >
                      <Undo2 size={18} />
                    </Button>
                  </>
                ) : null}
                {!isMobile && responsiveViewMode === "table" ? (
                  <Button
                    variant="secondary"
                    aria-label={viewModeLabel}
                    onClick={handleCycleViewMode}
                    sx={listingHeaderIconButtonActiveSx}
                  >
                    {viewModeIcon}
                  </Button>
                ) : null}
                {isMobile ? (
                  <MobileOverflowMenu
                    actions={mobileOverflowActions}
                    buttonAriaLabel={t("app.subscriptionBilling.page.moreActions")}
                    buttonSx={listingHeaderIconButtonSx}
                  />
                ) : null}
              </>
            ),
            actions: canOpenCreateModal
              ? [
                  {
                    id: "create",
                    label: t("app.subscriptionBilling.actions.create"),
                    icon: <Plus size={18} />,
                    onClick: () => setIsCreateModalOpen(true),
                    priority: "primary",
                  },
                ]
              : [],
            actionsMenuLabel: t("app.subscriptionBilling.page.moreActions"),
          }}
        />
        <SubscriptionBillingTabs
          activeTab={activeTab}
          tabs={visibleTabs}
          onTabChange={setActiveTab}
        />

        {activeTab === "tenants-institutes" ? (
          <TenantsInstitutesList
            canAssignUser={canSupportUpdate}
            assigningId={tenantsInstitutes.assigningId}
            filter={activeFilterConfig}
            isLoading={tenantsInstitutes.isLoading}
            items={tenantsInstitutes.filteredItems}
            viewMode={effectiveViewMode}
            onAssignUsers={tenantsInstitutes.assignUsers}
            onView={(item) =>
              navigate(
                `/admin/subscription-billing/institutes/${encodeURIComponent(
                  item.tenantId,
                )}/${encodeURIComponent(item.instituteId)}`,
              )
            }
          />
        ) : null}

        {activeTab === "subscription-plans" ? (
          <SubscriptionPlansList
            canCreate={canCreate}
            canDelete={canDelete}
            canEdit={canEdit}
            filter={activeFilterConfig}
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

        {activeTab === "coupon-codes" ? (
          <CouponCodesList
            canCreate={canCreate}
            canDelete={canDelete}
            canEdit={canEdit}
            filter={activeFilterConfig}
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

        {activeTab === "agreement-keys" ? (
          <AgreementKeysList
            canCreate={canCreate}
            canDelete={canDelete}
            canEdit={canEdit}
            canRevoke={canRevoke}
            filter={activeFilterConfig}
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
            onRevoke={(agreementKey) =>
              setPendingRevoke({
                id: agreementKey.id,
                label: agreementKey.keyName,
              })
            }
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
          title={t("app.subscriptionBilling.deleteConfirm.title")}
          description={deleteConfirmationLabel}
          confirmLabel={t("app.subscriptionBilling.actions.delete")}
          onClose={closeDeleteConfirmation}
          onConfirm={confirmDelete}
        />
        <ConfirmationModal
          open={Boolean(pendingRevoke)}
          title={t("app.subscriptionBilling.revokeConfirm.title")}
          description={revokeConfirmationLabel}
          confirmLabel={t("app.subscriptionBilling.actions.revoke")}
          onClose={closeRevokeConfirmation}
          onConfirm={confirmRevoke}
        />
      </div>
    </section>
  );
};

export default SubscriptionBillingPage;
