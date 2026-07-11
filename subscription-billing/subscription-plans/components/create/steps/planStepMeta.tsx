/**
 * Subscription Plan Step Metadata
 *
 * Defines step order, localized label keys, icons, and required markers
 * for the Subscription Plan create sidebar.
 */
import { BrainCircuit, CircleGauge, Info, List, PanelTop, Settings, Users } from "lucide-react";

import type { SubscriptionPlanStepMeta } from "../../../types/subscriptionPlanForm.types";

export const SUBSCRIPTION_PLAN_CREATE_STEPS = [
  {
    id: "plan-info",
    icon: Info,
    required: true,
    titleKey: "app.subscriptionBilling.createPlan.steps.plan-info.title",
    subtitleKey: "app.subscriptionBilling.createPlan.steps.plan-info.subtitle",
  },
  {
    id: "pricing",
    icon: PanelTop,
    required: true,
    titleKey: "app.subscriptionBilling.createPlan.steps.pricing.title",
    subtitleKey: "app.subscriptionBilling.createPlan.steps.pricing.subtitle",
  },
  {
    id: "storage",
    icon: List,
    titleKey: "app.subscriptionBilling.createPlan.steps.storage.title",
    subtitleKey: "app.subscriptionBilling.createPlan.steps.storage.subtitle",
  },
  {
    id: "user-limits",
    icon: Users,
    titleKey: "app.subscriptionBilling.createPlan.steps.user-limits.title",
    subtitleKey: "app.subscriptionBilling.createPlan.steps.user-limits.subtitle",
  },
  {
    id: "ai-credits",
    icon: BrainCircuit,
    titleKey: "app.subscriptionBilling.createPlan.steps.ai-credits.title",
    subtitleKey: "app.subscriptionBilling.createPlan.steps.ai-credits.subtitle",
  },
  {
    id: "trial-days",
    icon: Settings,
    titleKey: "app.subscriptionBilling.createPlan.steps.trial-days.title",
    subtitleKey: "app.subscriptionBilling.createPlan.steps.trial-days.subtitle",
  },
  {
    id: "features",
    icon: CircleGauge,
    titleKey: "app.subscriptionBilling.createPlan.steps.features.title",
    subtitleKey: "app.subscriptionBilling.createPlan.steps.features.subtitle",
  },
] satisfies SubscriptionPlanStepMeta[];
