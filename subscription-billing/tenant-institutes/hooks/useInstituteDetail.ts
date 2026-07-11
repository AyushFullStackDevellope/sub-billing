// API-first detail state for Tenants & Institutes.
// Fallback sections remain isolated here until Documents, ToS, and full detail APIs are finalized.
import React from "react";
import { useTranslation } from "react-i18next";

import {
  fallbackInstituteDetailActivity,
  fallbackInstituteDetailDocuments,
  fallbackInstituteDetailSignupSteps,
  fallbackInstituteDetailTos,
  fallbackTenantsInstitutes,
} from "../../shared/constants/subscriptionBilling.constants";
import {
  getSignupProgressRequest,
  getSubscriptionEntityActivityRequest,
  getTenantInstituteDetailRequest,
} from "../services/tenantInstitutes.service";
import type {
  AssignedUser,
  InstituteDetailActivity,
  InstituteDetailData,
  InstituteDetailSignupStep,
  TenantInstituteSubscription,
} from "../types/tenantInstitutes.types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Translate = (key: string) => string;

const getDetailAssignedUsers = (institute: TenantInstituteSubscription, translate: Translate) => {
  const sourceUsers = institute.assignedUsers.length
    ? institute.assignedUsers
    : [institute.assignedUser];

  return sourceUsers
    .filter((user) => user.name || user.email || user.phone)
    .map((user) => ({
      email: user.email,
      id: user.id,
      name: user.name || user.email || user.phone,
      phone: user.phone,
      role: translate("app.subscriptionBilling.details.roleAdmin"),
    }));
};

const getFallbackDetail = (
  institute: TenantInstituteSubscription,
  translate: Translate,
): InstituteDetailData => {
  return {
    activity: fallbackInstituteDetailActivity,
    assignedUsers: getDetailAssignedUsers(institute, translate),
    documents: fallbackInstituteDetailDocuments,
    institute,
    signupSteps: fallbackInstituteDetailSignupSteps,
    subscriptions: [
      {
        amount: institute.status === "active" ? "₹1,20,000 / year" : "₹12,000 / month",
        cycle: institute.status === "active" ? "year" : "month",
        id: `${institute.id}-current-plan`,
        label: "Current Plan",
        planName: institute.planName === "Not Subscribed" ? "Basic Plan" : institute.planName,
      },
      {
        amount: "₹12,000 / month",
        cycle: "month",
        id: `${institute.id}-last-plan`,
        label: "Last Plan",
        planName: "Basic Plan",
      },
    ],
    tos: fallbackInstituteDetailTos,
    verificationLabel:
      institute.status === "active"
        ? translate("app.subscriptionBilling.details.verified")
        : translate("app.subscriptionBilling.details.notVerified"),
  };
};

const isUuid = (value: string | undefined) => Boolean(value && UUID_PATTERN.test(value));

const unwrapData = (payload: unknown): unknown => {
  if (!payload || typeof payload !== "object") {
    return payload;
  }

  return "data" in payload ? (payload as { data?: unknown }).data : payload;
};

const unwrapRows = (payload: unknown): unknown[] => {
  const data = unwrapData(payload);

  if (Array.isArray(data)) {
    return data;
  }

  if (!data || typeof data !== "object") {
    return [];
  }

  const record = data as {
    data?: unknown[];
    items?: unknown[];
    results?: unknown[];
    rows?: unknown[];
  };

  return record.rows ?? record.items ?? record.data ?? record.results ?? [];
};

const toTitleCase = (value: unknown) =>
  String(value || "Activity")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const formatActivityTime = (value: unknown) => {
  if (!value) {
    return "-";
  }

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const activityTone = (action: string): InstituteDetailActivity["tone"] => {
  if (action.includes("activated")) {
    return "blue";
  }

  if (action.includes("created") || action.includes("uploaded") || action.includes("validated")) {
    return "green";
  }

  if (action.includes("extended")) {
    return "violet";
  }

  return "slate";
};

const mapActivityRows = (payload: unknown): InstituteDetailActivity[] =>
  unwrapRows(payload).map((row, index) => {
    const record = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
    const action = String(record.action ?? record.event ?? "Activity");

    return {
      id: String(record.id ?? `activity-${index}`),
      time: formatActivityTime(record.created_at ?? record.createdAt),
      title: toTitleCase(action),
      tone: activityTone(action),
    };
  });

const mapSignupStepRows = (payload: unknown): InstituteDetailSignupStep[] => {
  const data = unwrapData(payload);
  const rows = unwrapRows(data);

  if (rows.length === 0 && data && typeof data === "object" && "steps" in data) {
    return mapSignupStepRows((data as { steps?: unknown }).steps);
  }

  return rows
    .map((row, index) => {
      const record = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
      const label = record.label ?? record.name ?? record.step_name;

      if (!label) {
        return null;
      }

      return {
        id: String(record.id ?? record.key ?? `signup-step-${index}`),
        label: String(label),
        status: String(record.status ?? "Pending"),
      };
    })
    .filter((step): step is InstituteDetailSignupStep => Boolean(step));
};

const getRouteFallbackInstitute = (
  tenantId: string | undefined,
  instituteId: string | undefined,
): TenantInstituteSubscription | null => {
  if (!tenantId || !instituteId) {
    return null;
  }

  return {
    assignedUser: {
      avatarUrl: null,
      email: "",
      id: "",
      name: "",
      phone: "",
    },
    assignedUsers: [],
    billingEmail: "",
    billingPhone: "",
    city: "",
    id: `${tenantId}-${instituteId}`,
    instituteId,
    instituteName: instituteId,
    instituteSubtype: "-",
    instituteType: "-",
    isActive: true,
    planName: "Not Subscribed",
    registrationDate: null,
    renewalDate: null,
    signupProgress: "Pending",
    state: "",
    status: "trial",
    tenantId,
    tenantName: tenantId,
    tenantType: tenantId,
    updatedAt: null,
  };
};

const toDetailAssignedUser = (value: unknown): AssignedUser | null => {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const user: AssignedUser = {
    avatarUrl: String(record.avatar_url ?? record.avatarUrl ?? "") || null,
    email: String(record.email ?? ""),
    id: String(record.id ?? record.user_id ?? record.userId ?? ""),
    name: String(record.name ?? record.full_name ?? record.fullName ?? ""),
    phone: String(record.phone ?? ""),
  };

  return user.id || user.name || user.email || user.phone ? user : null;
};

const extractAssignedUsers = (metadata: Record<string, unknown>): AssignedUser[] => {
  const candidates = [metadata.assigned_users, metadata.assignedUsers].find(
    (value): value is unknown[] => Array.isArray(value) && value.length > 0,
  );

  return (candidates ?? [])
    .map(toDetailAssignedUser)
    .filter((user): user is AssignedUser => Boolean(user));
};

const normalizeApiDetail = (
  payload: unknown,
  fallback: TenantInstituteSubscription,
): TenantInstituteSubscription => {
  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const record = "data" in payload ? (payload as { data?: unknown }).data : payload;

  if (!record || typeof record !== "object") {
    return fallback;
  }

  const detail = record as Record<string, unknown>;
  const metadata =
    detail.metadata && typeof detail.metadata === "object"
      ? (detail.metadata as Record<string, unknown>)
      : {};

  const assignedUsers = extractAssignedUsers(metadata);

  return {
    ...fallback,
    assignedUser: assignedUsers[0] ?? fallback.assignedUser,
    assignedUsers: assignedUsers.length ? assignedUsers : fallback.assignedUsers,
    billingEmail: String(metadata.billing_email ?? fallback.billingEmail),
    billingPhone: String(metadata.billing_phone ?? fallback.billingPhone),
    city: String(metadata.city ?? fallback.city ?? ""),
    isActive:
      typeof metadata.is_active === "boolean"
        ? metadata.is_active
        : metadata.deactivated_at
          ? false
          : fallback.isActive,
    instituteName: String(
      metadata.institute_name ?? detail.institute_name ?? fallback.instituteName,
    ),
    instituteSubtype: String(metadata.institute_subtype ?? fallback.instituteSubtype),
    instituteType: String(metadata.institute_type ?? fallback.instituteType),
    registrationDate: String(metadata.registration_date ?? fallback.registrationDate ?? ""),
    state: String(metadata.state ?? fallback.state ?? ""),
    tenantName: String(metadata.tenant_name ?? detail.tenant_name ?? fallback.tenantName),
    updatedAt: String(metadata.updated_at ?? fallback.updatedAt ?? ""),
  };
};

export const useInstituteDetail = (
  tenantId: string | undefined,
  instituteId: string | undefined,
  institutes: TenantInstituteSubscription[],
) => {
  const { t } = useTranslation();
  const matchedInstitute = React.useMemo(
    () =>
      institutes.find((item) => item.tenantId === tenantId && item.instituteId === instituteId) ??
      institutes.find((item) => item.id === instituteId) ??
      fallbackTenantsInstitutes.find(
        (item) => item.tenantId === tenantId && item.instituteId === instituteId,
      ) ??
      fallbackTenantsInstitutes.find((item) => item.id === instituteId) ??
      null,
    [instituteId, institutes, tenantId],
  );

  const fallbackInstitute = React.useMemo(
    () => matchedInstitute ?? getRouteFallbackInstitute(tenantId, instituteId),
    [instituteId, matchedInstitute, tenantId],
  );
  const [data, setData] = React.useState<InstituteDetailData | null>(() =>
    fallbackInstitute ? getFallbackDetail(fallbackInstitute, t) : null,
  );
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!tenantId || !instituteId || !fallbackInstitute) {
      setData(null);
      return;
    }

    let isMounted = true;
    setData(getFallbackDetail(fallbackInstitute, t));
    setIsLoading(true);

    const canUseTenantInstituteApis = isUuid(tenantId) && isUuid(instituteId);

    if (!canUseTenantInstituteApis) {
      setIsLoading(false);
      return () => {
        isMounted = false;
      };
    }

    Promise.allSettled([
      getTenantInstituteDetailRequest(tenantId, instituteId),
      getSignupProgressRequest(tenantId, instituteId),
      isUuid(fallbackInstitute.id)
        ? getSubscriptionEntityActivityRequest("tenant-subscriptions", fallbackInstitute.id, {
            limit: 4,
            page: 1,
          })
        : Promise.resolve(null),
    ])
      .then(([detailResult, signupProgressResult, activityResult]) => {
        if (!isMounted) {
          return;
        }

        const institute =
          detailResult.status === "fulfilled"
            ? normalizeApiDetail(detailResult.value, fallbackInstitute)
            : fallbackInstitute;
        const nextDetail = getFallbackDetail(institute, t);

        if (signupProgressResult.status === "fulfilled") {
          const signupSteps = mapSignupStepRows(signupProgressResult.value);

          if (signupSteps.length > 0) {
            nextDetail.signupSteps = signupSteps;
          }
        }

        if (activityResult.status === "fulfilled" && activityResult.value) {
          const activity = mapActivityRows(activityResult.value);

          if (activity.length > 0) {
            nextDetail.activity = activity;
          }
        }

        setData(nextDetail);
      })
      .catch(() => {
        // Keep fallback until every institute-detail API is finalized.
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [fallbackInstitute, instituteId, t, tenantId]);

  return { data, isLoading };
};
