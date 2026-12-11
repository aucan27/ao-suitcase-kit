import { Plus } from 'lucide-react';
import { BasePageTemplate } from '../../templates/BasePageTemplate';
import { ActionButton } from '../../components/atoms/ActionButton/ActionButton';
//import { OrdersFilterBar } from '../../components/molecules/OrdersFilterBar/OrdersFilterBar';
//import { OrdersTable } from '../../components/organisms/OrdersTable/OrdersTable';
//import { NewOrderModal } from '../../components/organisms/NewOrderModal/NewOrderModal';
//import { EditOrderModal } from '../../components/organisms/EditOrderModal/EditOrderModal';
import { useAppSelector } from '../../state/hooks';
import { paths } from '../../routes/paths';
import { AuthorizationGuard } from '../../auth/AuthorizationGuard';
import { selectAuthUser } from '../../state/slices/authSlice';

// Page del módulo de órdenes: conecta el estado del listado con el template base.
export const Orders = () => {
    const user = useAppSelector(selectAuthUser);

    return (
        <BasePageTemplate
            title="Orders"
            subtitle="Search, filter and review all cap & gown orders."
            breadcrumbs={[{ label: 'Dashboard', to: paths.home }, { label: 'Orders' }]}
            actions={
                <AuthorizationGuard user={user} permission="create">
                    <ActionButton icon={<Plus size={14} />}>
                        New Order
                    </ActionButton>
                </AuthorizationGuard>
            }
            
        >
            {null}
            {/*<OrdersTable
                data={data}
                loading={loading}
                error={error}
                pageNumber={pageNumber}
                pageSize={pageSize}
                onPageChange={changePage}
                orderHref={paths.orderDetail}
                onEdit={(order) => setEditingOrderId(order.id)}
                onDelete={handleDeleteOrder}
            />
            */}

            {/*<NewOrderModal isOpen={isOrderModalOpen} onClose={handleCloseOrderModal} />
            <EditOrderModal
                orderId={editingOrderId}
                onClose={() => setEditingOrderId(null)}
                onSaved={handleOrderSaved}
            />

            */ }
        </BasePageTemplate>
    );
};
