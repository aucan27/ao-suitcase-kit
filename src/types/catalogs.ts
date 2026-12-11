// Contratos de /catalogs/... tal como los regresa el backend. Las líneas de una orden
// (gown specs, bulk items, faculty) reutilizan estos mismos tipos en sus objetos anidados.

// --- Compartidos (/catalogs/) ---
export interface ColorResponse {
  id: number;
  colorName: string;
  colorCode: string | null;
}

export interface FabricTypeResponse {
  id: number;
  type: string;
}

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

export interface TasselStyleResponse {
  id: number;
  stylesOption: string;
}

// --- Bulk items (/catalogs/bulk-items/) ---
export interface ItemCategoryResponse {
  id: number;
  name: string;
}

export interface HonorCordTypeResponse {
  id: number;
  type: string;
}

export interface SizeRangeResponse {
  id: number;
  sizesRange: string;
  sizesCode: string;
  fit: string;
  sortOrder: number;
}

export interface TasselBandResponse {
  id: number;
  bandType: string;
}

// --- Gown specs (/catalogs/gown-specs/) ---
export interface FabricColorResponse {
  id: number;
  color: string;
}

export interface HardwareOptionResponse {
  id: number;
  hardwareItem: string;
}

export interface TasselCharmResponse {
  id: number;
  typeCharm: string;
}

export interface TasselTypeResponse {
  id: number;
  typeOptions: string;
}

// --- Faculty members (/catalogs/faculty-members/) ---
export interface FieldOfStudyResponse {
  id: number;
  name: string;
  hoodPositionCode: string;
  velvetColor: string;
  velvetColorCode: string;
  fieldOfStudyCode: string;
}

// Todos los catálogos, uno por endpoint
export interface Catalogs {
  colors: ColorResponse[];
  fabricTypes: FabricTypeResponse[];
  schools: SchoolResponse[];
  tasselStyles: TasselStyleResponse[];
  itemCategories: ItemCategoryResponse[];
  honorCordTypes: HonorCordTypeResponse[];
  sizeRanges: SizeRangeResponse[];
  tasselBands: TasselBandResponse[];
  fabricColors: FabricColorResponse[];
  hardwareOptions: HardwareOptionResponse[];
  tasselCharms: TasselCharmResponse[];
  tasselTypes: TasselTypeResponse[];
  fieldsOfStudy: FieldOfStudyResponse[];
}
