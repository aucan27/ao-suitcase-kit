import type { ReactNode } from 'react';
import { Breadcrumb } from 'antd';
import { Link } from 'react-router-dom';
import './PageHeader.scss';

export interface BreadcrumbEntry {
    label: string;
    to?: string;
}

interface PageHeaderProps {
    title: ReactNode;
    subtitle?: ReactNode;
    breadcrumbs?: BreadcrumbEntry[];
    actions?: ReactNode;
}

export const PageHeader = ({ title, subtitle, breadcrumbs, actions }: PageHeaderProps) => (
    <div className="page-header">
        {breadcrumbs && breadcrumbs.length > 0 && (
            <Breadcrumb
                className="page-header-breadcrumb"
                items={breadcrumbs.map(({ label, to }) => ({
                    title: to ? <Link to={to}>{label}</Link> : label,
                }))}
            />
        )}

        <div className="page-header-main">
            <div className="page-header-text">
                <h1>{title}</h1>
                {subtitle && <div className="page-header-subtitle">{subtitle}</div>}
            </div>

            {actions && <div className="page-header-actions">{actions}</div>}
        </div>
    </div>
);
