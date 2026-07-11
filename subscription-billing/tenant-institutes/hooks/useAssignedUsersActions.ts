import React from "react";

import { usePlatformAdminUsersQuery } from "../../../users/hooks/index";
import type { AdminUser } from "../../../users/types/users";
import type { AssignedUserSummary } from "../components/assigned-users/index";
import type { TenantInstituteSubscription } from "../types/tenantInstitutes.types";

interface UseAssignedUsersActionsProps {
  onAssignUsers: (
    item: TenantInstituteSubscription,
    userIds: string[],
    selectedUsers: AssignedUserSummary[],
  ) => Promise<void> | void;
}

const fromAdminUser = (user: AdminUser): AssignedUserSummary => ({
  avatarUrl: null,
  email: user.email,
  id: user.id,
  name: user.name,
  phone: "",
});

export const useAssignedUsersActions = ({ onAssignUsers }: UseAssignedUsersActionsProps) => {
  const [selectedItem, setSelectedItem] = React.useState<TenantInstituteSubscription | null>(null);
  const [userSearchText, setUserSearchText] = React.useState("");

  const usersQuery = usePlatformAdminUsersQuery({ search: userSearchText });
  const userOptions = React.useMemo(
    () => usersQuery.data?.items.map(fromAdminUser) ?? [],
    [usersQuery.data?.items],
  );

  const closeAssignDialog = React.useCallback(() => {
    setSelectedItem(null);
  }, []);

  const handleSaveAssignedUsers = React.useCallback(
    async (userIds: string[]) => {
      if (!selectedItem) {
        return;
      }

      const usersById = new Map<string, AssignedUserSummary>();
      [...selectedItem.assignedUsers, ...userOptions].forEach((user) => {
        if (user.id) {
          usersById.set(user.id, user);
        }
      });

      const selectedUsers = userIds
        .map((userId) => usersById.get(userId))
        .filter((user): user is AssignedUserSummary => Boolean(user));

      await onAssignUsers(selectedItem, userIds, selectedUsers);
      closeAssignDialog();
    },
    [closeAssignDialog, onAssignUsers, selectedItem, userOptions],
  );

  return {
    selectedItem,
    setSelectedItem,
    userSearchText,
    setUserSearchText,
    usersQuery,
    userOptions,
    closeAssignDialog,
    handleSaveAssignedUsers,
  };
};
