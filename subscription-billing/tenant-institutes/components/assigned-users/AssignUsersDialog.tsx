import Autocomplete from "@mui/material/Autocomplete";
import CircularProgress from "@mui/material/CircularProgress";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, Chip, Text, TextInput } from "../../../../../../components/common/index";
import DialogShell from "../../../shared/components/DialogShell";
import AssignedUserAvatar from "./AssignedUserAvatar";
import styles from "./styles/AssignedUsers.module.css";
import type { AssignedUserSummary } from "./types";
import { getAssignedUserDisplayName } from "./utils";

interface AssignUsersDialogProps {
  hasSearchError?: boolean;
  initialUsers: AssignedUserSummary[];
  isReadOnly?: boolean;
  isSaving?: boolean;
  isSearching?: boolean;
  open: boolean;
  subtitle?: string;
  title?: string;
  userOptions: AssignedUserSummary[];
  onClose: () => void;
  onSave?: (userIds: string[]) => Promise<void> | void;
  onSearchTextChange?: (value: string) => void;
}

const mergeUsers = (options: AssignedUserSummary[], selectedUsers: AssignedUserSummary[]) => {
  const usersById = new Map<string, AssignedUserSummary>();

  [...selectedUsers, ...options].forEach((user) => {
    if (user.id) {
      usersById.set(user.id, user);
    }
  });

  return Array.from(usersById.values());
};

const UserOption = ({ user }: { user: AssignedUserSummary }) => {
  const displayName = getAssignedUserDisplayName(user);

  return (
    <div className={styles.optionRow}>
      <AssignedUserAvatar user={user} className={styles.optionAvatar} />
      <div className={styles.optionMeta}>
        <Text as="span" isBold className={styles.optionName}>
          {displayName}
        </Text>
        {user.email ? (
          <Text as="span" tone="secondary" className={styles.optionDetail}>
            {user.email}
          </Text>
        ) : null}
        {user.phone ? (
          <Text as="span" tone="secondary" className={styles.optionDetail}>
            {user.phone}
          </Text>
        ) : null}
      </div>
    </div>
  );
};

const AssignUsersDialog: React.FC<AssignUsersDialogProps> = ({
  hasSearchError = false,
  initialUsers,
  isReadOnly = false,
  isSaving = false,
  isSearching = false,
  open,
  subtitle,
  title,
  userOptions,
  onClose,
  onSave,
  onSearchTextChange,
}) => {
  const { t } = useTranslation();
  const [searchText, setSearchText] = React.useState("");
  const deferredSearchText = React.useDeferredValue(searchText.trim());
  const [selectedUsers, setSelectedUsers] = React.useState<AssignedUserSummary[]>([]);
  const [hasInvalidSelection, setHasInvalidSelection] = React.useState(false);
  const mergedOptions = React.useMemo(
    () => mergeUsers(userOptions, selectedUsers),
    [selectedUsers, userOptions],
  );

  React.useEffect(() => {
    if (!open) {
      return;
    }

    setSelectedUsers(initialUsers.filter((user) => user.id));
    setSearchText("");
    setHasInvalidSelection(false);
  }, [initialUsers, open]);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    onSearchTextChange?.(deferredSearchText);
  }, [deferredSearchText, onSearchTextChange, open]);

  const handleSave = async () => {
    const validUserIds = selectedUsers
      .map((user) => user.id?.trim())
      .filter((userId): userId is string => Boolean(userId));

    if (validUserIds.length !== selectedUsers.length) {
      setHasInvalidSelection(true);
      return;
    }

    setHasInvalidSelection(false);
    const userIds = Array.from(new Set(validUserIds));
    await onSave?.(userIds);
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      maxWidth={false}
      paperClassName={styles.dialogPaper}
      title={title ?? t("app.subscriptionBilling.assignedUsers.assignUsers")}
      subtitle={subtitle}
    >
      <div className={styles.dialogBody}>
        <div className={styles.field}>
          <Text as="span" isBold className={styles.fieldLabel}>
            {t("app.subscriptionBilling.assignedUsers.assignedUsers")}
          </Text>
          <Autocomplete
            multiple
            disableCloseOnSelect
            filterSelectedOptions
            disabled={isReadOnly || isSaving}
            options={mergedOptions}
            value={selectedUsers}
            inputValue={searchText}
            loading={isSearching}
            noOptionsText={t("app.subscriptionBilling.assignedUsers.noUsersFound")}
            loadingText={t("app.subscriptionBilling.assignedUsers.loadingUsers")}
            getOptionLabel={getAssignedUserDisplayName}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onInputChange={(_event, value) => setSearchText(value)}
            onChange={(_event, value) => {
              setSelectedUsers(value);
              setHasInvalidSelection(false);
            }}
            renderOption={(props, option) => {
              const { className, ...optionProps } = props;

              return (
                <li
                  {...optionProps}
                  key={option.id}
                  className={`${className ?? ""} ${styles.optionItem}`.trim()}
                >
                  <UserOption user={option} />
                </li>
              );
            }}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => {
                const { key, ...tagProps } = getTagProps({ index });
                const displayName = getAssignedUserDisplayName(option);

                return (
                  <Chip
                    key={key}
                    {...tagProps}
                    label={displayName}
                    avatar={<AssignedUserAvatar user={option} />}
                    className={styles.selectedChip}
                  />
                );
              })
            }
            renderInput={(params) => (
              <TextInput
                {...params}
                label=""
                className={styles.autocomplete}
                placeholder={t("app.subscriptionBilling.assignedUsers.searchUsers")}
                error={hasSearchError || hasInvalidSelection}
                helperText={
                  hasInvalidSelection
                    ? t("app.subscriptionBilling.assignedUsers.invalidUserSelected")
                    : hasSearchError
                      ? t("app.subscriptionBilling.assignedUsers.loadError")
                      : undefined
                }
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {isSearching ? <CircularProgress color="inherit" size={18} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
        </div>
      </div>
      {!isReadOnly ? (
        <div className={styles.dialogActions}>
          <Button
            variant="secondary"
            className={styles.cancelButton}
            disabled={isSaving}
            onClick={onClose}
          >
            {t("app.common.actions.cancel")}
          </Button>
          <Button
            className={styles.saveButton}
            disabled={isSaving}
            isLoading={isSaving}
            onClick={handleSave}
          >
            {t("app.common.actions.save")}
          </Button>
        </div>
      ) : null}
    </DialogShell>
  );
};

export default AssignUsersDialog;
