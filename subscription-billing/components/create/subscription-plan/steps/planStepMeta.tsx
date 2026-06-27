import {
  BrainCircuit,
  CircleGauge,
  Info,
  List,
  PanelTop,
  Settings,
  Users,
} from "lucide-react";
import React from "react";

import type { SubscriptionPlanStepMeta } from "../../../../types/subscriptionPlanForm.types";

export const SUBSCRIPTION_PLAN_CREATE_STEPS = [
  {
    id: "plan-info",
    icon: <Info size={20} />,
    required: true,
    title: "Plan Info",
    subtitle: "Basic plan details and status",
  },
  {
    id: "pricing",
    icon: <PanelTop size={20} />,
    required: true,
    title: "Pricing",
    subtitle: "Base price",
  },
  {
    id: "storage",
    icon: <List size={20} />,
    title: "Storage Configuration",
    subtitle: "Configure storage options",
  },
  {
    id: "user-limits",
    icon: <Users size={20} />,
    title: "User Limits",
    subtitle: "Define user and access limits",
  },
  {
    id: "ai-credits",
    icon: <BrainCircuit size={20} />,
    title: "AI Credits",
    subtitle: "Configure AI credits",
  },
  {
    id: "trial-days",
    icon: <Settings size={20} />,
    title: "Trial Days",
    subtitle: "Set Trial period",
  },
  {
    id: "features",
    icon: <CircleGauge size={20} />,
    title: "Plan Features",
    subtitle: "Select features included in plan",
  },
] satisfies SubscriptionPlanStepMeta[];

  
