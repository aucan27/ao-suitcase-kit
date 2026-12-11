import { api, unwrapData } from './client'
import type { ApiResponse } from '../types/api'
import type { Catalogs } from '../types/catalogs'

// Un endpoint por catálogo; los de la raíz los comparten varios formularios
const CATALOG_ENDPOINTS: Record<keyof Catalogs, string> = {
  colors: '/catalogs/colors',
  fabricTypes: '/catalogs/fabric-types',
  schools: '/catalogs/schools',
  tasselStyles: '/catalogs/tassel-styles',
  itemCategories: '/catalogs/bulk-items/item-categories',
  honorCordTypes: '/catalogs/bulk-items/honor-cord-types',
  sizeRanges: '/catalogs/bulk-items/size-ranges',
  // El reporte de la API la documenta como tassel-bands, pero el backend la expone en singular
  tasselBands: '/catalogs/bulk-items/tassel-band',
  fabricColors: '/catalogs/gown-specs/fabric-colors',
  hardwareOptions: '/catalogs/gown-specs/hardware-options',
  tasselCharms: '/catalogs/gown-specs/tassel-charms',
  tasselTypes: '/catalogs/gown-specs/tassel-types',
  fieldsOfStudy: '/catalogs/faculty-members/fields-of-study',
}

const getCatalog = async <K extends keyof Catalogs>(name: K, signal?: AbortSignal): Promise<Catalogs[K]> => {
  const { data } = await api.get<ApiResponse<Catalogs[K]> | Catalogs[K]>(CATALOG_ENDPOINTS[name], { signal })
  return unwrapData(data)
}

export const catalogsApi = {
  getCatalog,

  // Todos en paralelo; si alguno falla se rechaza la carga completa
  getAll: async (signal?: AbortSignal): Promise<Catalogs> => {
    const names = Object.keys(CATALOG_ENDPOINTS) as (keyof Catalogs)[]
    const lists = await Promise.all(names.map(name => getCatalog(name, signal)))
    return Object.fromEntries(names.map((name, i) => [name, lists[i] ?? []])) as unknown as Catalogs
  },
}
