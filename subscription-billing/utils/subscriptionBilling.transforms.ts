const normalizeSearchValue = (value: string) => value.trim().toLowerCase();

export const matchesSearch = (searchableValues: Array<string | null | undefined>, query: string) => {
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

export const formatSubscriptionStatus = (value: string) =>
  value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
