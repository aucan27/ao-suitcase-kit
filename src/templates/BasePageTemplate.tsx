import type { ReactNode } from 'react';
import { PageHeader } from '../components/molecules/PageHeader/PageHeader';
import type { BreadcrumbEntry } from '../components/molecules/PageHeader/PageHeader';
import { ErrorAlert } from '../components/molecules/ErrorAlert/ErrorAlert';
import './BasePageTemplate.scss';

interface BasePageTemplateProps {
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumbs?: BreadcrumbEntry[];
  actions?: ReactNode;
  toolbar?: ReactNode;
  error?: string | null;
  className?: string;
  children: ReactNode;
}

// Template base: estructura común de cada page/módulo (encabezado, barra de
// herramientas, error y contenido). La page solo llena los slots.
export const BasePageTemplate = ({
  title,
  subtitle,
  breadcrumbs,
  actions,
  toolbar,
  error,
  className = '',
  children,
}: BasePageTemplateProps) => (
  <main className={`base-page-template ${className}`.trim()}>
    <PageHeader title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} actions={actions} />

    {error && <ErrorAlert message={error} />}

    {toolbar && <div className="base-page-toolbar">{toolbar}</div>}

    <div className="base-page-content">{children}</div>
  </main>
);
