import { api, unwrapData } from './client';
import type { ApiResponse } from '../types/api';
import type { Catalogs } from '../types/catalogs';

// Un endpoint por catálogo; los de la raíz los comparten varios formularios
const CATALOG_ENDPOINTS: Record<keyof Catalogs, string> = {
  schools: '/catalogs/schools',
  equipments: '/catalogs/equipments',
  kits: '/catalogs/kits',
  users: '/catalogs/users',
};

const getCatalog = async <K extends keyof Catalogs>(name: K, signal?: AbortSignal): Promise<Catalogs[K]> => {
  const { data } = await api.get<ApiResponse<Catalogs[K]> | Catalogs[K]>(CATALOG_ENDPOINTS[name], { signal });
  return unwrapData(data);
};

export const catalogsApi = {
  getCatalog,

  // Todos en paralelo; si alguno falla se rechaza la carga completa
  getAll: async (signal?: AbortSignal): Promise<Catalogs> => {
    const names = Object.keys(CATALOG_ENDPOINTS) as (keyof Catalogs)[];
    const lists = await Promise.all(names.map(name => getCatalog(name, signal)));
    return Object.fromEntries(names.map((name, i) => [name, lists[i] ?? []])) as unknown as Catalogs;
  },
};
