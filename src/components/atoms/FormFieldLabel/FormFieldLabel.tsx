import { Typography } from 'antd';
import type { ReactNode } from 'react';

interface FormFieldLabelProps {
  children: ReactNode;
}

export const FormFieldLabel = ({ children }: FormFieldLabelProps) => (
  <Typography.Title level={5} className="form-field-label">
    {children}
  </Typography.Title>
);
