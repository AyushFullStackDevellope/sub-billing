import { GripVertical, Trash2 } from "lucide-react";
import { Plus } from "lucide-react";
import React from "react";

import { Button } from "../../../../../../../../components/common";
import moduleStyles from "../../../../../../modules/styles/ModuleForm.module.css";
import styles from "../../../../../styles/SubscriptionBilling.module.css";
import type { SubscriptionPlanFormController } from "../../../../../types/subscriptionPlanForm.types";
import { subscriptionBillingLabels } from "../../../../../utils";
import { StepLayout } from "../../shared";

interface PlanFeaturesStepProps {
  controller: SubscriptionPlanFormController;
}

const PlanFeaturesStep: React.FC<PlanFeaturesStepProps> = ({ controller }) => {
  const { addFeature, isReadOnly, removeFeature, reorderFeatures, updateFeature, values } =
    controller;
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);

  return (
    <StepLayout title="Plan Features" subtitle="Manage plan features">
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
            <input
              className={styles.planFeatureInput}
              value={feature.label}
              disabled={isReadOnly}
              onChange={(event) => updateFeature(feature.id, event.target.value)}
            />
            {!isReadOnly ? (
              <button
                type="button"
                className={styles.planDeleteButton}
                aria-label="Delete feature"
                onClick={() => removeFeature(feature.id)}
              >
                <Trash2 size={18} />
              </button>
            ) : null}
            {!isReadOnly ? (
              <button
                type="button"
                className={moduleStyles.optionDragHandle}
                disabled={values.features.length <= 1}
                aria-label="Reorder feature"
              >
                <GripVertical size={20} />
              </button>
            ) : null}
          </div>
        ))}
      </div>
      {!isReadOnly ? (
        <div className={`${moduleStyles.cardFooterBar} ${styles.planAddActionRow}`.trim()}>
          <Button
            variant="secondary"
            className={`${moduleStyles.addRowButton} ${styles.planAddButton}`.trim()}
            startIcon={<Plus size={14} />}
            onClick={addFeature}
          >
            {subscriptionBillingLabels.addNew}
          </Button>
        </div>
      ) : null}
    </StepLayout>
  );
};

export default PlanFeaturesStep;
