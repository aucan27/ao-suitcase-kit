import { useEffect, useState } from 'react';
import { Input, Select, Spin } from 'antd';
import {
    Activity,
    AlertTriangle,
    CalendarClock,
    ClipboardList,
    Clock3,
    LoaderCircle,
} from 'lucide-react';
import {
    selectDashboardKpis,
    selectDashboardLoadStatus,
    selectDashboardError,
    fetchDashboardMetrics
} from '../../state/slices/dashboardSlice';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { BasePageTemplate } from '../../templates/BasePageTemplate';
import { ActionButton } from '../../components/atoms/ActionButton/ActionButton';
import { Filter } from 'lucide-react';
import type { DashboardFilters } from '../../types/dashboard';
import type { KpiData } from '../../types/dashboard';
import './Index.scss';

const metricIcons = {
    'clipboard-list': ClipboardList,
    activity: Activity,
    clock: Clock3,
    loader: LoaderCircle,
    alert: AlertTriangle,
    calendar: CalendarClock,
};

const requestStatusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'PENDING_PROCESS', label: 'Pending' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'DELAYED', label: 'Delayed' },
    { value: 'CLOSING_IN_TWO_DAYS', label: 'Closing in 2 days' },
];

export const Index = () => {
    const dispatch = useAppDispatch();
    const metrics = useAppSelector(selectDashboardKpis);
    const loadStatus = useAppSelector(selectDashboardLoadStatus);
    const error = useAppSelector(selectDashboardError);
    const [filters, setFilters] = useState<DashboardFilters>({});

    useEffect(() => {
        if (loadStatus === 'idle') {
            dispatch(fetchDashboardMetrics({}));
        }
    }, [loadStatus, dispatch]);

    const applyFilters = () => {
        dispatch(fetchDashboardMetrics(filters));
    };

    return (
        <BasePageTemplate
            title="Overview"
            subtitle="Monitor request activity and upcoming deadlines."
            error={error}
        >
            <section className="dashboard-filters" aria-label="Dashboard filters">
                <Input
                    value={filters.schoolName}
                    onChange={event => setFilters(current => ({
                        ...current,
                        schoolName: event.target.value || undefined,
                    }))}
                    placeholder="School name"
                    aria-label="School name"
                />
                <Input
                    value={filters.salesRep}
                    onChange={event => setFilters(current => ({
                        ...current,
                        salesRep: event.target.value || undefined,
                    }))}
                    placeholder="Sales rep"
                    aria-label="Sales rep"
                />
                <Select
                    allowClear
                    value={filters.requestStatus}
                    onChange={requestStatus => setFilters(current => ({
                        ...current,
                        requestStatus,
                    }))}
                    options={requestStatusOptions}
                    placeholder="Request status"
                    aria-label="Request status"
                />
                <ActionButton icon={<Filter size={14} />} onClick={applyFilters} disabled={loadStatus === 'loading'}>
                    Apply filters
                </ActionButton>
            </section>

            <Spin spinning={loadStatus === 'loading'} tip="Loading metrics...">
                <section className="dashboard-metrics" aria-label="Request metrics">
                    {metrics.map((metric: KpiData) => {
                        const Icon = metricIcons[metric.icon as keyof typeof metricIcons] ?? ClipboardList;

                        return (
                            <article className={`metric-card metric-card-${metric.id}`} key={metric.id}>
                                <div className="metric-card-icon" aria-hidden="true">
                                    <Icon size={24} strokeWidth={2} />
                                </div>
                                <div className="metric-card-content">
                                    <span className="metric-card-label">{metric.label}</span>
                                    <strong className="metric-card-value">{metric.value}</strong>
                                </div>
                            </article>
                        );
                    })}
                </section>
            </Spin>
        </BasePageTemplate>
    );
};
