import type { AssignedUserSummary } from "./types";

export const getAssignedUserDisplayName = (user: AssignedUserSummary) =>
  user.name || user.email || user.phone || "";

export const getAssignedUserInitials = (value: string) => {
  const initials = value
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "?";
};

export const getAssignedUserKey = (user: AssignedUserSummary, index: number) =>
  user.id || user.email || user.phone || `${user.name}-${index}`;
