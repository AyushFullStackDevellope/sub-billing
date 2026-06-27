import React from "react";

import moduleStyles from "../../../../../modules/styles/ModuleForm.module.css";

interface FieldLabelProps {
  children: string;
  required?: boolean;
}

const FieldLabel: React.FC<FieldLabelProps> = ({ children, required = false }) => (
  <label className={moduleStyles.fieldLabel}>
    {children}
    {required ? <span className={moduleStyles.required}>*</span> : null}
  </label>
);

export default FieldLabel;
