import { api } from './client';
import type { UserCatalogs } from '../types/catalogs';

type UserCatalogInput = Omit<UserCatalogs, 'id'>;

const USERS_ROUTES = {
  create: '/users/create',
  byId: (id: number) => `/users/${id}`,
};

export const usersApi = {
  create: async (user: UserCatalogInput): Promise<void> => {
    await api.post(USERS_ROUTES.create, user);
  },

  update: async (id: number, user: UserCatalogInput): Promise<void> => {
    await api.put(USERS_ROUTES.byId(id), user);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(USERS_ROUTES.byId(id));
  },
};
