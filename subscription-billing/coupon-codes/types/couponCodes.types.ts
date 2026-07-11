export interface CouponCode {
  id: string;
  code: string;
  country: string;
  discountLabel: string;
  status: CouponCodeStatus;
  validFrom: string | null;
  validUntil: string | null;
  type: string;
  subtype: string;
  planName: string;
  maxLimit: number | null;
}
export type CouponCodeStatus =
  | "active"
  | "scheduled"
  | "trial"
  | "inactive"
  | "expired"
  | "disabled"
  | "not_subscribed";
export interface CouponCodeFormValues {
  code: string;
  country: string;
  discountLabel: string;
  maxLimit: string;
  planName: string;
  status: "Active" | "Inactive";
  subtype: string;
  type: string;
  validFrom: string;
  validUntil: string;
}
