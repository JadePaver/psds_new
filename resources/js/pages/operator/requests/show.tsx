import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ItemRequest } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { FormEventHandler } from 'react';

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    pending:   'warning',
    approved:  'success',
    rejected:  'error',
    scheduled: 'info',
    delivered: 'success',
    cancelled: 'default',
};

export default function ShowRequest({ request }: { request: ItemRequest }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Operator Dashboard', href: '/operator/dashboard' },
        { title: 'Requests', href: '/operator/requests' },
        { title: `Request #${request.id}`, href: `/operator/requests/${request.id}` },
    ];

    const approveForm = useForm<{ operator_notes: string; scheduled_date: string; [key: string]: string }>({ operator_notes: '', scheduled_date: '' });
    const rejectForm  = useForm<{ operator_notes: string; [key: string]: string }>({ operator_notes: '' });

    const approve: FormEventHandler = (e) => {
        e.preventDefault();
        approveForm.patch(`/operator/requests/${request.id}/approve`);
    };

    const reject: FormEventHandler = (e) => {
        e.preventDefault();
        rejectForm.patch(`/operator/requests/${request.id}/reject`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Request #${request.id}`} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Request #{request.id}</Typography>
                <Chip label={request.status} color={statusColor[request.status] ?? 'default'} />
            </Box>

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Request Details</Typography>
                            <Divider sx={{ mb: 2 }} />
                            {[
                                { label: 'Item', value: request.item?.name },
                                { label: 'Assigned Office', value: request.item?.office?.name },
                                { label: 'Quantity Requested', value: String(request.quantity_requested) },
                                { label: 'Reason', value: request.reason },
                                { label: 'Date Submitted', value: dayjs(request.created_at).format('MMM D, YYYY') },
                            ].filter(r => r.value).map(({ label, value }) => (
                                <Row key={label} label={label} value={value} />
                            ))}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Requester</Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Row label="Name" value={request.user?.name} />
                            <Row label="Email" value={request.user?.email} />
                            <Row label="Office" value={request.user?.office?.name} />
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {request.delivery_schedule && (
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Delivery Schedule</Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Row label="Scheduled Date" value={dayjs(request.delivery_schedule.scheduled_date).format('MMM D, YYYY')} />
                        <Row label="Status" value={request.delivery_schedule.status} />
                        {request.delivery_schedule.notes && <Row label="Notes" value={request.delivery_schedule.notes} />}
                        {request.delivery_schedule.delivered_at && (
                            <Row label="Delivered At" value={dayjs(request.delivery_schedule.delivered_at).format('MMM D, YYYY')} />
                        )}
                        {request.delivery_schedule.status === 'scheduled' && (
                            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                                <Button variant="contained" size="small"
                                    onClick={() => router.patch(`/operator/schedules/${request.delivery_schedule!.id}/deliver`)}>
                                    Mark Delivered
                                </Button>
                                <Button variant="outlined" size="small" color="error"
                                    onClick={() => router.patch(`/operator/schedules/${request.delivery_schedule!.id}/cancel`)}>
                                    Cancel Schedule
                                </Button>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            {request.status === 'pending' && (
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Card sx={{ border: '1px solid', borderColor: 'success.light' }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <CheckCircleIcon color="success" />
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'success.main' }}>Approve Request</Typography>
                                </Box>
                                <Box component="form" onSubmit={approve} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <TextField fullWidth type="date" label="Delivery Date (optional)"
                                        value={approveForm.data.scheduled_date}
                                        onChange={(e) => approveForm.setData('scheduled_date', e.target.value)}
                                        disabled={approveForm.processing}
                                        slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: dayjs().format('YYYY-MM-DD') } }}
                                        error={!!approveForm.errors.scheduled_date}
                                        helperText={approveForm.errors.scheduled_date ?? 'Set a date to approve and schedule together, or leave blank to schedule later.'} />
                                    <TextField fullWidth multiline minRows={3} label="Notes (optional)"
                                        value={approveForm.data.operator_notes}
                                        onChange={(e) => approveForm.setData('operator_notes', e.target.value)}
                                        disabled={approveForm.processing}
                                        error={!!approveForm.errors.operator_notes}
                                        helperText={approveForm.errors.operator_notes} />
                                    <Button type="submit" variant="contained" color="success" disabled={approveForm.processing}>
                                        {approveForm.data.scheduled_date ? 'Approve & Schedule' : 'Approve'}
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Card sx={{ border: '1px solid', borderColor: 'error.light' }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <CancelIcon color="error" />
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'error.main' }}>Reject Request</Typography>
                                </Box>
                                <Box component="form" onSubmit={reject} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <TextField fullWidth required multiline minRows={3} label="Reason for rejection *"
                                        value={rejectForm.data.operator_notes}
                                        onChange={(e) => rejectForm.setData('operator_notes', e.target.value)}
                                        disabled={rejectForm.processing}
                                        error={!!rejectForm.errors.operator_notes}
                                        helperText={rejectForm.errors.operator_notes} />
                                    <Button type="submit" variant="contained" color="error" disabled={rejectForm.processing}>Reject</Button>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {request.status === 'approved' && !request.delivery_schedule && (
                <Box sx={{ mb: 3 }}>
                    <Button variant="contained" startIcon={<CalendarMonthIcon />} component={Link} href={`/operator/requests/${request.id}/schedule`}>
                        Schedule Delivery
                    </Button>
                </Box>
            )}

            {request.operator_notes && request.status !== 'pending' && (
                <Alert severity={request.status === 'approved' ? 'success' : 'error'} sx={{ mb: 2 }}>
                    <Typography variant="body2">{request.operator_notes}</Typography>
                    {request.reviewer && (
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                            Reviewed by {request.reviewer.name} on {dayjs(request.reviewed_at!).format('MMM D, YYYY')}
                        </Typography>
                    )}
                </Alert>
            )}
        </AppLayout>
    );
}

function Row({ label, value }: { label: string; value?: string | null }) {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>{value ?? '—'}</Typography>
        </Box>
    );
}
