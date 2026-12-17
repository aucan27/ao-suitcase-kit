import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import catalogsReducer from './slices/catalogsSlice';
import dashboardReducer from './slices/dashboardSlice';
import orderSubmissionReducer from './slices/orderSubmissionSlice';
import orderMutationsReducer from './slices/orderMutationsSlice';
import ordersListReducer from './slices/ordersListSlice';
import orderDetailReducer from './slices/orderDetailSlice';
import { authorizationMiddleware } from './middleware/authorizationMiddleware';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    catalogs: catalogsReducer,
    dashboard: dashboardReducer,
    orderSubmission: orderSubmissionReducer,
    orderMutations: orderMutationsReducer,
    ordersList: ordersListReducer,
    orderDetail: orderDetailReducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(authorizationMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
