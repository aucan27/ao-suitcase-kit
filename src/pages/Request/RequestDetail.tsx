import { useEffect } from 'react';
import { Card, Descriptions, Empty, Spin, Tag } from 'antd';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ActionButton } from '../../components/atoms/ActionButton/ActionButton';
import { paths } from '../../routes/paths';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import {
  fetchOrderDetail,
  selectOrderDetail,
  selectOrderDetailError,
  selectOrderDetailStatus,
} from '../../state/slices/orderDetailSlice';
import { BasePageTemplate } from '../../templates/BasePageTemplate';
import './RequestDetail.scss';

const formatDate = (value?: string | null) => {
  if (!value) return '-';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const RequestDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const request = useAppSelector(selectOrderDetail);
  const status = useAppSelector(selectOrderDetailStatus);
  const error = useAppSelector(selectOrderDetailError);

  useEffect(() => {
    if (!id) return;
    const promise = dispatch(fetchOrderDetail(id));
    return () => promise.abort();
  }, [dispatch, id]);

  const isLoading = status === 'loading';
  const notFound = status === 'succeeded' && !request;

  return (
    <BasePageTemplate
      title={request ? request.schoolName : `Request #${id ?? ''}`}
      subtitle={request ? `Order PO: ${request.orderPoNumber ?? '-'}` : 'Review AO Suitcase Kit request details.'}
      breadcrumbs={[{ label: 'Requests', to: paths.requests }, { label: `Request #${id ?? ''}` }]}
      error={error}
      actions={
        <ActionButton variant="ghost" icon={<ArrowLeft size={14} />} onClick={() => navigate(paths.requests)}>
          Back to Requests
        </ActionButton>
      }
    >
      {isLoading && (
        <div className="request-detail-state">
          <Spin size="large" />
        </div>
      )}

      {!isLoading && notFound && (
        <Card className="request-detail-card">
          <Empty description="Request not found." />
        </Card>
      )}

      {!isLoading && request && (
        <div className="request-detail-grid">
          <Card title="General Information" className="request-detail-card">
            <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small">
              <Descriptions.Item label="School Name">{request.schoolName || '-'}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color="blue">{request.status || '-'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Billing Account No.">{request.customerAccount ?? '-'}</Descriptions.Item>
              <Descriptions.Item label="Order PO / BAG">{request.orderPoNumber ?? '-'}</Descriptions.Item>
              <Descriptions.Item label="Order Type">{request.orderType || '-'}</Descriptions.Item>
              <Descriptions.Item label="Order Kind">{request.orderKind || '-'}</Descriptions.Item>
              <Descriptions.Item label="Sales Rep">{request.repName ?? '-'}</Descriptions.Item>
              <Descriptions.Item label="Alpha Pack">{request.alphaPack ? 'Yes' : 'No'}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="Dates & Shipping" className="request-detail-card">
            <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small">
              <Descriptions.Item label="Required By Date">
                {formatDate(request.requestedDeliveryDate)}
              </Descriptions.Item>
              <Descriptions.Item label="Ceremony Date">{formatDate(request.graduationDate)}</Descriptions.Item>
              <Descriptions.Item label="Shipping Date">{formatDate(request.distributionDate)}</Descriptions.Item>
              <Descriptions.Item label="Can Ship Early">{request.canShipEarly ? 'Yes' : 'No'}</Descriptions.Item>
              <Descriptions.Item label="Ship To">{request.shipTo ?? '-'}</Descriptions.Item>
              <Descriptions.Item label="Attention">{request.attn ?? '-'}</Descriptions.Item>
              <Descriptions.Item label="Address" span={2}>
                {[request.streetAddress, request.city, request.state, request.zipCode].filter(Boolean).join(', ') ||
                  '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Comments" span={2}>
                {request.comments ?? '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </div>
      )}
    </BasePageTemplate>
  );
};
