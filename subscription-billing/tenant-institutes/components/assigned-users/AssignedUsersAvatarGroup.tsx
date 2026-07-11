import React from "react";

import AssignedUserAvatar from "./AssignedUserAvatar";
import styles from "./styles/AssignedUsers.module.css";
import type { AssignedUserSummary } from "./types";
import { getAssignedUserKey } from "./utils";

interface AssignedUsersAvatarGroupProps {
  maxVisible?: number;
  users: AssignedUserSummary[];
}

const AssignedUsersAvatarGroup: React.FC<AssignedUsersAvatarGroupProps> = ({
  maxVisible = 2,
  users,
}) => {
  const visibleUsers = users.slice(0, maxVisible);
  const hiddenCount = users.length - visibleUsers.length;

  return (
    <span className={styles.avatarStack}>
      {visibleUsers.map((user, index) => (
        <span key={getAssignedUserKey(user, index)} className={styles.avatarStackItem}>
          <AssignedUserAvatar user={user} />
        </span>
      ))}
      {hiddenCount > 0 ? <span className={styles.moreBadge}>+{hiddenCount}</span> : null}
    </span>
  );
};

export default AssignedUsersAvatarGroup;
