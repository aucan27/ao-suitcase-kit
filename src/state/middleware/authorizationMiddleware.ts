import { createAction, type Middleware, type UnknownAction } from '@reduxjs/toolkit'
import type { ThunkDispatch } from 'redux-thunk'
import type { UpdateOrderCommand } from '../../types/order'
import type { CreateOrderCommand } from '../../types/order'
import { canAccess } from '../../auth/authorization'
import { deleteOrder, updateOrder } from '../slices/orderMutationsSlice'
import { submitRequest } from '../slices/orderSubmissionSlice'

interface AuthorizationState {
  auth: {
    user: {
      id: number
      role: 'SUPER_USER' | 'ADMIN' | 'ACCOUNT_EXECUTIVE' | 'REGULAR_USER' | 'SALES_REP'
    } | null
  }
}

export interface AuthorizedMutationPayload {
  operation: 'create-order' | 'update-order' | 'delete-order'
  resourceOwnerId?: number
  payload: CreateOrderCommand | UpdateOrderCommand | number
}

export const authorizedMutationRequested = createAction<AuthorizedMutationPayload>(
  'authorization/mutationRequested',
)

export const authorizationDenied = createAction<string>('authorization/denied')

export const authorizationMiddleware: Middleware<
  object,
  AuthorizationState,
  ThunkDispatch<AuthorizationState, undefined, UnknownAction>
> =
  store => next => action => {
    if (!authorizedMutationRequested.match(action)) {
      return next(action)
    }

    const user = store.getState().auth.user
    const permission =
      action.payload.operation === 'create-order'
        ? 'create'
        : action.payload.operation === 'delete-order'
          ? 'delete'
          : 'update'

    if (!canAccess(user, {
      permission,
      resourceOwnerId: action.payload.resourceOwnerId,
    })) {
      return next(authorizationDenied('You do not have permission to perform this action.'))
    }

    if (action.payload.operation === 'delete-order') {
      return store.dispatch(deleteOrder(action.payload.payload as number))
    }

    if (action.payload.operation === 'create-order') {
      return store.dispatch(submitRequest(action.payload.payload as CreateOrderCommand))
    }

    return store.dispatch(updateOrder(action.payload.payload as UpdateOrderCommand))
  }
