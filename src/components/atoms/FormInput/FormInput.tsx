import './FormInput.scss';
import type { InputHTMLAttributes, ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FormFieldLabel } from "../FormFieldLabel/FormFieldLabel";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    // Texto de ayuda bajo el campo (se oculta si hay error)
    hint?: string;
    // register() de react-hook-form: trae name, onChange, onBlur y la ref del input
    registration: UseFormRegisterReturn;
    span?: 1 | 2;
    // Botón dentro del campo, a la derecha (p. ej. abrir una búsqueda)
    action?: ReactNode;
}

// Átomo: input de formulario conectado a react-hook-form, con etiqueta, error y ayuda
export const FormInput = ({ label, error, hint, registration, span, action, ...rest }: FormInputProps) => {
    const input = (
        <input
            {...registration}
            {...rest}
            className={error ? 'error-input' : ''}
        />
    );

    return (
        <div className={`input-group ${span ? `span-${span}` : ''}`}>
            {label && <label><FormFieldLabel>{label}</FormFieldLabel></label>}
            {action ? <div className="input-with-action">{input}{action}</div> : input}
            {error && <span className="error-message">{error}</span>}
            {!error && hint && <span className="input-hint">{hint}</span>}
        </div>
    );
};
