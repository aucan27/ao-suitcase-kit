import type { GeneralInfoFormValues, OrderTypeFormValues } from '../schemas/orderSchemas';
import type { GownSpecsFormValues } from '../schemas/gownSpecsSchema';
import type { StudentFormValue } from '../schemas/studentListSchema';
import type { BulkItemFormValues } from '../schemas/bulkItemsSchema';
import type { FacultyMemberFormValue } from '../schemas/facultyMemberSchema';
import type { CreateGownSpecs } from './orderGownSpec';
import type { CreateOrderStudent } from './orderStudentList';
import type { CreateBulkItems } from './orderBulk';
import type { CreateFacultyMember } from './orderFaculty';

// Borrador acumulado del wizard de nueva orden, plano: Step 1 aporta los campos generales, Step 2 orderType/orderKind
// (orderType es el string, no el objeto del formulario) y Step 3 las líneas con el nombre que usa cada formulario.
// specs es null cuando se quitaron las especificaciones y {} en Faculty sin toga.
export type OrderWizardDraft = Partial<GeneralInfoFormValues> & Partial<OrderTypeFormValues> & {
    specs?: GownSpecsFormValues | null;
    orderStudents?: StudentFormValue[];
    bulkItems?: BulkItemFormValues[];
    facultyMembers?: FacultyMemberFormValue[];
};

// Campos generales del borrador (todo menos las líneas)
export type OrderWizardGeneral = Omit<OrderWizardDraft, 'specs' | 'orderStudents' | 'bulkItems' | 'facultyMembers'>;

// Lo que se envía al confirmar en Step 4: la orden base y sus líneas, ya con los tipos de la API
export interface OrderWizardSubmission {
    generalOrder: OrderWizardGeneral;
    specs?: CreateGownSpecs;
    students?: CreateOrderStudent[];
    bulkItems?: CreateBulkItems[];
    facultyMembers?: CreateFacultyMember[];
}

// Contrato de un formulario de paso: arranca con lo capturado, avanza con los datos validados
// y al volver entrega lo que lleve (sin validar) para no perderlo
export interface StepFormProps<T> {
    initialData?: Partial<T>;
    onNext: (data: T) => void;
    onBack: (draft: T) => void;
}
