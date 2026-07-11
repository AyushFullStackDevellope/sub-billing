export interface AgreementKey {
  id: string;
  aiCredits: number;
  keyName: string;
  tenantName: string;
  status: AgreementKeyStatus;
  issuedAt: string | null;
  expiresAt: string | null;
  userLimit: number;
  branchCount: number;
  storageLimitLabel: string;
}
export type AgreementKeyStatus =
  | "active"
  | "subscribed"
  | "trial"
  | "pending"
  | "inactive"
  | "expired"
  | "revoked"
  | "not_subscribed";
export interface AgreementKeyFormValues {
  aiCredits: string;
  branchCount: string;
  expiresAt: string;
  issuedAt: string;
  keyName: string;
  status: "Active" | "Inactive";
  storageLimitLabel: string;
  userLimit: string;
}
