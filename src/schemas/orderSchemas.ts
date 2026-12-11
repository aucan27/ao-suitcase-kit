import { z } from "zod";

// A quién se envía la orden; la dirección en sí va en streetAddress
// Valores EXACTOS del enum ShipToType del backend (ver /openapi/v1.json); EF los guarda tal cual
export const SHIP_TO_OPTIONS = ['Rep', 'School', 'Student'] as const;

export const generalInfoSchema = z.object({
    schoolName: z.string().min(2, 'School name is required'),
    repName: z.string().optional(),
    attn: z.string().min(5, 'Attn field is required.'),
    requestedDeliveryDate: z.string().min(1, 'Please select a delivery date'),
    distributionDate: z.string().min(1, 'Please select a distribution date'),
    graduationDate: z.string().min(1, 'Please select a graduation date'),
    shipTo: z.enum(SHIP_TO_OPTIONS, { message: 'Please select who the order ships to' }),
    // La dirección (street, ZIP, state, city) solo aplica cuando NO se envía al estudiante (ver superRefine)
    streetAddress: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    sendInvoiceTo: z.string().email('Please provide a valid email address for the invoice'),
    alphaPack: z.boolean().optional(),
    canShipEarly: z.boolean().optional(),
    orderPoNumber: z.string().optional(),
    customerAccount: z.string().optional(),
    comments: z.string().optional(),
}).superRefine((data, ctx) => {
    // Envío al estudiante: cada dirección viene en la lista de estudiantes, no en la orden
    if (data.shipTo === 'Student') return;

    if (!data.streetAddress || data.streetAddress.trim().length < 5) {
        ctx.addIssue({ code: 'custom', path: ['streetAddress'], message: 'Street address is required' });
    }
    if (!data.zipCode || data.zipCode.trim().length < 4) {
        ctx.addIssue({ code: 'custom', path: ['zipCode'], message: 'ZIP code is required' });
    }
    if (!data.state || data.state.trim().length < 2) {
        ctx.addIssue({ code: 'custom', path: ['state'], message: 'State is required' });
    }
    if (!data.city || data.city.trim().length < 2) {
        ctx.addIssue({ code: 'custom', path: ['city'], message: 'City is required' });
    }
});

export type GeneralInfoFormValues = z.infer<typeof generalInfoSchema>;

export const orderTypeSchema = z.object({
    orderType: z.enum(['STUDENT_LIST', 'FACULTY', 'BULK'] as const, {
        message: 'Please select an order type to continue.'
    }),
    orderKind: z.string().optional()
}).superRefine((data, ctx) => {
    if (data.orderType === 'BULK' && data.orderKind !== 'SOUVENIR') {
        ctx.addIssue({
            code: 'custom',
            path: ['orderKind'],
            message: 'Bulk orders must be marked as souvenir.'
        });
    }

    if (data.orderType === 'STUDENT_LIST' || data.orderType === 'FACULTY') {
        if (data.orderKind !== 'RENTAL' && data.orderKind !== 'SOUVENIR') {
            ctx.addIssue({
                code: 'custom',
                path: ['orderKind'],
                message: 'Please select Rental or Souvenir.'
            });
        }
    }
});

export type OrderTypeFormValues = z.infer<typeof orderTypeSchema>;