import type { FieldOfStudyResponse, SchoolResponse } from './catalogs';
import type { OrderLinePatch } from './common';

//INTERFACES FOR ORDER FACULTY
export interface DegreeItem {
  id: number;
  orderKind: string;
  degreeLevel: string;
  itemNumber: string;
  fieldOfStudyCode: string;
  fieldStudyPosition: number;
  velvetColor: string;
  mask: string;
  typeFabric: string;
  description: string;
  specialRequest: boolean;
}

export interface CreateFacultyMember {
  firstName: string;
  lastName: string;
  schoolId: number | null;
  city?: string | null;
  state?: string | null;
  height?: number | null;
  weight?: number | null;
  gender?: string | null;
  degreeLevel: string | null;
  fieldOfStudyId: number | null;
}

// Línea de orderFacultyMembers en PATCH /orders/{id} (UpdateOrderFacultyMemberDto)
export type UpdateOrderFacultyMemberDto = OrderLinePatch & Partial<CreateFacultyMember>;

// Línea de orderFacultyMembers en GET /orders/{id} (OrderFacultyMembersDto): solo ids.
// La API no regresa degreeLevel: lo valida contra DegreeItems y guarda degreeItemId.
export interface OrderFacultyMemberDto extends Required<Omit<CreateFacultyMember, 'degreeLevel'>> {
  id: number;
  orderId: number;
  degreeItemId: number | null;
}

// GET /orders/{orderId}/faculty-members: los mismos campos más los objetos anidados
export interface OrderFacultyMemberResponse extends OrderFacultyMemberDto {
  degreeItem?: DegreeItem | null;
  fieldOfStudy?: FieldOfStudyResponse | null;
  school?: SchoolResponse | null;
}

// Opciones ya mapeadas para los selects con búsqueda (ver selectFacultyCatalog)
export interface FacultyMemberCatalog {
  fieldsOfStudy: OptionType[];
  schools: OptionType[];
}

export interface OptionType {
  value: number;
  label: string;
}
