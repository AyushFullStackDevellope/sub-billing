import React from "react";
import { useTranslation } from "react-i18next";

import { Text } from "../../../../../../components/common/index";
import AssignedUserAvatar from "./AssignedUserAvatar";
import styles from "./styles/AssignedUsers.module.css";
import type { AssignedUserSummary } from "./types";
import { getAssignedUserDisplayName, getAssignedUserKey } from "./utils";

interface AssignedUsersListProps {
  emptyLabel?: string;
  users: AssignedUserSummary[];
}

const AssignedUsersList: React.FC<AssignedUsersListProps> = ({ emptyLabel, users }) => {
  const { t } = useTranslation();

  if (users.length === 0) {
    return (
      <Text as="span" tone="secondary" className={styles.listEmpty}>
        {emptyLabel ?? t("app.subscriptionBilling.assignedUsers.noUsersAssigned")}
      </Text>
    );
  }

  return (
    <div className={styles.list} role="list">
      {users.map((user, index) => (
        <div key={getAssignedUserKey(user, index)} className={styles.listItem} role="listitem">
          <AssignedUserAvatar user={user} />
          <div className={styles.listItemMeta}>
            <Text as="span" isBold className={styles.listItemName}>
              {getAssignedUserDisplayName(user)}
            </Text>
            {user.email ? (
              <Text as="span" tone="secondary" className={styles.listItemDetail}>
                <Text as="span" className={styles.listItemDetailLabel}>
                  {t("app.subscriptionBilling.assignedUsers.email")}:
                </Text>{" "}
                {user.email}
              </Text>
            ) : null}
            {user.phone ? (
              <Text as="span" tone="secondary" className={styles.listItemDetail}>
                <Text as="span" className={styles.listItemDetailLabel}>
                  {t("app.subscriptionBilling.assignedUsers.phone")}:
                </Text>{" "}
                {user.phone}
              </Text>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AssignedUsersList;
