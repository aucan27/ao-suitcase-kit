import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';
import {
  fetchOrdersList,
  ordersFiltersChanged,
  ordersPageChanged,
  selectOrdersList,
  type OrdersListKey,
} from './slices/ordersListSlice';
import type { OrderFilters } from '../types/order';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

// Conecta un listado de órdenes con la UI: consulta cuando cambian los
// parámetros (cancelando la petición anterior) y expone los handlers.
export const useOrdersList = (listKey: OrdersListKey) => {
  const dispatch = useAppDispatch();
  const { data, status, error, queryParams } = useAppSelector(s => selectOrdersList(s, listKey));

  useEffect(() => {
    const request = dispatch(fetchOrdersList(listKey));
    return () => request.abort();
  }, [dispatch, listKey, queryParams]);

  const { pageNumber, pageSize, ...filters } = queryParams;

  return {
    data,
    loading: status === 'loading',
    error,
    pageNumber,
    pageSize,
    filters,
    changePage: (page: number, size: number) =>
      dispatch(ordersPageChanged({ listKey, pageNumber: page, pageSize: size })),
    changeFilters: (nextFilters: OrderFilters) => dispatch(ordersFiltersChanged({ listKey, filters: nextFilters })),
    refetch: () => dispatch(fetchOrdersList(listKey)),
  };
};
