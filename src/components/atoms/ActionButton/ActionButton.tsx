import { Button } from 'antd';
import type { ButtonProps } from 'antd';

interface ActionButtonProps extends Omit<ButtonProps, 'type' | 'variant'> {
    variant?: 'primary' | 'ghost';
}

// Átomo: botón de acción sobre el Button de antd, igual que en el resto de apps de Balfour.
export const ActionButton = ({ variant = 'primary', ...rest }: ActionButtonProps) => (
    <Button
        type={variant === 'primary' ? 'primary' : 'default'}
        shape="round"
        {...rest}
    />
);
