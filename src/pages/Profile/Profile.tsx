import { useEffect, useMemo } from 'react'
import { Card, Checkbox, Descriptions, Table, Tabs, Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import { Building2, ShieldCheck, UserRound } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../state/hooks'
import { selectAuthUser } from '../../state/slices/authSlice'
import {
  fetchAllCatalogs,
  selectCatalogsLoadStatus,
  selectCatalogsError,
} from '../../state/slices/catalogsSlice'
import { BasePageTemplate } from '../../templates/BasePageTemplate'
import { paths } from '../../routes/paths'
import type { Catalogs } from '../../types/catalogs'
import './Profile.scss'

type CatalogName = keyof Catalogs

const catalogLabels: Record<CatalogName, string> = {
  colors: 'Colors',
  fabricTypes: 'Fabric types',
  schools: 'Schools',
  tasselStyles: 'Tassel styles',
  itemCategories: 'Item categories',
  honorCordTypes: 'Honor cord types',
  sizeRanges: 'Size ranges',
  tasselBands: 'Tassel bands',
  fabricColors: 'Fabric colors',
  hardwareOptions: 'Hardware options',
  tasselCharms: 'Tassel charms',
  tasselTypes: 'Tassel types',
  fieldsOfStudy: 'Fields of study',
}

const permissionRows = [
  { key: 'SUPER_USER', role: 'Super User', create: true, read: true, update: true, delete: true },
  { key: 'ADMIN', role: 'Admin', create: true, read: true, update: true, delete: false },
  { key: 'ACCOUNT_EXECUTIVE', role: 'Account Executive', create: true, read: true, update: true, delete: false },
  { key: 'REGULAR_USER', role: 'Regular User', create: true, read: true, update: false, delete: false },
  { key: 'SALES_REP', role: 'Sales Rep', create: true, read: true, update: false, delete: false },
]

const permissionColumns: TableColumnsType<(typeof permissionRows)[number]> = [
  { title: 'Role', dataIndex: 'role', key: 'role' },
  { title: 'Create', dataIndex: 'create', key: 'create', render: value => <Checkbox checked={value} disabled /> },
  { title: 'Read', dataIndex: 'read', key: 'read', render: value => <Checkbox checked={value} disabled /> },
  { title: 'Update', dataIndex: 'update', key: 'update', render: value => <Checkbox checked={value} disabled /> },
  { title: 'Delete', dataIndex: 'delete', key: 'delete', render: value => <Checkbox checked={value} disabled /> },
]

export const Profile = () => {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectAuthUser)
  const catalogs = useAppSelector(state => state.catalogs.data)
  const catalogStatus = useAppSelector(selectCatalogsLoadStatus)
  const catalogError = useAppSelector(selectCatalogsError)

  useEffect(() => {
    if (user?.role === 'SUPER_USER' && catalogStatus === 'idle') {
      dispatch(fetchAllCatalogs())
    }
  }, [catalogStatus, dispatch, user?.role])

  const catalogRows = useMemo(
    () => (Object.keys(catalogLabels) as CatalogName[]).map(name => ({
      key: name,
      name: catalogLabels[name],
      records: catalogs[name].length,
    })),
    [catalogs],
  )

  if (user?.role !== 'SUPER_USER') {
    return <Navigate to={paths.home} replace />
  }

  return (
    <BasePageTemplate
      title="Profile"
      subtitle="Manage account settings, catalogs and permissions."
      error={catalogError}
    >
      <Tabs
        className="profile-tabs"
        items={[
          {
            key: 'profile',
            label: 'Profile',
            icon: <UserRound size={16} />,
            children: (
              <Card title="Super User account">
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
            key: 'catalogs',
            label: 'Catalogs',
            icon: <Building2 size={16} />,
            children: (
              <Card title="System catalogs">
                <Table
                  columns={[
                    { title: 'Catalog', dataIndex: 'name', key: 'name' },
                    { title: 'Records', dataIndex: 'records', key: 'records' },
                    {
                      title: 'Status',
                      key: 'status',
                      render: (_, row) => (
                        <Tag color={row.records > 0 ? 'green' : 'default'}>
                          {row.records > 0 ? 'Available' : 'Empty'}
                        </Tag>
                      ),
                    },
                  ]}
                  dataSource={catalogRows}
                  loading={catalogStatus === 'loading'}
                  pagination={false}
                  rowKey="key"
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
    </BasePageTemplate>
  )
}
