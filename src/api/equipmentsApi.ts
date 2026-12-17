import { api } from './client';
import type { EquipmentCatalogs } from '../types/catalogs';

type EquipmentCatalogInput = Omit<EquipmentCatalogs, 'id'>;

const EQUIPMENTS_ROUTES = {
  create: '/equipments/create',
  byId: (id: number) => `/equipments/${id}`,
};

export const equipmentsApi = {
  create: async (equipment: EquipmentCatalogInput): Promise<void> => {
    await api.post(EQUIPMENTS_ROUTES.create, equipment);
  },

  update: async (id: number, equipment: EquipmentCatalogInput): Promise<void> => {
    await api.put(EQUIPMENTS_ROUTES.byId(id), equipment);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(EQUIPMENTS_ROUTES.byId(id));
  },
};
