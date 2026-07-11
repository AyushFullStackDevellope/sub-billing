/**
 * Plan Features Step
 *
 * Allows feature labels to be added, removed, edited, and reordered locally
 * before the Subscription Plan payload is submitted.
 */
import IconButton from "@mui/material/IconButton";
import { GripVertical, Trash2 } from "lucide-react";
import { Plus } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { Button, TextInput } from "../../../../../../../components/common/index";
import { listingFooterActionButtonSx } from "../../../../../../../components/listing/styles/index";
import listingStyles from "../../../../../../../shared/styles/listing.module.css";
import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../styles/SubscriptionPlans.module.css";
import type { SubscriptionPlanFormController } from "../../../types/subscriptionPlanForm.types";
import { StepLayout } from "../shared/index";

interface PlanFeaturesStepProps {
  controller: SubscriptionPlanFormController;
}

const PlanFeaturesStep: React.FC<PlanFeaturesStepProps> = ({ controller }) => {
  const { t } = useTranslation();
  const { addFeature, isReadOnly, removeFeature, reorderFeatures, updateFeature, values } =
    controller;
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);

  return (
    <StepLayout
      title={t("app.subscriptionBilling.createPlan.stepHeaders.features.title")}
      subtitle={t("app.subscriptionBilling.createPlan.stepHeaders.features.subtitle")}
    >
      <div className={styles.planFeatureList}>
        {values.features.map((feature, index) => (
          <div
            key={feature.id}
            className={`${styles.planFeatureRow} ${
              dragIndex === index ? moduleStyles.optionItemDragging : ""
            }`.trim()}
            draggable={!isReadOnly && values.features.length > 1}
            onDragStart={() => setDragIndex(index)}
            onDragOver={(event) => {
              event.preventDefault();

              if (isReadOnly || dragIndex === null || dragIndex === index) {
                return;
              }

              reorderFeatures(dragIndex, index);
              setDragIndex(index);
            }}
            onDragEnd={() => setDragIndex(null)}
          >
            <TextInput
              label=""
              className={styles.planFeatureInput}
              value={feature.label}
              size="small"
              margin="none"
              disabled={isReadOnly}
              onChange={(event) => updateFeature(feature.id, event.target.value)}
            />
            {!isReadOnly ? (
              <IconButton
                className={styles.planDeleteButton}
                aria-label={t("app.subscriptionBilling.createPlan.features.deleteAria")}
                onClick={() => removeFeature(feature.id)}
              >
                <Trash2 size={18} />
              </IconButton>
            ) : null}
            {!isReadOnly ? (
              <IconButton
                className={moduleStyles.optionDragHandle}
                disabled={values.features.length <= 1}
                aria-label={t("app.subscriptionBilling.createPlan.features.reorderAria")}
              >
                <GripVertical size={20} />
              </IconButton>
            ) : null}
          </div>
        ))}
      </div>
      {!isReadOnly ? (
        <div className={styles.planAddActionRow}>
          <Button
            variant="secondary"
            className={listingStyles.footerActionButton}
            startIcon={<Plus size={14} />}
            sx={listingFooterActionButtonSx}
            onClick={addFeature}
          >
            {t("app.subscriptionBilling.actions.addNew")}
          </Button>
        </div>
      ) : null}
    </StepLayout>
  );
};

export default PlanFeaturesStep;
