import type { ApiResponse, PagedResponse } from "./api";
//import type { CreateBulkItems, OrderBulkItemDto, UpdateOrderBulkItemDto } from "./orderBulk";
//import type { CreateFacultyMember, OrderFacultyMemberDto, UpdateOrderFacultyMemberDto } from "./orderFaculty";
//import type { CreateGownSpecs, OrderGownSpecDto, UpdateOrderGownSpecDto } from "./orderGownSpec";
//import type { CreateOrderStudent, OrderStudentDto, UpdateOrderStudentDto } from "./orderStudentList";

export interface OrderItem {
  id: number;
  createdByUserId?: number | null;
  submittedByUserId?: number | null;
  orderPoNumber: string;
  schoolName: string;
  customerAccount?: string | null;
  billingAccountNo?: string | null;
  bag?: string | null;
  remoteId?: string | null;
  laptopNo?: string | null;
  suitcaseNo?: string | null;
  posNo?: string | null;
  scannerNo?: string | null;
  requestedDeliveryDate?: string | null;
  requiredByDate?: string | null;
  graduationDate?: string | null;
  ceremonyDate?: string | null;
  distributionDate?: string | null;
  shippingDate?: string | null;
  expectedSuitcaseReturnDate?: string | null;
  repName?: string | null;
  salesRep?: string | null;
  orderType: string;
  orderKind: string;
  status: string;
  createdAt: string;
}

// OrderDto de GET /orders/{id} (llega dentro de { succeeded, message, data })
export interface OrderDetails {
  id: number;
  submittedByUserId: number | null;
  processingAgentId: number | null;
  entryAgentId: number | null;
  repSalesId: number | null;
  orderType: string;
  orderKind: string;
  schoolName: string;
  customerAccount: string | null;
  repName: string | null;
  shipTo: string | null;
  attn: string | null;
  streetAddress: string | null;
  state: string | null;
  city: string | null;
  zipCode: string | null;
  sendInvoiceTo: string | null;
  alphaPack: boolean;
  orderPoNumber: string | null;
  requestedDeliveryDate: string | null;
  distributionDate: string | null;
  graduationDate: string | null;
  canShipEarly: boolean;
  status: string;
  comments: string | null;
  createdAt: string;
  updatedAt: string | null;
  // Solo ids: los objetos anidados vienen en los GET de cada línea (/orders/{id}/gown-specs, ...)
  //bulkItems: OrderBulkItemDto[];
  //orderGownSpecs: OrderGownSpecDto[];
  //orderStudents: OrderStudentDto[];
  //orderFacultyMembers: OrderFacultyMemberDto[];
}

export type OrderDetailsResponse = ApiResponse<OrderDetails>;

export interface OrderQueryParameters {
  search?: string;
  orderType?: string;
  orderKind?: string;
  status?: string;
  pageNumber: number;
  pageSize: number;
}

export type OrderFilters = Omit<OrderQueryParameters, 'pageNumber' | 'pageSize'>;

export type PaginatedOrderResponse = PagedResponse<OrderItem[]>;

// Body de POST /orders (CreateOrderCommand): la orden y sus líneas en una sola petición.
// status (PENDING_PROCESS) e isDeleted los asigna el backend al crear
export interface CreateOrderCommand {
  submittedByUserId?: number | string | null;
  processingAgentId?: number | string | null;
  entryAgentId?: number | string | null;
  repSalesId?: number | string | null;
  orderType: string;
  orderKind: string;
  schoolName: string;
  customerAccount?: string | null;
  repName?: string | null;
  shipTo?: string | null;
  attn?: string | null;
  streetAddress?: string | null;
  state?: string | null;
  city?: string | null;
  zipCode?: string | null;
  sendInvoiceTo?: string | null;
  alphaPack: boolean;
  orderPoNumber?: string | null;
  billingAccountNo?: string | null;
  bag?: string | null;
  onsiteLeadName?: string | null;
  onsiteLeadEmail?: string | null;
  onsiteLeadPhone?: string | null;
  salesRepName?: string | null;
  scannerNeeded?: number | null;
  posNeeded?: number | null;
  rollsNeeded?: number | null;
  onsiteLabelsNeeded?: number | null;
  remoteId?: string | null;
  laptopNo?: string | null;
  suitcaseNo?: string | null;
  posNo?: string | null;
  scannerNo?: string | null;
  requestedDeliveryDate?: string | null; 
  requiredByDate?: string | null;
  distributionDate?: string | null;
  shippingDate?: string | null;
  graduationDate?: string | null;
  ceremonyDate?: string | null;
  expectedSuitcaseReturnDate?: string | null;
  canShipEarly: boolean;
  comments?: string | null;
  // Líneas opcionales; un arreglo omitido o null no crea líneas de ese tipo
  //bulkItems?: CreateBulkItems[] | null;
  //orderGownSpecs?: CreateGownSpecs[] | null;
  //orderStudents?: CreateOrderStudent[] | null;
  //orderFacultyMembers?: CreateFacultyMember[] | null;
}

// UpdateOrderCommand de PATCH /orders/{id} (responde 204 sin body; el backend ya no expone PUT).
// Actualización parcial: las líneas van en su arreglo y cada una indica su action (Create/Update/Delete)
export interface UpdateOrderCommand {
  id: number;
  processingAgentId?: number | null;
  entryAgentId?: number | null;
  repSalesId?: number | null;
  orderType?: string | null;
  orderKind?: string | null;
  schoolName?: string | null;
  customerAccount?: string | null;
  repName?: string | null;
  shipTo?: string | null;
  attn?: string | null;
  streetAddress?: string | null;
  state?: string | null;
  city?: string | null;
  zipCode?: string | null;
  sendInvoiceTo?: string | null;
  alphaPack?: boolean | null;
  orderPoNumber?: string | null;
  requestedDeliveryDate?: string | null;
  distributionDate?: string | null;    
  graduationDate?: string | null;       
  canShipEarly?: boolean | null;
  comments?: string | null;
  //bulkItems?: UpdateOrderBulkItemDto[] | null;
  //orderGownSpecs?: UpdateOrderGownSpecDto[] | null;
  //orderStudents?: UpdateOrderStudentDto[] | null;
  //orderFacultyMembers?: UpdateOrderFacultyMemberDto[] | null;
}

// ChangeOrderStatusCommand de PATCH /orders/{id}/status
export interface ChangeOrderStatusCommand {
  id: number;
  status: string;
}