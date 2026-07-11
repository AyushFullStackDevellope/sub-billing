/**
 * Subscription Billing Transforms
 *
 * Shared formatting and search helpers for Subscription Billing lists.
 * Keeps display conversion logic outside UI components.
 */
const normalizeSearchValue = (value: string) => value.trim().toLowerCase();

export const getInitials = (value: string) => {
  const initials = value
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "?";
};

export const matchesSearch = (
  searchableValues: Array<string | null | undefined>,
  query: string,
) => {
  const normalizedQuery = normalizeSearchValue(query);

  if (!normalizedQuery) {
    return true;
  }

  return searchableValues.some((value) =>
    normalizeSearchValue(value ?? "").includes(normalizedQuery),
  );
};

export const formatSubscriptionCurrency = (
  priceCents: number,
  currency: string,
  locale = currency === "INR" ? "en-IN" : "en-US",
) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(priceCents / 100);

export const formatSubscriptionDate = (value: string | null) => {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
};

const normalizeSubscriptionStatus = (status: string) =>
  status
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

export const formatSubscriptionStatus = (value: string) =>
  normalizeSubscriptionStatus(value)
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export const getSubscriptionStatusLabel = (value: string, translate: (key: string) => string) => {
  const key = `app.subscriptionBilling.statuses.${normalizeSubscriptionStatus(value)}`;
  const label = translate(key);

  return label === key ? formatSubscriptionStatus(value) : label;
};

export type SubscriptionStatusTone = "active" | "inactive" | "warning" | "neutral";
export type SubscriptionStatusBadgeTone = "danger" | "neutral" | "success" | "warning";

export const getSubscriptionStatusTone = (status: string): SubscriptionStatusTone => {
  const normalizedStatus = normalizeSubscriptionStatus(status);

  if (normalizedStatus === "active" || normalizedStatus === "subscribed") {
    return "active";
  }

  if (
    normalizedStatus === "inactive" ||
    normalizedStatus === "archived" ||
    normalizedStatus === "canceled" ||
    normalizedStatus === "cancelled" ||
    normalizedStatus === "expired" ||
    normalizedStatus === "past_due" ||
    normalizedStatus === "revoked"
  ) {
    return "inactive";
  }

  if (
    normalizedStatus === "trial" ||
    normalizedStatus === "pending" ||
    normalizedStatus === "scheduled"
  ) {
    return "warning";
  }

  return "neutral";
};

export const matchesMultiSelectFilter = (
  itemValue: string,
  appliedValue: string | string[] | null | undefined,
) => {
  if (Array.isArray(appliedValue)) {
    return appliedValue.length === 0 || appliedValue.includes(itemValue);
  }

  if (typeof appliedValue === "string" && appliedValue) {
    return appliedValue === itemValue;
  }

  return true;
};

export const matchesDateRangeFilter = (
  isoDate: string | null | undefined,
  appliedValue: string | string[] | null | undefined,
) => {
  if (!Array.isArray(appliedValue)) {
    return true;
  }

  const [start, end] = appliedValue;

  if (!start && !end) {
    return true;
  }

  if (!isoDate) {
    return false;
  }

  const time = new Date(isoDate).getTime();

  if (Number.isNaN(time)) {
    return false;
  }

  if (start && time < new Date(start).getTime()) {
    return false;
  }

  if (end && time > new Date(end).getTime()) {
    return false;
  }

  return true;
};

export const matchesNumberRangeFilter = (
  value: number | null | undefined,
  appliedValue: string | string[] | null | undefined,
) => {
  if (!Array.isArray(appliedValue)) {
    return true;
  }

  const [min, max] = appliedValue;

  if (!min && !max) {
    return true;
  }

  if (value === null || value === undefined) {
    return false;
  }

  if (min && value < Number(min)) {
    return false;
  }

  if (max && value > Number(max)) {
    return false;
  }

  return true;
};

export const getSubscriptionStatusBadgeTone = (status: string): SubscriptionStatusBadgeTone => {
  const normalizedStatus = normalizeSubscriptionStatus(status);

  if (normalizedStatus === "active" || normalizedStatus === "subscribed") {
    return "success";
  }

  if (
    normalizedStatus === "trial" ||
    normalizedStatus === "pending" ||
    normalizedStatus === "scheduled"
  ) {
    return "warning";
  }

  if (
    normalizedStatus === "canceled" ||
    normalizedStatus === "cancelled" ||
    normalizedStatus === "disabled" ||
    normalizedStatus === "expired" ||
    normalizedStatus === "inactive" ||
    normalizedStatus === "not_subscribed" ||
    normalizedStatus === "past_due" ||
    normalizedStatus === "revoked"
  ) {
    return "danger";
  }

  return "neutral";
};
