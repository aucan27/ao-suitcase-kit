import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  Descriptions,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
} from 'antd';
import type { TableColumnsType } from 'antd';
import { Building2, Computer, Pencil, Plus, ShieldCheck, Trash2, UserRound, Users } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { equipmentsApi } from '../../api/equipmentsApi';
import { toErrorMessage } from '../../api/toErrorMessage';
import { usersApi } from '../../api/usersApi';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { selectAuthLoadStatus, selectAuthUser } from '../../state/slices/authSlice';
import { fetchAllCatalogs, selectCatalogsLoadStatus, selectCatalogsError } from '../../state/slices/catalogsSlice';
import { BasePageTemplate } from '../../templates/BasePageTemplate';
import { paths } from '../../routes/paths';
import { canAccess } from '../../auth/authorization';
import type { Catalogs, EquipmentCatalogs, UserCatalogs } from '../../types/catalogs';
import './Profile.scss';

type CatalogName = keyof Catalogs;
type UserFormValues = Omit<UserCatalogs, 'id' | 'schoolName' | 'schoolAccountNumber'> & {
  schoolName: string;
  schoolAccountNumber: string;
};
type EquipmentFormValues = Omit<EquipmentCatalogs, 'id' | 'itemImageUrl'> & {
  itemImageUrl: string;
};

const emptyUserForm: UserFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  role: '',
  schoolName: '',
  schoolAccountNumber: '',
};

const emptyEquipmentForm: EquipmentFormValues = {
  name: '',
  itemCategory: '',
  itemDescription: '',
  itemCode: '',
  itemPrice: 0,
  itemImageUrl: '',
};

const catalogLabels: Record<CatalogName, string> = {
  schools: 'Schools',
  equipments: 'Equipments',
  kits: 'Kits',
  users: 'Users',
};

const permissionRows = [
  { key: 'SUPER_USER', role: 'Super User', create: true, read: true, update: true, delete: true },
  { key: 'ADMIN', role: 'Admin', create: true, read: true, update: true, delete: false },
  { key: 'ACCOUNT_EXECUTIVE', role: 'Account Executive', create: true, read: true, update: true, delete: false },
  { key: 'REGULAR_USER', role: 'Regular User', create: true, read: true, update: false, delete: false },
  { key: 'SALES_REP', role: 'Sales Rep', create: true, read: true, update: false, delete: false },
];

const permissionColumns: TableColumnsType<(typeof permissionRows)[number]> = [
  { title: 'Role', dataIndex: 'role', key: 'role' },
  { title: 'Create', dataIndex: 'create', key: 'create', render: value => <Checkbox checked={value} disabled /> },
  { title: 'Read', dataIndex: 'read', key: 'read', render: value => <Checkbox checked={value} disabled /> },
  { title: 'Update', dataIndex: 'update', key: 'update', render: value => <Checkbox checked={value} disabled /> },
  { title: 'Delete', dataIndex: 'delete', key: 'delete', render: value => <Checkbox checked={value} disabled /> },
];

export const Profile = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const canManage = canAccess(user, { permission: 'manage' });
  const authLoadStatus = useAppSelector(selectAuthLoadStatus);
  const catalogs = useAppSelector(state => state.catalogs.data);
  const schools = catalogs.schools;
  const users = catalogs.users;
  const equipments = catalogs.equipments;
  const catalogStatus = useAppSelector(selectCatalogsLoadStatus);
  const catalogError = useAppSelector(selectCatalogsError);
  const [messageApi, messageContextHolder] = message.useMessage();
  const [userForm] = Form.useForm<UserFormValues>();
  const [equipmentForm] = Form.useForm<EquipmentFormValues>();
  const [editingUser, setEditingUser] = useState<UserCatalogs | null>(null);
  const [editingEquipment, setEditingEquipment] = useState<EquipmentCatalogs | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [isSavingEquipment, setIsSavingEquipment] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);
  const [deletingEquipmentId, setDeletingEquipmentId] = useState<number | null>(null);

  useEffect(() => {
    if (canManage && catalogStatus === 'idle') {
      dispatch(fetchAllCatalogs());
    }
  }, [canManage, catalogStatus, dispatch]);

  const catalogRows = useMemo(
    () =>
      (Object.keys(catalogLabels) as CatalogName[]).map(name => ({
        key: name,
        name: catalogLabels[name],
        records: catalogs[name].length,
      })),
    [catalogs],
  );

  if (authLoadStatus === 'idle' || authLoadStatus === 'loading') {
    return <Spin description="Restoring session..." />;
  }

  if (!canManage) {
    return <Navigate to={paths.home} replace />;
  }

  const refreshCatalogs = () => {
    dispatch(fetchAllCatalogs());
  };

  const openUserModal = (record?: UserCatalogs) => {
    setEditingUser(record ?? null);
    userForm.setFieldsValue(
      record
        ? {
            ...record,
            schoolName: record.schoolName ?? '',
            schoolAccountNumber: record.schoolAccountNumber ?? '',
          }
        : { ...emptyUserForm },
    );
    setIsUserModalOpen(true);
  };

  const closeUserModal = () => {
    setIsUserModalOpen(false);
    setEditingUser(null);
    userForm.resetFields();
  };

  const saveUser = async (values: UserFormValues) => {
    setIsSavingUser(true);
    const payload = {
      ...values,
      schoolName: values.schoolName || null,
      schoolAccountNumber: values.schoolAccountNumber || null,
    };

    try {
      if (editingUser) {
        await usersApi.update(editingUser.id, payload);
      } else {
        await usersApi.create(payload);
      }

      closeUserModal();
      messageApi.success(editingUser ? 'User updated.' : 'User created.');
      refreshCatalogs();
    } catch (error) {
      messageApi.error(toErrorMessage(error, 'Could not save the user.'));
    } finally {
      setIsSavingUser(false);
    }
  };

  const deleteUser = async (id: number) => {
    setDeletingUserId(id);
    try {
      await usersApi.delete(id);
      messageApi.success('User deleted.');
      refreshCatalogs();
    } catch (error) {
      messageApi.error(toErrorMessage(error, 'Could not delete the user.'));
    } finally {
      setDeletingUserId(null);
    }
  };

  const openEquipmentModal = (record?: EquipmentCatalogs) => {
    setEditingEquipment(record ?? null);
    equipmentForm.setFieldsValue(
      record ? { ...record, itemImageUrl: record.itemImageUrl ?? '' } : { ...emptyEquipmentForm },
    );
    setIsEquipmentModalOpen(true);
  };

  const closeEquipmentModal = () => {
    setIsEquipmentModalOpen(false);
    setEditingEquipment(null);
    equipmentForm.resetFields();
  };

  const saveEquipment = async (values: EquipmentFormValues) => {
    setIsSavingEquipment(true);
    const payload = {
      ...values,
      itemImageUrl: values.itemImageUrl || null,
    };

    try {
      if (editingEquipment) {
        await equipmentsApi.update(editingEquipment.id, payload);
      } else {
        await equipmentsApi.create(payload);
      }

      closeEquipmentModal();
      messageApi.success(editingEquipment ? 'Equipment updated.' : 'Equipment created.');
      refreshCatalogs();
    } catch (error) {
      messageApi.error(toErrorMessage(error, 'Could not save the equipment.'));
    } finally {
      setIsSavingEquipment(false);
    }
  };

  const deleteEquipment = async (id: number) => {
    setDeletingEquipmentId(id);
    try {
      await equipmentsApi.delete(id);
      messageApi.success('Equipment deleted.');
      refreshCatalogs();
    } catch (error) {
      messageApi.error(toErrorMessage(error, 'Could not delete the equipment.'));
    } finally {
      setDeletingEquipmentId(null);
    }
  };

  return (
    <BasePageTemplate
      title="Profile"
      subtitle="Manage account settings, catalogs and permissions."
      error={catalogError}
    >
      {messageContextHolder}
      <Tabs
        className="profile-tabs"
        items={[
          {
            key: 'profile',
            label: 'Profile',
            icon: <UserRound size={16} />,
            children: (
              <Card title="Account Information">
                <Descriptions column={1} bordered>
                  <Descriptions.Item label="Name">{user.name}</Descriptions.Item>
                  <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
                  <Descriptions.Item label="Role">
                    <Tag color="gold">Super User</Tag>
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            ),
          },
          {
            key: 'schoolcatalogs',
            label: 'School Catalogs',
            icon: <Building2 size={16} />,
            children: (
              <Card title="Schools">
                <Table
                  columns={[
                    { title: 'Name', dataIndex: 'name', key: 'name' },
                    { title: 'City', dataIndex: 'city', key: 'city' },
                    { title: 'State', dataIndex: 'state', key: 'state' },
                    { title: 'Country', dataIndex: 'country', key: 'country' },
                  ]}
                  dataSource={schools}
                  loading={catalogStatus === 'loading'}
                  pagination={false}
                  rowKey="key"
                  scroll={{ x: 'max-content' }}
                />
              </Card>
            ),
          },
          {
            key: 'usersCatalogs',
            label: 'Users',
            icon: <Users size={16} />,
            children: (
              <Card
                title="Users"
                extra={
                  <Button
                    type="primary"
                    icon={<Plus size={16} />}
                    disabled={catalogStatus === 'loading' || isSavingUser || deletingUserId !== null}
                    onClick={() => openUserModal()}
                  >
                    Create user
                  </Button>
                }
              >
                <Table<UserCatalogs>
                  columns={[
                    { title: 'Name', dataIndex: 'name', key: 'name' },
                    { title: 'Email', dataIndex: 'email', key: 'email' },
                    {
                      title: 'Role',
                      key: 'role',
                      render: (_, record) => (
                        <Tag color={record.role === 'SUPER_USER' ? 'gold' : 'default'}>{record.role}</Tag>
                      ),
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (_, record) => (
                        <Space>
                          <Button
                            icon={<Pencil size={14} />}
                            disabled={catalogStatus === 'loading' || isSavingUser || deletingUserId !== null}
                            onClick={() => openUserModal(record)}
                          >
                            Edit
                          </Button>
                          <Popconfirm
                            title="Delete this user?"
                            description={`${record.firstName} ${record.lastName}`}
                            onConfirm={() => deleteUser(record.id)}
                            okText="Delete"
                            cancelText="Cancel"
                          >
                            <Button
                              danger
                              icon={<Trash2 size={14} />}
                              loading={deletingUserId === record.id}
                              disabled={catalogStatus === 'loading' || isSavingUser || deletingUserId !== null}
                            >
                              Delete
                            </Button>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                  dataSource={users}
                  loading={catalogStatus === 'loading'}
                  rowKey="id"
                  scroll={{ x: 'max-content' }}
                />
              </Card>
            ),
          },
          {
            key: 'equipmentCatalogs',
            label: 'Equipment Catalogs',
            icon: <Computer size={16} />,
            children: (
              <Card
                title="Equipment"
                extra={
                  <Button
                    type="primary"
                    icon={<Plus size={16} />}
                    disabled={catalogStatus === 'loading' || isSavingEquipment || deletingEquipmentId !== null}
                    onClick={() => openEquipmentModal()}
                  >
                    Create equipment
                  </Button>
                }
              >
                <Table<EquipmentCatalogs>
                  columns={[
                    { title: 'Name', dataIndex: 'name', key: 'name' },
                    { title: 'Quantity', dataIndex: 'max_quantity', key: 'max_quantity' },
                    { title: 'Status', dataIndex: 'status', key: 'status' },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (_, record) => (
                        <Space>
                          <Button
                            icon={<Pencil size={14} />}
                            disabled={catalogStatus === 'loading' || isSavingEquipment || deletingEquipmentId !== null}
                            onClick={() => openEquipmentModal(record)}
                          >
                            Edit
                          </Button>
                          <Popconfirm
                            title="Delete this equipment?"
                            description={record.name}
                            onConfirm={() => deleteEquipment(record.id)}
                            okText="Delete"
                            cancelText="Cancel"
                          >
                            <Button
                              danger
                              icon={<Trash2 size={14} />}
                              loading={deletingEquipmentId === record.id}
                              disabled={
                                catalogStatus === 'loading' || isSavingEquipment || deletingEquipmentId !== null
                              }
                            >
                              Delete
                            </Button>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                  dataSource={equipments}
                  loading={catalogStatus === 'loading'}
                  rowKey="id"
                  scroll={{ x: 'max-content' }}
                />
              </Card>
            ),
          },
          {
            key: 'permissions',
            label: 'Permissions',
            icon: <ShieldCheck size={16} />,
            children: (
              <Card title="Role permissions">
                <Table
                  columns={permissionColumns}
                  dataSource={permissionRows}
                  pagination={false}
                  rowKey="key"
                  scroll={{ x: 'max-content' }}
                />
              </Card>
            ),
          },
        ]}
      />
      <Modal
        title={editingUser ? 'Edit user' : 'Create user'}
        open={isUserModalOpen}
        onCancel={closeUserModal}
        onOk={() => userForm.submit()}
        confirmLoading={isSavingUser}
        okText={editingUser ? 'Save changes' : 'Create user'}
        cancelText="Cancel"
        destroyOnHidden
      >
        <Form form={userForm} layout="vertical" onFinish={saveUser}>
          <Form.Item name="firstName" label="First name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="lastName" label="Last name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true }, { type: 'email', message: 'Enter a valid email address.' }]}
          >
            <Input type="email" />
          </Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="schoolName" label="School">
            <Input />
          </Form.Item>
          <Form.Item name="schoolAccountNumber" label="School account number">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={editingEquipment ? 'Edit equipment' : 'Create equipment'}
        open={isEquipmentModalOpen}
        onCancel={closeEquipmentModal}
        onOk={() => equipmentForm.submit()}
        confirmLoading={isSavingEquipment}
        okText={editingEquipment ? 'Save changes' : 'Create equipment'}
        cancelText="Cancel"
        destroyOnHidden
      >
        <Form form={equipmentForm} layout="vertical" onFinish={saveEquipment}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="itemCategory" label="Category" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="itemDescription" label="Description" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="itemCode" label="Item code" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="itemPrice" label="Price" rules={[{ required: true }]}>
            <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="itemImageUrl" label="Image URL">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </BasePageTemplate>
  );
};
