import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ItemRequest, type Office } from '@/types';
import { Head, Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import PendingIcon from '@mui/icons-material/Pending';
import SendIcon from '@mui/icons-material/Send';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    pending:   'warning',
    approved:  'success',
    rejected:  'error',
    scheduled: 'info',
    delivered: 'success',
    cancelled: 'default',
};

export default function UserDashboard({
    office,
    available_items,
    my_requests,
    pending_requests,
    recent_requests,
}: {
    office: Office | null;
    available_items: number;
    my_requests: number;
    pending_requests: number;
    recent_requests: ItemRequest[];
}) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            {office && (
                <Alert icon={false} severity="info" sx={{ mb: 3 }}>
                    <Typography variant="caption" color="text.secondary">Your Office</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{office.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{office.code}</Typography>
                </Alert>
            )}

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography variant="body2" color="text.secondary">Items Available</Typography>
                                <Inventory2Icon sx={{ color: 'text.secondary', fontSize: 18 }} />
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>{available_items}</Typography>
                            <Button size="small" variant="text" component={Link} href="/my/items" sx={{ mt: 0.5, p: 0, minWidth: 0 }}>Browse items →</Button>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography variant="body2" color="text.secondary">My Requests</Typography>
                                <SendIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>{my_requests}</Typography>
                            <Button size="small" variant="text" component={Link} href="/my/requests" sx={{ mt: 0.5, p: 0, minWidth: 0 }}>View all →</Button>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography variant="body2" color="text.secondary">Pending</Typography>
                                <PendingIcon sx={{ color: 'warning.main', fontSize: 18 }} />
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'warning.main' }}>{pending_requests}</Typography>
                            <Typography variant="caption" color="text.secondary">awaiting review</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Paper sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>Recent Requests</Typography>
                <Divider sx={{ mb: 2 }} />
                {recent_requests.length === 0 ? (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">No requests yet.</Typography>
                        <Button variant="text" component={Link} href="/my/items" sx={{ mt: 1 }}>Browse items to submit your first request →</Button>
                    </Box>
                ) : (
                    recent_requests.map((req) => (
                        <Box key={req.id} component={Link} href={`/my/requests/${req.id}`}
                            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, mb: 1, borderRadius: 1, border: '1px solid', borderColor: 'divider', textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'action.hover' } }}>
                            <Box>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>{req.item?.name}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Qty: {req.quantity_requested}{req.delivery_schedule && ` · Delivery: ${dayjs(req.delivery_schedule.scheduled_date).format('MMM D, YYYY')}`}
                                </Typography>
                            </Box>
                            <Chip label={req.status} size="small" color={statusColor[req.status] ?? 'default'} />
                        </Box>
                    ))
                )}
            </Paper>
        </AppLayout>
    );
}
