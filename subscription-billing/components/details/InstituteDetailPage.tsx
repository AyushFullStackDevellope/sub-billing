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

import { Button, Text, TextInput } from "../../../../../components/common";
import type { ListingAction } from "../../../../../components/listing";
import ListingActions from "../../../../../components/listing/Actions";
import { useAuth } from "../../../../../context/AuthContext";
import FullWidthModal from "../../../../../shared/components/FullWidthModal";
import LoadingComponent from "../../../../../shared/components/LoadingComponent";
import { themeColors } from "../../../../../theme";
import { success } from "../../../../../utils/toastHelper";
import styles from "../../styles/InstituteDetails.module.css";
import type {
  InstituteDetailActivity,
  InstituteDetailAssignedUser,
  InstituteDetailData,
  InstituteDetailDocument,
  InstituteDetailSignupStep,
  InstituteDetailSubscription,
  InstituteDetailTos,
} from "../../types";
import { subscriptionBillingPermissions } from "../../utils";
import { formatSubscriptionStatus } from "../../utils/subscriptionBilling.transforms";
import AssignUserDialog from "../shared/AssignUserDialog";

interface InstituteDetailPageProps {
  data: InstituteDetailData | null;
  isLoading?: boolean;
  onBack: () => void;
}

type SectionKey = "activity" | "assignedUsers" | "basicInfo" | "documents" | "signup" | "subscription" | "tos";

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

const getDetailRowActions = <T,>(canEdit: boolean): ListingAction<T>[] => [
  {
    id: "view",
    label: "View",
    priority: "primary",
    onClick: () => undefined,
  },
  {
    id: "edit",
    label: "Edit",
    hidden: () => !canEdit,
    onClick: () => undefined,
  },
];

const getInitials = (value: string) =>
  value
    .split(" ")
    .map((part) => part[0] ?? "")
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
        aria-label="More institute actions"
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
        {canVerify ? <MenuItem onClick={() => setAnchorEl(null)}>Verify</MenuItem> : null}
        {canDeactivate ? <MenuItem onClick={() => setAnchorEl(null)}>Deactivate</MenuItem> : null}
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
}) => (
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
        aria-label={`Toggle ${title}`}
        sx={iconButtonSx}
      >
        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </Button>
    </div>
  </div>
);

const ActivityPanel = ({
  activities,
  isExpanded,
  onToggle,
}: {
  activities: InstituteDetailActivity[];
  isExpanded: boolean;
  onToggle: () => void;
}) => (
  <aside className={styles.sideCard}>
    <SectionHeader
      icon={<History size={24} />}
      isExpanded={isExpanded}
      title="Recent Activity"
      onToggle={onToggle}
    />
    {isExpanded ? (
      <div className={styles.sideCardBody}>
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
          View More
        </Button>
      </div>
    ) : null}
  </aside>
);

const AssignedUserPanel = ({
  isExpanded,
  onToggle,
  onViewDetails,
  users,
}: {
  isExpanded: boolean;
  onToggle: () => void;
  onViewDetails: (user: InstituteDetailAssignedUser) => void;
  users: InstituteDetailAssignedUser[];
}) => (
  <aside className={styles.sideCard}>
    <SectionHeader
      icon={<UserCog size={24} />}
      isExpanded={isExpanded}
      title="Assigned User"
      onToggle={onToggle}
    />
    {isExpanded ? (
      <div className={styles.assignedUserList}>
        {users.map((user) => (
          <article key={user.id} className={styles.assignedUserCard}>
            <div className={styles.assignedAvatar}>{getInitials(user.name)}</div>
            <div className={styles.assignedMeta}>
              <Text isBold className={styles.assignedName}>
                {user.name}
              </Text>
              <Text className={styles.assignedRole}>{user.role}</Text>
            </div>
            <Button
              variant="ghost"
              className={styles.viewDetailsButton}
              onClick={() => onViewDetails(user)}
            >
              View Details
            </Button>
          </article>
        ))}
      </div>
    ) : null}
  </aside>
);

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
}) => (
  <aside className={styles.sideCard}>
    <SectionHeader
      action={
        <Button variant="secondary" className={styles.uploadButton} startIcon={<Upload size={16} />}>
          Upload
        </Button>
      }
      icon={<FileText size={24} />}
      isExpanded={isExpanded}
      title={`Documents ${documents.length}/6`}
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
              actions={getDetailRowActions<InstituteDetailDocument>(canEdit)}
              menuLabel="More document actions"
              tone="teal"
            />
          </article>
        ))}
        <Button variant="secondary" className={styles.viewMoreButton}>
          View More
        </Button>
      </div>
    ) : null}
  </aside>
);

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
}) => (
  <aside className={styles.sideCard}>
    <SectionHeader
      icon={<FileText size={24} />}
      isExpanded={isExpanded}
      title="Terms of Service"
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
              <Text className={styles.documentSub}>Accepted Date {item.acceptedDate}</Text>
            </div>
            <ListingActions
              item={item}
              actions={getDetailRowActions<InstituteDetailTos>(canEdit)}
              menuLabel="More ToS actions"
              tone="teal"
            />
          </article>
        ))}
      </div>
    ) : null}
  </aside>
);

const SignupProgress = ({
  canEdit,
  steps,
}: {
  canEdit: boolean;
  steps: InstituteDetailSignupStep[];
}) => (
  <div className={styles.listBody}>
    {steps.map((step) => (
      <div key={step.id} className={styles.stepRow}>
        <Text className={styles.stepLabel}>{step.label}</Text>
        <span className={`${styles.stepStatus} ${getStepStatusClassName(step.status)}`.trim()}>
          {step.status}
        </span>
        <ListingActions
          item={step}
          actions={getDetailRowActions<InstituteDetailSignupStep>(canEdit)}
          menuLabel="More signup step actions"
          tone="teal"
        />
      </div>
    ))}
  </div>
);

const SubscriptionInformation = ({
  canEdit,
  subscriptions,
}: {
  canEdit: boolean;
  subscriptions: InstituteDetailSubscription[];
}) => (
  <div className={styles.subscriptionList}>
    {subscriptions.map((subscription) => (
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
            subscription.label === "Current Plan" ? styles.planChipCurrent : styles.planChipLast
          }`.trim()}
        >
          {subscription.label}
        </span>
        <ListingActions
          item={subscription}
          actions={getDetailRowActions<InstituteDetailSubscription>(canEdit)}
          menuLabel="More subscription actions"
          tone="teal"
        />
      </div>
    ))}
  </div>
);

const InstituteDetailPage: React.FC<InstituteDetailPageProps> = ({
  data,
  isLoading = false,
  onBack,
}) => {
  const { hasPermission } = useAuth();
  const canDeactivate = hasPermission(subscriptionBillingPermissions.deactivate);
  const canEdit = hasPermission(subscriptionBillingPermissions.edit);
  const canViewAudit = hasPermission(subscriptionBillingPermissions.auditView);
  const [selectedAssignedUser, setSelectedAssignedUser] =
    React.useState<InstituteDetailAssignedUser | null>(null);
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

  const handleCopy = React.useCallback((value: string, label: string) => {
    if (!value || value === "-") {
      return;
    }

    if (!navigator.clipboard?.writeText) {
      return;
    }

    void navigator.clipboard.writeText(value).then(() => {
      success(`${label} copied`);
    });
  }, []);

  const headerNode = (
    <div className={styles.modalHeader}>
      <Button
        variant="ghost"
        className={styles.backButton}
        startIcon={<ArrowLeft size={18} />}
        onClick={onBack}
      >
        Back
      </Button>
      <Text variant="title" className={styles.headerTitle} isBold align="center">
        Institute
      </Text>
      <div className={styles.headerActions}>
        <TextInput
          id="institute-detail-search"
          label=" "
          placeholder="Search"
          aria-label="Search institute detail"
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
          Jump
        </Button>
        <HeaderActionMenu canDeactivate={canDeactivate} canVerify={canEdit} />
      </div>
    </div>
  );

  return (
    <FullWidthModal open onClose={onBack} title={headerNode}>
      <section className={styles.page}>
        {isLoading && !data ? <LoadingComponent title="Institute" embedded /> : null}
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
                    <span className={styles.trialChip}>
                      {formatSubscriptionStatus(data.institute.status)}
                    </span>
                  </div>
                </div>

                <div className={styles.heroActions}>
                  <span className={styles.statusChip}>
                    {data.institute.status === "active" ? "Active" : "Deactive"}
                  </span>
                </div>
              </div>

              <div className={styles.sectionCard}>
                <SectionHeader
                  icon={<Info size={24} />}
                  isExpanded={expandedSections.basicInfo}
                  title="Basic Information"
                  onToggle={() => toggleSection("basicInfo")}
                />
                {expandedSections.basicInfo ? (
                  <div className={styles.infoBody}>
                    <DetailField label="Institute Type" value={data.institute.instituteType} />
                    <DetailField
                      label="Institute Sub Type"
                      value={data.institute.instituteSubtype}
                    />
                    <DetailField
                      label="Registration Date"
                      value={formatDate(data.institute.registrationDate)}
                    />
                    <DetailField label="Tenant ID" value={data.institute.tenantId} />
                    <DetailField
                      label="Last Updated"
                      value={formatDateTime(data.institute.updatedAt)}
                    />
                    <DetailField
                      label="Phone"
                      value={
                        <span className={styles.inlineValue}>
                          {data.assignedUsers[0]?.phone || "-"}
                          <button
                            type="button"
                            className={styles.copyButton}
                            aria-label="Copy phone"
                            onClick={() => handleCopy(data.assignedUsers[0]?.phone || "", "Phone")}
                          >
                            <Copy size={16} />
                          </button>
                        </span>
                      }
                    />
                    <DetailField
                      label="Email"
                      value={
                        <span className={styles.inlineValue}>
                          {data.institute.billingEmail}
                          <button
                            type="button"
                            className={styles.copyButton}
                            aria-label="Copy email"
                            onClick={() => handleCopy(data.institute.billingEmail, "Email")}
                          >
                            <Copy size={16} />
                          </button>
                        </span>
                      }
                    />
                    <div className={styles.contactActions}>
                      <Button
                        variant="secondary"
                        className={styles.contactButton}
                        startIcon={<Phone size={18} />}
                      >
                        Call Us
                      </Button>
                      <Button
                        variant="secondary"
                        className={styles.contactButton}
                        startIcon={<Mail size={18} />}
                      >
                        Email Us
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className={styles.sectionCard}>
                <SectionHeader
                  icon={<Clock size={24} />}
                  isExpanded={expandedSections.signup}
                  title="Signup Progress"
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
                  title="Subscription Information"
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
                onViewDetails={setSelectedAssignedUser}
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
        <AssignUserDialog
          initialValue={
            selectedAssignedUser
              ? {
                  email: selectedAssignedUser.email,
                  name: selectedAssignedUser.name,
                  phone: selectedAssignedUser.phone,
                }
              : null
          }
          isReadOnly
          open={Boolean(selectedAssignedUser)}
          title="Assigned User Details"
          subtitle={selectedAssignedUser?.role}
          onClose={() => setSelectedAssignedUser(null)}
        />
      </section>
    </FullWidthModal>
  );
};

export default InstituteDetailPage;
