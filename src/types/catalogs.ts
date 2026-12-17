// Contratos de /catalogs/... tal como los regresa el backend. Las líneas de una orden
// (gown specs, bulk items, faculty) reutilizan estos mismos tipos en sus objetos anidados.

// --- Compartidos (/catalogs/) ---
export interface SchoolResponse {
  id: number;
  name: string;
  formerNames: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  rentalColorCode: string | null;
  liningColor: string | null;
  chevronColor: string | null;
  foreColor: string | null;
}

// Todos los catálogos, uno por endpoint
export interface Catalogs {
  schools: SchoolResponse[];
  equipments: EquipmentCatalogs[];
  kits: KitCatalogs[];
  users: UserCatalogs[];
}

export interface SchoolCatalogs {
  name: string;
  accountNumber: string;
  city: string;
  state: string;
  country: string;
}

export interface EquipmentCatalogs {
  id: number;
  name: string;
  itemCategory: string;
  itemDescription: string;
  itemCode: string;
  itemPrice: number;
  itemImageUrl: string | null;
}

export interface KitCatalogs {
  name: string;
  kitType: string;
  kitPrice: number;
  kitImageUrl: string | null;
}

export interface UserCatalogs {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  schoolName: string | null;
  schoolAccountNumber: string | null;
}
