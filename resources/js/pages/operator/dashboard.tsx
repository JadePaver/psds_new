import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type DeliverySchedule, type ItemRequest } from '@/types';
import { Head, Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import PendingIcon from '@mui/icons-material/Pending';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Operator Dashboard', href: '/operator/dashboard' }];

interface Stats {
    total_items: number;
    pending_requests: number;
    approved_requests: number;
    scheduled_deliveries: number;
}

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'info' | 'error'> = {
    pending:   'warning',
    approved:  'success',
    rejected:  'error',
    scheduled: 'info',
    delivered: 'success',
    cancelled: 'default',
};

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: React.ReactNode; color: string }) {
    return (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">{label}</Typography>
                    <Box sx={{ color }}>{icon}</Box>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color }}>{value}</Typography>
            </CardContent>
        </Card>
    );
}

export default function OperatorDashboard({
    stats,
    recent_requests,
    upcoming_deliveries,
}: {
    stats: Stats;
    recent_requests: ItemRequest[];
    upcoming_deliveries: DeliverySchedule[];
}) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Operator Dashboard" />

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="Total Items" value={stats.total_items} icon={<Inventory2Icon />} color="text.primary" />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="Pending Requests" value={stats.pending_requests} icon={<PendingIcon />} color="warning.main" />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="Approved Requests" value={stats.approved_requests} icon={<CheckCircleIcon />} color="success.main" />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="Scheduled Deliveries" value={stats.scheduled_deliveries} icon={<CalendarMonthIcon />} color="info.main" />
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>Recent Requests</Typography>
                        <Divider sx={{ mb: 2 }} />
                        {recent_requests.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">No requests yet.</Typography>
                        ) : (
                            recent_requests.map((req) => (
                                <Box key={req.id} component={Link} href={`/operator/requests/${req.id}`}
                                    sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, mb: 1, borderRadius: 1, border: '1px solid', borderColor: 'divider', textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'action.hover' } }}>
                                    <Box>
                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{req.item?.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">{req.user?.name} · {req.user?.office?.name}</Typography>
                                    </Box>
                                    <Chip label={req.status} size="small" color={statusColor[req.status] ?? 'default'} />
                                </Box>
                            ))
                        )}
                    </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>Upcoming Deliveries</Typography>
                        <Divider sx={{ mb: 2 }} />
                        {upcoming_deliveries.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">No upcoming deliveries.</Typography>
                        ) : (
                            upcoming_deliveries.map((sched) => (
                                <Box key={sched.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, mb: 1, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                                    <Box>
                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{sched.item_request?.item?.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">{sched.item_request?.user?.office?.name}</Typography>
                                    </Box>
                                    <Box sx={{ textAlign: 'right' }}>
                                        <Typography variant="body2">{dayjs(sched.scheduled_date).format('MMM D, YYYY')}</Typography>
                                        <Chip label={sched.status} size="small" color={statusColor[sched.status] ?? 'default'} />
                                    </Box>
                                </Box>
                            ))
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </AppLayout>
    );
}
