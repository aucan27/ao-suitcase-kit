import { Alert } from 'antd';

export const ErrorAlert = ({ message }: { message: string }) => (
  <Alert type="error" title="Error" description={message} showIcon style={{ marginBottom: 16 }} />
);
