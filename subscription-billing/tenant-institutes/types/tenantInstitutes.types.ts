import type { SubscriptionStatus } from "../../shared/types/subscriptionBilling.types";
export interface TenantInstituteSubscription {
  id: string;
  assignedUser: AssignedUser;
  assignedUsers: AssignedUser[];
  city?: string;
  instituteId: string;
  instituteSubtype: string;
  instituteType: string;
  tenantName: string;
  tenantId: string;
  tenantType: string;
  instituteName: string;
  planName: string;
  registrationDate?: string | null;
  signupProgress: string;
  state?: string;
  status: SubscriptionStatus;
  isActive: boolean;
  renewalDate: string | null;
  billingEmail: string;
  billingPhone: string;
  updatedAt?: string | null;
}
export interface AssignedUser {
  avatarUrl?: string | null;
  email: string;
  id: string;
  name: string;
  phone: string;
}
export interface InstituteDetailActivity {
  id: string;
  time: string;
  title: string;
  tone: "blue" | "green" | "slate" | "violet";
}
export interface InstituteDetailDocument {
  date: string;
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
}
export interface InstituteDetailSignupStep {
  id: string;
  label: string;
  status: "Completed" | "In Progress" | "Pending";
}
export interface InstituteDetailSubscription {
  amount: string;
  cycle: string;
  id: string;
  label: "Current Plan" | "Last Plan";
  planName: string;
}
export interface InstituteDetailTos {
  acceptedDate: string;
  id: string;
  title: string;
  version: string;
}
export interface InstituteDetailAssignedUser {
  email: string;
  id: string;
  name: string;
  phone: string;
  role: string;
}
export interface InstituteDetailData {
  activity: InstituteDetailActivity[];
  assignedUsers: InstituteDetailAssignedUser[];
  documents: InstituteDetailDocument[];
  institute: TenantInstituteSubscription;
  signupSteps: InstituteDetailSignupStep[];
  subscriptions: InstituteDetailSubscription[];
  tos: InstituteDetailTos[];
  verificationLabel: string;
}
