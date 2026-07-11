import React from "react";
import { useTranslation } from "react-i18next";

import Listing from "../../../../../../../../components/listing/index";
import moduleStyles from "../../../../../../modules/styles/ModuleForm.module.css";
import { useSubscriptionPlanOptionListConfig } from "../../../../hooks/useSubscriptionPlanOptionListConfig";
import type { SubscriptionPlanFormController } from "../../../../types/subscriptionPlanForm.types";
import type { SubscriptionPlanOption } from "../../../../types/subscriptionPlans.types";

interface ListProps {
  controller: SubscriptionPlanFormController;
}

const List: React.FC<ListProps> = ({ controller }) => {
  const { t } = useTranslation();
  const kind = "storage";
  const rows = controller.values.storageOptions;
  const isReadOnly = controller.isReadOnly;
  const valueHeader = t("app.subscriptionBilling.createPlan.optionTable.valueHeader.storage");
  const actionLabel = t("app.subscriptionBilling.actions.addNew");

  const { columns, actions, onAdd } = useSubscriptionPlanOptionListConfig({
    controller,
    kind,
    valueHeader,
  });

  return (
    <div className={moduleStyles.sectionCard}>
      <Listing<SubscriptionPlanOption>
        items={rows}
        getItemId={(item) => item.id}
        viewMode="table"
        table={{
          columns,
          actions,
          actionsHeaderLabel: t("app.subscriptionBilling.list.actionsHeader"),
          actionsMenuLabel: t("app.subscriptionBilling.createPlan.optionTable.moreActions"),
        }}
        card={{ renderHeader: () => null, renderBody: () => null }}
        compact={{ renderContent: () => null }}
        emptyState={{
          title: t(`app.subscriptionBilling.createPlan.optionTable.empty.${kind}.title`),
          subtitle: t(`app.subscriptionBilling.createPlan.optionTable.empty.${kind}.subtitle`),
          buttonLabel: isReadOnly ? undefined : actionLabel,
          onButtonClick: isReadOnly ? undefined : onAdd,
        }}
        footerAction={isReadOnly ? undefined : { label: actionLabel, onClick: onAdd }}
      />
    </div>
  );
};

export default List;
