import type { CreateOrderCommand, OrderDetails, UpdateOrderCommand } from "../types/order";
import type { OrderStudentDto, StudentLineFields, UpdateOrderStudentDto } from "../types/orderStudentList";
import type { CreateGownSpecs } from "../types/orderGownSpec";
import type { OrderWizardDraft, OrderWizardSubmission } from "../types/orderWizard";
import { SHIP_TO_OPTIONS, type GeneralInfoFormValues } from "../schemas/orderSchemas";
import type { StudentFormValue } from "../schemas/studentListSchema";
import type { GownSpecsFormValues } from "../schemas/gownSpecsSchema";
import { GENDERS } from "../data/formOptions";

// Las fechas llegan como "2026-12-10T00:00:00"; el input type="date" espera "2026-12-10"
const toDateInput = (value: string | null) => (value ? value.slice(0, 10) : '');

// Órdenes viejas guardaban la dirección libre en shipTo; si no es REP/SCHOOL/STUDENT se deja sin elegir
// Sin distinguir mayúsculas: cubre registros viejos guardados como "REP"/"STUDENT"; texto libre legado queda sin seleccionar
const toShipTo = (value: string | null) => SHIP_TO_OPTIONS.find((option) => option.toLowerCase() === value?.toLowerCase());

// Orden de la API -> valores del formulario de General Information (Step 1)
export const mapOrderToGeneralInfo = (order: OrderDetails): Partial<GeneralInfoFormValues> => ({
    schoolName: order.schoolName ?? '',
    repName: order.repName ?? '',
    attn: order.attn ?? '',
    requestedDeliveryDate: toDateInput(order.requestedDeliveryDate),
    distributionDate: toDateInput(order.distributionDate),
    graduationDate: toDateInput(order.graduationDate),
    canShipEarly: order.canShipEarly,
    shipTo: toShipTo(order.shipTo),
    streetAddress: order.streetAddress ?? '',
    zipCode: order.zipCode ?? '',
    state: order.state ?? '',
    city: order.city ?? '',
    sendInvoiceTo: order.sendInvoiceTo ?? '',
    customerAccount: order.customerAccount ?? '',
    alphaPack: order.alphaPack,
    comments: order.comments ?? '',
});

// El input type="date" da "2026-12-10" y la API espera date-time: se manda "2026-12-10T00:00:00",
// el mismo formato que regresa el GET (sin "Z", para que no se interprete como UTC)
const toApiDateTime = (value: string) => (value ? `${value.slice(0, 10)}T00:00:00` : null);

// Body de PATCH /orders/{id} desde el formulario de General Information. Se reenvían los campos que el
// formulario no edita (agentes, orderType, orderKind, PO) con su valor actual por si el backend toma un null
// como "borrar". Las líneas no se editan aquí, así que no se mandan sus arreglos.
export const mapToUpdateOrderCommand = (order: OrderDetails, values: GeneralInfoFormValues): UpdateOrderCommand => ({
    id: order.id,
    processingAgentId: order.processingAgentId,
    entryAgentId: order.entryAgentId,
    repSalesId: order.repSalesId,
    orderType: order.orderType,
    orderKind: order.orderKind,
    orderPoNumber: order.orderPoNumber,
    schoolName: values.schoolName,
    customerAccount: values.customerAccount || null,
    repName: values.repName || null,
    attn: values.attn,
    requestedDeliveryDate: toApiDateTime(values.requestedDeliveryDate),
    distributionDate: toApiDateTime(values.distributionDate),
    graduationDate: toApiDateTime(values.graduationDate),
    canShipEarly: values.canShipEarly ?? order.canShipEarly,
    shipTo: values.shipTo,
    // Con envío al estudiante la dirección queda vacía y se manda como null
    streetAddress: values.streetAddress || null,
    zipCode: values.zipCode || null,
    state: values.state || null,
    city: values.city || null,
    sendInvoiceTo: values.sendInvoiceTo,
    alphaPack: values.alphaPack ?? order.alphaPack,
    comments: values.comments || null,
});

// --- Estudiantes (crear y editar una orden) ---

// La API trae "Masculine", "MASCULINE", "Feminine"...; el select del formulario usa MASCULINE / FEMENINE
const toGenderOption = (value: string | null) => {
    const normalized = value?.trim().toUpperCase() ?? '';
    if (normalized.startsWith('M')) return GENDERS.MASCULINE;
    if (normalized.startsWith('F')) return GENDERS.FEMENINE;
    return '';
};

// Línea guardada (GET /orders/{id}) -> fila de la tabla de estudiantes
export const mapStudentToFormValue = (student: OrderStudentDto): StudentFormValue => ({
    studentId: student.id,
    firstName: student.firstName ?? '',
    lastName: student.lastName ?? '',
    height: student.height,
    weight: student.weight,
    gender: toGenderOption(student.gender),
    cap: student.cap ?? 'OSFA',
    size: student.size != null ? String(student.size) : '',
    fullFit: student.fullfit ?? '',
    degree: student.degree ?? '',
    shippingAddress1: student.shippingAddress1 ?? '',
    shippingAddress2: student.shippingAddress2 ?? '',
    zip: student.zip ?? '',
    state: student.state ?? '',
    city: student.city ?? '',
});

// Texto opcional del formulario -> valor de la API: vacío viaja como null
const optionalText = (value?: string) => value?.trim() || null;

// La dirección del estudiante solo aplica con envío al estudiante (Shipping To = Student). Con otro destino
// no se muestra en la tabla y viaja en null aunque la fila la traiga (del Excel o ya guardada), igual que la
// dirección de la orden cuando se envía al estudiante
export const shipsToStudent = (shipTo?: string | null) => shipTo === 'Student';

const WITHOUT_SHIPPING_ADDRESS = { shippingAddress1: null, shippingAddress2: null, state: null, city: null, zip: null } as const;

// Fila de la tabla -> línea de la API, igual al crear (POST) que al editar (PATCH):
// "fullfit" en minúsculas, size entero y, si se envía al estudiante, su dirección de envío
const toStudentLine = (student: StudentFormValue, withShippingAddress: boolean): StudentLineFields => ({
    firstName: student.firstName,
    lastName: student.lastName,
    height: student.height,
    weight: student.weight,
    gender: student.gender,
    cap: student.cap?.trim() || 'OSFA',
    size: student.size?.trim() ? Number(student.size) : null,
    fullfit: optionalText(student.fullFit),
    degree: optionalText(student.degree),
    ...(withShippingAddress ? {
        shippingAddress1: optionalText(student.shippingAddress1),
        shippingAddress2: optionalText(student.shippingAddress2),
        state: optionalText(student.state),
        city: optionalText(student.city),
        zip: optionalText(student.zip),
    } : WITHOUT_SHIPPING_ADDRESS),
});

const isSameLine = (a: StudentLineFields, b: StudentLineFields) =>
    (Object.keys(a) as (keyof StudentLineFields)[]).every((key) => a[key] === b[key]);

// Compara la tabla editada con lo guardado y arma orderStudents del PATCH: filas nuevas -> Create,
// filas guardadas con cambios -> Update, filas quitadas -> Delete; las que no cambiaron no se mandan.
// Se compara lo que se enviaría contra lo guardado: sin envío al estudiante, una dirección guardada
// cuenta como cambio y se manda en null.
export const buildStudentPatches = (saved: OrderStudentDto[], edited: StudentFormValue[], withShippingAddress: boolean): UpdateOrderStudentDto[] => {
    const savedById = new Map(saved.map((student) => [student.id, student]));
    const keptIds = new Set(edited.map((student) => student.studentId));

    const upserts = edited.flatMap((student): UpdateOrderStudentDto[] => {
        const line = toStudentLine(student, withShippingAddress);
        const original = student.studentId !== undefined ? savedById.get(student.studentId) : undefined;
        if (!original) return [{ action: 'Create', ...line }];
        if (isSameLine(toStudentLine(mapStudentToFormValue(original), true), line)) return [];
        return [{ id: original.id, action: 'Update', ...line }];
    });

    const deletes = saved
        .filter((student) => !keptIds.has(student.id))
        .map((student): UpdateOrderStudentDto => ({ id: student.id, action: 'Delete' }));

    return [...upserts, ...deletes];
};

// --- Envío del wizard de nueva orden ---

// Gown specs del formulario -> línea de la API (los selects sin elegir viajan como null)
const toCreateGownSpecs = (specs: GownSpecsFormValues): CreateGownSpecs => ({
    fabricTypeId: specs.fabricTypeId ?? null,
    fabricColorId: specs.fabricColorId ?? null,
    isCustom: specs.isCustom ?? false,
    collar: specs.collar ?? false,
    tasselColor1Id: specs.tasselColor1Id ?? null,
    tasselColor2Id: specs.tasselColor2Id ?? null,
    tasselColor3Id: specs.tasselColor3Id ?? null,
    hardwareOptionId: specs.hardwareOptionId ?? null,
    tasselStyleId: specs.tasselStyleId ?? null,
    tasselTypeId: specs.tasselTypeId ?? null,
    tasselCharmId: specs.tasselCharmId ?? null,
    customSpecification: specs.customSpecification ?? null,
});

// Borrador del wizard -> orden general separada de sus líneas, como la envía submitOrderWizard
export const mapToOrderWizardSubmission = ({ specs, orderStudents, bulkItems, facultyMembers, ...generalOrder }: OrderWizardDraft): OrderWizardSubmission => ({
    generalOrder,
    // Faculty sin toga trae specs vacías ({}): no se crea la línea de gown specs
    specs: specs && Object.keys(specs).length > 0 ? toCreateGownSpecs(specs) : undefined,
    students: orderStudents?.map((student) => toStudentLine(student, shipsToStudent(generalOrder.shipTo))),
    bulkItems: bulkItems?.map((item) => ({ ...item, itemCategoryId: item.itemCategoryId ?? null })),
    facultyMembers: facultyMembers?.map((member) => ({ ...member, degreeLevel: member.degreeLevel ?? null })),
});

// Un arreglo de líneas vacío se omite: el backend lo toma como "sin líneas de ese tipo"
const nonEmpty = <T,>(lines?: T[]) => (lines && lines.length > 0 ? lines : undefined);

// Envío del wizard -> body de POST /orders: los campos generales y todas las líneas en una sola petición.
// El wizard aún no captura submittedByUserId ni los agentes, así que van en null.
export const mapToCreateOrderCommand = ({ generalOrder, specs, students, bulkItems, facultyMembers }: OrderWizardSubmission): CreateOrderCommand => {
    const {
        orderType = '', orderKind = '', schoolName = '',
        customerAccount = null, repName = null, shipTo = null, attn = null,
        streetAddress = null, state = null, city = null, zipCode = null,
        sendInvoiceTo = null, alphaPack = true, orderPoNumber = null,
        requestedDeliveryDate = null, distributionDate = null,
        graduationDate = null, canShipEarly = true, comments = null,
    } = generalOrder;

    return {
        submittedByUserId: null, processingAgentId: null, entryAgentId: null, repSalesId: null,
        orderType, orderKind, schoolName, customerAccount,
        repName, shipTo, attn, streetAddress,
        state, city, zipCode, sendInvoiceTo,
        alphaPack, orderPoNumber, requestedDeliveryDate,
        distributionDate, graduationDate, canShipEarly, comments,
        bulkItems: nonEmpty(bulkItems),
        // El formulario captura una sola especificación de toga; el contrato recibe un arreglo
        orderGownSpecs: specs ? [specs] : undefined,
        orderStudents: nonEmpty(students),
        orderFacultyMembers: nonEmpty(facultyMembers),
    };
};
