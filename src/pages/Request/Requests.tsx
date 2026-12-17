import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Modal, Popconfirm, Space, Table, message } from 'antd';
import type { TableColumnsType } from 'antd';
import { Check, Edit, Plus, Trash2, X } from 'lucide-react';
import { useAppDispatch, useAppSelector, useOrdersList } from '../../state/hooks';
import { BasePageTemplate } from '../../templates/BasePageTemplate';
import type { CreateOrderCommand, OrderItem } from '../../types/order';
import { AuthorizationGuard } from '../../auth/AuthorizationGuard';
import { canAccess } from '../../auth/authorization';
import { selectAuthUser, selectAuthorizationError, authorizationErrorCleared } from '../../state/slices/authSlice';
import { selectOrderDeleteStatus, selectOrderUpdateStatus } from '../../state/slices/orderMutationsSlice';
import { authorizedMutationRequested } from '../../state/middleware/authorizationMiddleware';
import { NewRequestWizard } from '../../components/organisms/NewRequestWizard/NewRequestWizard';
import {
  submitRequest,
  selectOrderSubmissionError,
  selectOrderSubmissionStatus,
  orderSubmissionReset,
} from '../../state/slices/orderSubmissionSlice';
import { ActionButton } from '../../components/atoms/ActionButton/ActionButton';
import { FormFieldLabel } from '../../components/atoms/FormFieldLabel/FormFieldLabel';
import { paths } from '../../routes/paths';
import './Requests.scss';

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

const baseColumns: TableColumnsType<OrderItem> = [
  {
    title: 'School Name',
    dataIndex: 'schoolName',
    key: 'schoolName',
    render: value => value || '-',
  },
  {
    title: 'Billing Account No.',
    key: 'billingAccountNo',
    render: (_, request) => request.billingAccountNo ?? request.customerAccount ?? '-',
  },
  {
    title: 'BAG',
    key: 'bag',
    render: (_, request) => request.bag ?? request.orderPoNumber ?? '-',
  },
  {
    title: 'Required By Date',
    key: 'requiredByDate',
    render: (_, request) => formatDate(request.requiredByDate ?? request.requestedDeliveryDate),
  },
  {
    title: 'Ceremony Date',
    key: 'ceremonyDate',
    render: (_, request) => formatDate(request.ceremonyDate ?? request.graduationDate),
  },
  {
    title: 'Shipping Date',
    key: 'shippingDate',
    render: (_, request) => formatDate(request.shippingDate ?? request.distributionDate),
  },
  {
    title: 'Expected Suitcase Return Date',
    key: 'expectedSuitcaseReturnDate',
    render: (_, request) => formatDate(request.expectedSuitcaseReturnDate),
  },
  {
    title: 'Sales Rep',
    key: 'salesRep',
    render: (_, request) => request.salesRep ?? request.repName ?? '-',
  },
  {
    title: 'Status',
    key: 'status',
    render: (_, request) => request.status ?? request.status ?? '-',
  },
];

export const Requests = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectAuthUser);
  const authorizationError = useAppSelector(selectAuthorizationError);
  const updateStatus = useAppSelector(selectOrderUpdateStatus);
  const deleteStatus = useAppSelector(selectOrderDeleteStatus);
  const submissionStatus = useAppSelector(selectOrderSubmissionStatus);
  const submissionError = useAppSelector(selectOrderSubmissionError);
  const { data, loading, error, refetch } = useOrdersList('recent');
  const [messageApi, messageContext] = message.useMessage();
  const [editingRequest, setEditingRequest] = useState<OrderItem | null>(null);
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (authorizationError) {
      messageApi.error(authorizationError);
      dispatch(authorizationErrorCleared());
    }
  }, [authorizationError, dispatch, messageApi]);

  useEffect(() => {
    if (updateStatus === 'succeeded' || deleteStatus === 'succeeded' || submissionStatus === 'succeeded') {
      refetch();
    }
  }, [deleteStatus, refetch, submissionStatus, updateStatus]);

  const handleCreateRequest = async (request: CreateOrderCommand) => {
    const result = await dispatch(
      authorizedMutationRequested({
        operation: 'create-order',
        payload: request,
      }),
    );

    if (submitRequest.fulfilled.match(result)) {
      setIsNewRequestOpen(false);
      dispatch(orderSubmissionReset());
    }
  };

  const columns = useMemo<TableColumnsType<OrderItem>>(() => {
    const actionColumn: TableColumnsType<OrderItem>[number] = {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      onCell: () => ({
        onClick: event => event.stopPropagation(),
      }),
      render: (_, request) => {
        const ownerId = request.createdByUserId ?? request.submittedByUserId ?? undefined;
        const canUpdate = canAccess(user, { permission: 'update', resourceOwnerId: ownerId });
        const canDelete = canAccess(user, { permission: 'delete', resourceOwnerId: ownerId });

        if (!canUpdate && !canDelete) return null;

        return (
          <Space size="small">
            <AuthorizationGuard user={user} permission="update" resourceOwnerId={ownerId}>
              <ActionButton
                size="small"
                icon={<Edit size={14} />}
                onClick={() => {
                  setEditingRequest(request);
                  form.setFieldsValue({
                    schoolName: request.schoolName,
                    billingAccountNo: request.billingAccountNo ?? request.customerAccount,
                    bag: request.bag ?? request.orderPoNumber,
                    salesRep: request.salesRep ?? request.repName,
                  });
                }}
              >
                Edit
              </ActionButton>
            </AuthorizationGuard>
            <AuthorizationGuard user={user} permission="delete" resourceOwnerId={ownerId}>
              <Popconfirm
                title="Delete this request?"
                description="This action cannot be undone."
                okText="Delete"
                cancelText="Cancel"
                onConfirm={() =>
                  dispatch(
                    authorizedMutationRequested({
                      operation: 'delete-order',
                      resourceOwnerId: ownerId,
                      payload: request.id,
                    }),
                  )
                }
              >
                <ActionButton size="small" danger icon={<Trash2 size={14} />}>
                  Delete
                </ActionButton>
              </Popconfirm>
            </AuthorizationGuard>
          </Space>
        );
      },
    };

    const ownResourceId = user?.id;
    return canAccess(user, { permission: 'update', resourceOwnerId: ownResourceId }) ||
      canAccess(user, { permission: 'delete', resourceOwnerId: ownResourceId })
      ? [...baseColumns, actionColumn]
      : baseColumns;
  }, [dispatch, form, user]);

  const handleEdit = (values: { schoolName: string; billingAccountNo?: string; bag?: string; salesRep?: string }) => {
    if (!editingRequest) return;

    const ownerId = editingRequest.createdByUserId ?? editingRequest.submittedByUserId ?? undefined;
    dispatch(
      authorizedMutationRequested({
        operation: 'update-order',
        resourceOwnerId: ownerId,
        payload: {
          id: editingRequest.id,
          schoolName: values.schoolName,
          customerAccount: values.billingAccountNo,
          orderPoNumber: values.bag,
          repName: values.salesRep,
        },
      }),
    );
    setEditingRequest(null);
  };

  return (
    <BasePageTemplate
      title="Requests"
      subtitle="Review generated AO Suitcase Kit requests."
      error={error ?? submissionError}
      actions={
        <AuthorizationGuard user={user} permission="read">
          <ActionButton icon={<Plus size={14} />} onClick={() => setIsNewRequestOpen(true)}>
            New Request
          </ActionButton>
        </AuthorizationGuard>
      }
    >
      {messageContext}
      <Table<OrderItem>
        className="requests-table"
        columns={columns}
        dataSource={data?.data ?? []}
        loading={loading}
        rowKey="id"
        pagination={false}
        scroll={{ x: 'max-content' }}
        title={() => 'AO Suitcase Kit'}
        locale={{ emptyText: 'No request generated' }}
        onRow={record => ({
          onClick: () => navigate(paths.requestDetail(record.id)),
        })}
      />

      <Modal
        title="Edit request"
        open={editingRequest !== null}
        onCancel={() => setEditingRequest(null)}
        maskClosable={false}
        confirmLoading={updateStatus === 'loading'}
        destroyOnHidden
        footer={[
          <ActionButton key="cancel" variant="ghost" icon={<X size={14} />} onClick={() => setEditingRequest(null)}>
            Cancel
          </ActionButton>,
          <ActionButton
            key="save"
            icon={<Check size={14} />}
            loading={updateStatus === 'loading'}
            onClick={() => form.submit()}
          >
            Save
          </ActionButton>,
        ]}
      >
        <Form form={form} layout="vertical" onFinish={handleEdit}>
          <Form.Item
            name="schoolName"
            label={<FormFieldLabel>School Name</FormFieldLabel>}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="billingAccountNo" label={<FormFieldLabel>Billing Account No.</FormFieldLabel>}>
            <Input />
          </Form.Item>
          <Form.Item name="bag" label={<FormFieldLabel>BAG</FormFieldLabel>}>
            <Input />
          </Form.Item>
          <Form.Item name="salesRep" label={<FormFieldLabel>Sales Rep</FormFieldLabel>}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <NewRequestWizard
        open={isNewRequestOpen}
        loading={submissionStatus === 'loading'}
        onCancel={() => setIsNewRequestOpen(false)}
        onSubmit={handleCreateRequest}
      />
    </BasePageTemplate>
  );
};
