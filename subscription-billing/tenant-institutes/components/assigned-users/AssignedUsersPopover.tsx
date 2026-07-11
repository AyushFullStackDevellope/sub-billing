import MuiPopover from "@mui/material/Popover";
import React from "react";

import { Text } from "../../../../../../components/common/index";
import AssignedUsersList from "./AssignedUsersList";
import styles from "./styles/AssignedUsers.module.css";
import type { AssignedUserSummary } from "./types";

interface AssignedUsersPopoverTriggerProps {
  "aria-expanded": boolean;
  "aria-haspopup": "dialog";
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

interface AssignedUsersPopoverProps {
  title: string;
  trigger: (props: AssignedUsersPopoverTriggerProps) => React.ReactNode;
  users: AssignedUserSummary[];
}

const AssignedUsersPopover: React.FC<AssignedUsersPopoverProps> = ({ title, trigger, users }) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const isOpen = Boolean(anchorEl);

  const handleClick = React.useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl((current) => (current ? null : event.currentTarget));
  }, []);

  const handleClose = React.useCallback(() => {
    setAnchorEl(null);
  }, []);

  return (
    <>
      {trigger({
        "aria-expanded": isOpen,
        "aria-haspopup": "dialog",
        onClick: handleClick,
      })}
      <MuiPopover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { className: styles.popoverPaper } }}
      >
        <div className={styles.popoverHeader}>
          <Text as="span" isBold className={styles.popoverTitle}>
            {title}
          </Text>
          <Text as="span" isBold className={styles.popoverCount}>
            {users.length}
          </Text>
        </div>
        <div className={styles.popoverListWrap}>
          <AssignedUsersList users={users} />
        </div>
      </MuiPopover>
    </>
  );
};

export default AssignedUsersPopover;
