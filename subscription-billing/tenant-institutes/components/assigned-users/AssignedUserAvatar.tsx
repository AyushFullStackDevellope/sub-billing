import Avatar from "@mui/material/Avatar";
import React from "react";

import styles from "./styles/AssignedUsers.module.css";
import type { AssignedUserSummary } from "./types";
import { getAssignedUserDisplayName, getAssignedUserInitials } from "./utils";

interface AssignedUserAvatarProps {
  className?: string;
  user: AssignedUserSummary;
}

const AssignedUserAvatar: React.FC<AssignedUserAvatarProps> = ({ className, user }) => {
  const displayName = getAssignedUserDisplayName(user);

  return (
    <Avatar
      alt={displayName}
      src={user.avatarUrl || undefined}
      className={`${styles.avatar} ${className ?? ""}`.trim()}
    >
      {getAssignedUserInitials(displayName)}
    </Avatar>
  );
};

export default AssignedUserAvatar;
