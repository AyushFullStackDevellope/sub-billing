import React from "react";

import {
  getSignupProgressRequest,
  getSubscriptionEntityActivityRequest,
  getTenantInstituteDetailRequest,
} from "../services";
import type {
  InstituteDetailActivity,
  InstituteDetailData,
  InstituteDetailSignupStep,
  TenantInstituteSubscription,
} from "../types/subscriptionBilling.types";
import {
  fallbackInstituteDetailActivity,
  fallbackInstituteDetailDocuments,
  fallbackInstituteDetailSignupSteps,
  fallbackInstituteDetailTos,
  fallbackTenantsInstitutes,
} from "../utils/subscriptionBilling.constants";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const getFallbackDetail = (institute: TenantInstituteSubscription): InstituteDetailData => {
  const assignedUser = {
    email: institute.assignedUser.email,
    id: `${institute.id}-assigned-user`,
    name: institute.assignedUser.name || "Assigned User",
    phone: institute.assignedUser.phone,
    role: "Admin",
  };

  return {
    activity: fallbackInstituteDetailActivity,
    assignedUsers: [
      assignedUser,
      {
        email: "support.admin@mentrixos.com",
        id: `${institute.id}-support-user`,
        name: "Dr. Sarah Johnson",
        phone: "+91 90000 22222",
        role: "Admin",
      },
    ],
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
    verificationLabel: institute.status === "active" ? "Verified" : "Not Verified",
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
      email: "",
      name: "Assigned User",
      phone: "",
    },
    billingEmail: "",
    city: "",
    id: `${tenantId}-${instituteId}`,
    instituteId,
    instituteName: instituteId,
    instituteSubtype: "-",
    instituteType: "-",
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

  return {
    ...fallback,
    billingEmail: String(metadata.billing_email ?? fallback.billingEmail),
    city: String(metadata.city ?? fallback.city ?? ""),
    instituteName: String(metadata.institute_name ?? detail.institute_name ?? fallback.instituteName),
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
    fallbackInstitute ? getFallbackDetail(fallbackInstitute) : null,
  );
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!tenantId || !instituteId || !fallbackInstitute) {
      setData(null);
      return;
    }

    let isMounted = true;
    setData(getFallbackDetail(fallbackInstitute));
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
        const nextDetail = getFallbackDetail(institute);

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
  }, [fallbackInstitute, instituteId, tenantId]);

  return { data, isLoading };
};
