/**
 * Institute Detail Page
 *
 * Displays the Subscription Billing detail view for a tenant/institute.
 * Data is provided by useInstituteDetail and no API calls are made here.
 */
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  FileText,
  History,
  Info,
  Mail,
  MoreVertical,
  Phone,
  Search,
  Upload,
  UserCog,
} from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text, TextInput } from "../../../../../components/common/index";
import ListingActions from "../../../../../components/listing/Actions";
import type { ListingAction } from "../../../../../components/listing/index";
import { useAuth } from "../../../../../context/AuthContext";
import EmptyState from "../../../../../shared/components/EmptyState";
import FullWidthModal from "../../../../../shared/components/FullWidthModal";
import LoadingComponent from "../../../../../shared/components/LoadingComponent";
import { themeColors } from "../../../../../theme/index";
import { success } from "../../../../../utils/toastHelper";
import { subscriptionBillingPermissions } from "../../shared/utils/index";
import {
  getInitials,
  getSubscriptionStatusBadgeTone,
  getSubscriptionStatusLabel,
} from "../../shared/utils/subscriptionBilling.transforms";
import styles from "../styles/InstituteDetails.module.css";
import type {
  InstituteDetailActivity,
  InstituteDetailAssignedUser,
  InstituteDetailData,
  InstituteDetailDocument,
  InstituteDetailSignupStep,
  InstituteDetailSubscription,
  InstituteDetailTos,
} from "../types/tenantInstitutes.types";
import { AssignedUsersList } from "./assigned-users/index";

interface InstituteDetailPageProps {
  data: InstituteDetailData | null;
  isLoading?: boolean;
  onBack: () => void;
}

type SectionKey =
  | "activity"
  | "assignedUsers"
  | "basicInfo"
  | "documents"
  | "signup"
  | "subscription"
  | "tos";

const headerPrimaryActionSx = {
  background: themeColors.actionAccentBackground,
  color: themeColors.actionAccentText,
  "&:hover": {
    background: themeColors.actionAccentHover,
  },
} as const;

const iconButtonSx = {
  background: themeColors.actionAccentBackground,
  color: themeColors.actionAccentText,
  "&:hover": {
    background: themeColors.actionAccentHover,
  },
} as const;

const getDetailRowActions = <T,>(
  canEdit: boolean,
  translate: (key: string) => string,
): ListingAction<T>[] => [
  {
    id: "view",
    label: translate("app.subscriptionBilling.actions.view"),
    priority: "primary",
    onClick: () => undefined,
  },
  {
    id: "edit",
    label: translate("app.subscriptionBilling.actions.edit"),
    hidden: () => !canEdit,
    onClick: () => undefined,
  },
];

const getActivityToneClassName = (activity: InstituteDetailActivity) => {
  if (activity.tone === "blue") {
    return styles.toneBlue;
  }

  if (activity.tone === "green") {
    return styles.toneGreen;
  }

  if (activity.tone === "violet") {
    return styles.toneViolet;
  }

  return styles.toneSlate;
};

const getStepStatusClassName = (status: InstituteDetailSignupStep["status"]) => {
  if (status === "Completed") {
    return styles.stepStatusCompleted;
  }

  if (status === "In Progress") {
    return styles.stepStatusProgress;
  }

  return styles.stepStatusPending;
};

const getDetailStatusClassName = (status: string) => {
  const tone = getSubscriptionStatusBadgeTone(status);

  if (tone === "success") {
    return styles.statusChipActive;
  }

  if (tone === "danger") {
    return styles.statusChipDanger;
  }

  if (tone === "warning") {
    return styles.statusChipWarning;
  }

  return styles.statusChipNeutral;
};

const formatDate = (value?: string | null) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatDateTime = (value?: string | null) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return `${formatDate(value)} · ${new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)}`;
};

const DetailField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className={styles.infoField}>
    <Text className={styles.label}>{label}</Text>
    <Text className={styles.value} isBold>
      {value || "-"}
    </Text>
  </div>
);

const HeaderActionMenu = ({
  canDeactivate,
  canVerify,
}: {
  canDeactivate: boolean;
  canVerify: boolean;
}) => {
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const hasActions = canDeactivate || canVerify;

  if (!hasActions) {
    return null;
  }

  return (
    <>
      <Button
        variant="secondary"
        className={styles.headerIconButton}
        aria-label={t("app.subscriptionBilling.details.moreActions")}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={iconButtonSx}
      >
        <MoreVertical size={18} />
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {canVerify ? (
          <MenuItem onClick={() => setAnchorEl(null)}>
            {t("app.subscriptionBilling.actions.verify")}
          </MenuItem>
        ) : null}
        {canDeactivate ? (
          <MenuItem onClick={() => setAnchorEl(null)}>
            {t("app.subscriptionBilling.actions.deactivate")}
          </MenuItem>
        ) : null}
      </Menu>
    </>
  );
};

const SectionHeader = ({
  action,
  icon,
  isExpanded,
  onToggle,
  title,
}: {
  action?: React.ReactNode;
  icon: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  title: string;
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.sectionCardHeader}>
      <div className={styles.sectionCardHeaderLeft}>
        <span className={styles.headerIconWrap}>{icon}</span>
        <Text className={styles.sectionCardTitle} isBold>
          {title}
        </Text>
      </div>
      <div className={styles.sectionCardActions}>
        {action}
        <Button
          variant="secondary"
          className={styles.sectionActionButton}
          onClick={onToggle}
          aria-label={t("app.subscriptionBilling.details.toggleAria", { title })}
          sx={iconButtonSx}
        >
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </Button>
      </div>
    </div>
  );
};

const ActivityPanel = ({
  activities,
  isExpanded,
  onToggle,
}: {
  activities: InstituteDetailActivity[];
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const { t } = useTranslation();

  return (
    <aside className={styles.sideCard}>
      <SectionHeader
        icon={<History size={24} />}
        isExpanded={isExpanded}
        title={t("app.subscriptionBilling.details.sections.recentActivity")}
        onToggle={onToggle}
      />
      {isExpanded ? (
        <div className={styles.sideCardBody}>
          {activities.length > 0 ? (
            <>
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className={`${styles.activityItem} ${getActivityToneClassName(activity)}`.trim()}
                >
                  <Text className={styles.activityTitle} isBold>
                    {activity.title}
                  </Text>
                  <Text className={styles.activityTime}>{activity.time}</Text>
                </div>
              ))}
              <Button variant="secondary" className={styles.viewMoreButton}>
                {t("app.subscriptionBilling.actions.viewMore")}
              </Button>
            </>
          ) : (
            <EmptyState
              className={styles.placeholder}
              title={t(
                "app.subscriptionBilling.details.recentActivityEmptyTitle",
                "No recent activity",
              )}
              subtitle={t(
                "app.subscriptionBilling.details.recentActivityEmptyDescription",
                "There are no recent events to display for this institute.",
              )}
            />
          )}
        </div>
      ) : null}
    </aside>
  );
};

const AssignedUserPanel = ({
  isExpanded,
  onToggle,
  users,
}: {
  isExpanded: boolean;
  onToggle: () => void;
  users: InstituteDetailAssignedUser[];
}) => {
  const { t } = useTranslation();

  return (
    <aside className={styles.sideCard}>
      <SectionHeader
        icon={<UserCog size={24} />}
        isExpanded={isExpanded}
        title={t("app.subscriptionBilling.assignedUsers.assignedUsers")}
        onToggle={onToggle}
      />
      {isExpanded ? (
        <div className={styles.assignedUserList}>
          <AssignedUsersList users={users} />
        </div>
      ) : null}
    </aside>
  );
};

const DocumentsPanel = ({
  canEdit,
  documents,
  isExpanded,
  onToggle,
}: {
  canEdit: boolean;
  documents: InstituteDetailDocument[];
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const { t } = useTranslation();

  return (
    <aside className={styles.sideCard}>
      <SectionHeader
        action={
          <Button
            variant="secondary"
            className={styles.uploadButton}
            startIcon={<Upload size={16} />}
          >
            {t("app.subscriptionBilling.actions.upload")}
          </Button>
        }
        icon={<FileText size={24} />}
        isExpanded={isExpanded}
        title={t("app.subscriptionBilling.details.sections.documents", {
          count: documents.length,
        })}
        onToggle={onToggle}
      />
      {isExpanded ? (
        <div className={styles.documentList}>
          {documents.map((document) => (
            <article key={document.id} className={styles.documentRow}>
              <div className={styles.documentIcon}>PDF</div>
              <div className={styles.documentMeta}>
                <Text isBold className={styles.documentName}>
                  {document.name}
                </Text>
                <Text className={styles.documentSub}>
                  {document.size} · {document.uploadedBy}
                </Text>
                <Text className={styles.documentSub}>{document.date}</Text>
              </div>
              <ListingActions
                item={document}
                actions={getDetailRowActions<InstituteDetailDocument>(canEdit, t)}
                menuLabel={t("app.subscriptionBilling.details.documentActions")}
              />
            </article>
          ))}
          <Button variant="secondary" className={styles.viewMoreButton}>
            {t("app.subscriptionBilling.actions.viewMore")}
          </Button>
        </div>
      ) : null}
    </aside>
  );
};

const TosPanel = ({
  canEdit,
  isExpanded,
  onToggle,
  tos,
}: {
  canEdit: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  tos: InstituteDetailTos[];
}) => {
  const { t } = useTranslation();

  return (
    <aside className={styles.sideCard}>
      <SectionHeader
        icon={<FileText size={24} />}
        isExpanded={isExpanded}
        title={t("app.subscriptionBilling.details.sections.tos")}
        onToggle={onToggle}
      />
      {isExpanded ? (
        <div className={styles.documentList}>
          {tos.map((item) => (
            <article key={item.id} className={styles.documentRow}>
              <div className={styles.documentIcon}>ToS</div>
              <div className={styles.documentMeta}>
                <Text isBold className={styles.documentName}>
                  {item.title}
                </Text>
                <Text className={styles.documentSub}>{item.version}</Text>
                <Text className={styles.documentSub}>
                  {t("app.subscriptionBilling.details.acceptedDate", { date: item.acceptedDate })}
                </Text>
              </div>
              <ListingActions
                item={item}
                actions={getDetailRowActions<InstituteDetailTos>(canEdit, t)}
                menuLabel={t("app.subscriptionBilling.details.tosActions")}
              />
            </article>
          ))}
        </div>
      ) : null}
    </aside>
  );
};

const SignupProgress = ({
  canEdit,
  steps,
}: {
  canEdit: boolean;
  steps: InstituteDetailSignupStep[];
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.listBody}>
      {steps.map((step) => (
        <div key={step.id} className={styles.stepRow}>
          <Text className={styles.stepLabel}>{step.label}</Text>
          <span className={`${styles.stepStatus} ${getStepStatusClassName(step.status)}`.trim()}>
            {getSubscriptionStatusLabel(step.status, t)}
          </span>
          <ListingActions
            item={step}
            actions={getDetailRowActions<InstituteDetailSignupStep>(canEdit, t)}
            menuLabel={t("app.subscriptionBilling.details.signupStepActions")}
          />
        </div>
      ))}
    </div>
  );
};

const SubscriptionInformation = ({
  canEdit,
  subscriptions,
}: {
  canEdit: boolean;
  subscriptions: InstituteDetailSubscription[];
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.subscriptionList}>
      {subscriptions.map((subscription) => {
        const isCurrentPlan = subscription.label === "Current Plan";

        return (
          <div key={subscription.id} className={styles.subscriptionRow}>
            <div>
              <Text className={styles.value} isBold>
                {subscription.planName}
              </Text>
              <Text className={styles.subscriptionAmount} isBold>
                {subscription.amount}
              </Text>
            </div>
            <span
              className={`${styles.planChip} ${
                isCurrentPlan ? styles.planChipCurrent : styles.planChipLast
              }`.trim()}
            >
              {isCurrentPlan
                ? t("app.subscriptionBilling.details.currentPlan")
                : t("app.subscriptionBilling.details.lastPlan")}
            </span>
            <ListingActions
              item={subscription}
              actions={getDetailRowActions<InstituteDetailSubscription>(canEdit, t)}
              menuLabel={t("app.subscriptionBilling.details.subscriptionActions")}
            />
          </div>
        );
      })}
    </div>
  );
};

const InstituteDetailPage: React.FC<InstituteDetailPageProps> = ({
  data,
  isLoading = false,
  onBack,
}) => {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const canDeactivate = hasPermission(subscriptionBillingPermissions.deactivate);
  const canEdit = hasPermission(subscriptionBillingPermissions.edit);
  const canViewAudit = hasPermission(subscriptionBillingPermissions.auditView);
  const [expandedSections, setExpandedSections] = React.useState<Record<SectionKey, boolean>>({
    activity: true,
    assignedUsers: true,
    basicInfo: true,
    documents: true,
    signup: true,
    subscription: true,
    tos: true,
  });

  const toggleSection = (section: SectionKey) => {
    setExpandedSections((current) => ({ ...current, [section]: !current[section] }));
  };

  const handleCopy = React.useCallback(
    (value: string, label: string) => {
      if (!value || value === "-") {
        return;
      }

      if (!navigator.clipboard?.writeText) {
        return;
      }

      void navigator.clipboard.writeText(value).then(() => {
        success(t("app.subscriptionBilling.details.copied", { label }));
      });
    },
    [t],
  );

  const headerNode = (
    <div className={styles.modalHeader}>
      <Button
        variant="ghost"
        className={styles.backButton}
        startIcon={<ArrowLeft size={18} />}
        onClick={onBack}
      >
        {t("app.subscriptionBilling.actions.back")}
      </Button>
      <Text variant="title" className={styles.headerTitle} isBold align="center">
        {t("app.subscriptionBilling.details.title")}
      </Text>
      <div className={styles.headerActions}>
        <TextInput
          id="institute-detail-search"
          label=" "
          placeholder={t("app.subscriptionBilling.details.searchPlaceholder")}
          aria-label={t("app.subscriptionBilling.details.searchAria")}
          margin="none"
          className={styles.topSearch}
          InputLabelProps={{ shrink: false }}
          startAdornment={
            <InputAdornment position="start">
              <Search size={18} className={styles.searchIcon} />
            </InputAdornment>
          }
        />
        <Button className={styles.jumpButton} sx={headerPrimaryActionSx}>
          {t("app.subscriptionBilling.details.jump")}
        </Button>
        <HeaderActionMenu canDeactivate={canDeactivate} canVerify={canEdit} />
      </div>
    </div>
  );

  return (
    <FullWidthModal open onClose={onBack} title={headerNode}>
      <section className={styles.page}>
        {isLoading && !data ? (
          <LoadingComponent title={t("app.subscriptionBilling.details.title")} embedded />
        ) : null}
        {data ? (
          <div className={styles.layout}>
            <div className={styles.leftCol}>
              <div className={styles.heroCard}>
                <div className={styles.heroAvatarWrap}>
                  <div className={styles.avatar}>{getInitials(data.institute.instituteName)}</div>
                </div>

                <div className={styles.heroMeta}>
                  <Text className={styles.heroName} isBold color={themeColors.inverseText}>
                    {data.institute.instituteName}
                  </Text>
                  <Text className={styles.heroEmail} color={themeColors.inverseTextSoft}>
                    {[data.institute.city, data.institute.state].filter(Boolean).join(", ") || "-"}
                  </Text>
                  <div className={styles.heroChipRow}>
                    <span className={styles.verificationChip}>{data.verificationLabel}</span>
                    <span
                      className={`${styles.activationChip} ${
                        data.institute.isActive
                          ? styles.activationChipActive
                          : styles.activationChipDeactivated
                      }`.trim()}
                    >
                      {data.institute.isActive
                        ? t("app.subscriptionBilling.details.activationActive")
                        : t("app.subscriptionBilling.details.activationDeactivated")}
                    </span>
                  </div>
                </div>

                <div className={styles.heroActions}>
                  <span
                    className={`${styles.statusChip} ${getDetailStatusClassName(
                      data.institute.status,
                    )}`.trim()}
                  >
                    {getSubscriptionStatusLabel(data.institute.status, t)}
                  </span>
                </div>
              </div>

              <div className={styles.sectionCard}>
                <SectionHeader
                  icon={<Info size={24} />}
                  isExpanded={expandedSections.basicInfo}
                  title={t("app.subscriptionBilling.details.sections.basicInfo")}
                  onToggle={() => toggleSection("basicInfo")}
                />
                {expandedSections.basicInfo ? (
                  <div className={styles.infoBody}>
                    <DetailField
                      label={t("app.subscriptionBilling.details.basicInfo.instituteType")}
                      value={data.institute.instituteType}
                    />
                    <DetailField
                      label={t("app.subscriptionBilling.details.basicInfo.instituteSubType")}
                      value={data.institute.instituteSubtype}
                    />
                    <DetailField
                      label={t("app.subscriptionBilling.details.basicInfo.registrationDate")}
                      value={formatDate(data.institute.registrationDate)}
                    />
                    <DetailField
                      label={t("app.subscriptionBilling.details.basicInfo.tenantId")}
                      value={data.institute.tenantId}
                    />
                    <DetailField
                      label={t("app.subscriptionBilling.details.basicInfo.lastUpdated")}
                      value={formatDateTime(data.institute.updatedAt)}
                    />
                    <DetailField
                      label={t("app.subscriptionBilling.details.basicInfo.phone")}
                      value={
                        <span className={styles.inlineValue}>
                          {data.institute.billingPhone || "-"}
                          <IconButton
                            className={styles.copyButton}
                            aria-label={t("app.subscriptionBilling.details.copyPhoneAria")}
                            onClick={() =>
                              handleCopy(
                                data.institute.billingPhone,
                                t("app.subscriptionBilling.details.basicInfo.phone"),
                              )
                            }
                          >
                            <Copy size={16} />
                          </IconButton>
                        </span>
                      }
                    />
                    <DetailField
                      label={t("app.subscriptionBilling.details.basicInfo.email")}
                      value={
                        <span className={styles.inlineValue}>
                          {data.institute.billingEmail}
                          <IconButton
                            className={styles.copyButton}
                            aria-label={t("app.subscriptionBilling.details.copyEmailAria")}
                            onClick={() =>
                              handleCopy(
                                data.institute.billingEmail,
                                t("app.subscriptionBilling.details.basicInfo.email"),
                              )
                            }
                          >
                            <Copy size={16} />
                          </IconButton>
                        </span>
                      }
                    />
                    <div className={styles.contactActions}>
                      <Button
                        variant="secondary"
                        className={styles.contactButton}
                        startIcon={<Phone size={18} />}
                      >
                        {t("app.subscriptionBilling.actions.callUs")}
                      </Button>
                      <Button
                        variant="secondary"
                        className={styles.contactButton}
                        startIcon={<Mail size={18} />}
                      >
                        {t("app.subscriptionBilling.actions.emailUs")}
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className={styles.sectionCard}>
                <SectionHeader
                  icon={<Clock size={24} />}
                  isExpanded={expandedSections.signup}
                  title={t("app.subscriptionBilling.details.sections.signupProgress")}
                  onToggle={() => toggleSection("signup")}
                />
                {expandedSections.signup ? (
                  <SignupProgress canEdit={canEdit} steps={data.signupSteps} />
                ) : null}
              </div>

              <div className={styles.sectionCard}>
                <SectionHeader
                  icon={<CreditCard size={24} />}
                  isExpanded={expandedSections.subscription}
                  title={t("app.subscriptionBilling.details.sections.subscriptionInfo")}
                  onToggle={() => toggleSection("subscription")}
                />
                {expandedSections.subscription ? (
                  <SubscriptionInformation canEdit={canEdit} subscriptions={data.subscriptions} />
                ) : null}
              </div>
            </div>

            <div className={styles.rightCol}>
              {canViewAudit ? (
                <ActivityPanel
                  activities={data.activity}
                  isExpanded={expandedSections.activity}
                  onToggle={() => toggleSection("activity")}
                />
              ) : null}
              <AssignedUserPanel
                users={data.assignedUsers}
                isExpanded={expandedSections.assignedUsers}
                onToggle={() => toggleSection("assignedUsers")}
              />
              <DocumentsPanel
                canEdit={canEdit}
                documents={data.documents}
                isExpanded={expandedSections.documents}
                onToggle={() => toggleSection("documents")}
              />
              <TosPanel
                canEdit={canEdit}
                tos={data.tos}
                isExpanded={expandedSections.tos}
                onToggle={() => toggleSection("tos")}
              />
            </div>
          </div>
        ) : null}
      </section>
    </FullWidthModal>
  );
};

export default InstituteDetailPage;
