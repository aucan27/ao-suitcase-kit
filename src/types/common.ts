export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

// Acción de cada línea en PATCH /orders/{id} (enum ItemAction del backend: Create = 1, Update = 2, Delete = 3)
export type ItemAction = 'Create' | 'Update' | 'Delete';

// Base de las líneas del PATCH: id de la línea existente (vacío al crear) y la acción a aplicar
export interface OrderLinePatch {
  id?: number | null;
  action: ItemAction;
}
