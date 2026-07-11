import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Text } from "../../../../../../components/common/index";
import AssignedUserAvatar from "./AssignedUserAvatar";
import AssignedUsersAvatarGroup from "./AssignedUsersAvatarGroup";
import AssignedUsersPopover from "./AssignedUsersPopover";
import styles from "./styles/AssignedUsers.module.css";
import type { AssignedUserSummary } from "./types";
import { getAssignedUserDisplayName } from "./utils";

interface AssignedUsersCellProps {
  emptyLabel?: string;
  groupLabel?: string;
  users: AssignedUserSummary[];
}

const AssignedUsersCell: React.FC<AssignedUsersCellProps> = ({ emptyLabel, groupLabel, users }) => {
  const { t } = useTranslation();
  const assignedUsers = users.filter((user) => getAssignedUserDisplayName(user));

  if (assignedUsers.length === 0) {
    return (
      <Text as="span" tone="secondary" className={styles.cellEmpty}>
        {emptyLabel ?? t("app.subscriptionBilling.assignedUsers.noUsersAssigned")}
      </Text>
    );
  }

  if (assignedUsers.length === 1) {
    const user = assignedUsers[0];

    return (
      <div className={styles.cellSingleUser}>
        <AssignedUserAvatar user={user} />
        <Text as="span" isBold className={styles.cellSingleUserName}>
          {getAssignedUserDisplayName(user)}
        </Text>
      </div>
    );
  }

  return (
    <AssignedUsersPopover
      users={assignedUsers}
      title={groupLabel ?? t("app.subscriptionBilling.assignedUsers.assignedUsers")}
      trigger={(triggerProps) => (
        <Button
          {...triggerProps}
          variant="ghost"
          className={styles.avatarGroupTrigger}
          aria-label={groupLabel ?? t("app.subscriptionBilling.assignedUsers.assignedUsers")}
        >
          <AssignedUsersAvatarGroup users={assignedUsers} maxVisible={2} />
        </Button>
      )}
    />
  );
};

export default AssignedUsersCell;
