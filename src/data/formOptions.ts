import { US_STATES } from './usStates';

// Opciones compartidas por los formularios de la orden y por la importación de Excel

// Valores que guarda el formulario. "FEMENINE" se conserva tal cual porque ya hay datos guardados con ese valor.
export const GENDERS = { MASCULINE: 'MASCULINE', FEMENINE: 'FEMENINE' } as const;

export const GENDER_OPTIONS = [
    { value: GENDERS.MASCULINE, label: 'Masculine' },
    { value: GENDERS.FEMENINE, label: 'Feminine' },
] as const;

export const DEGREE_LEVELS = ['BACHELORS', 'MASTERS', 'DOCTORS'] as const;
export type DegreeLevel = typeof DEGREE_LEVELS[number];

// Ids del catálogo /catalogs/bulk-items/item-categories; cada categoría pide campos distintos
export const ITEM_CATEGORY = { GOWN: 1, TASSEL: 2, HONOR_CORDS: 3 } as const;

// value = abreviatura USPS (la que guarda el formulario); label con el nombre para buscar por cualquiera de los dos
export const STATE_OPTIONS = US_STATES.map(({ value, name }) => ({ value, label: `${value} - ${name}` }));
