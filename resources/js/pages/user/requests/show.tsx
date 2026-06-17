import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ItemRequest } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import dayjs from 'dayjs';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelIcon from '@mui/icons-material/Cancel';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    pending:   'warning',
    approved:  'success',
    rejected:  'error',
    scheduled: 'info',
    delivered: 'success',
    cancelled: 'default',
};

const statusAlert: Record<string, 'warning' | 'success' | 'error' | 'info'> = {
    pending:  'info',
    approved: 'success',
    rejected: 'error',
};

const statusDescriptions: Record<string, string> = {
    pending:   'Your request is awaiting review by the operator.',
    approved:  'Your request has been approved. A delivery will be scheduled soon.',
    rejected:  'Your request was not approved. See the operator notes below.',
    cancelled: 'You have cancelled this request.',
};

export default function UserRequestShow({ request }: { request: ItemRequest }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My Requests', href: '/my/requests' },
        { title: `Request #${request.id}`, href: `/my/requests/${request.id}` },
    ];

    const [cancelOpen, setCancelOpen] = useState(false);
    const [remarks, setRemarks] = useState('');

    const handleCancel = () => {
        router.post(`/my/requests/${request.id}/cancel`, { remarks }, {
            onSuccess: () => setCancelOpen(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Request #${request.id}`} />

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <IconButton component={Link} href="/my/requests" size="small"><ArrowBackIcon fontSize="small" /></IconButton>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>Request #{request.id}</Typography>
                    <Chip label={request.status} color={statusColor[request.status] ?? 'default'} size="small" />
                </Box>
                {request.status === 'pending' && (
                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<CancelIcon />}
                        onClick={() => setCancelOpen(true)}
                    >
                        Cancel Request
                    </Button>
                )}
            </Box>

            {statusDescriptions[request.status] && (
                <Alert severity={statusAlert[request.status] ?? 'info'} sx={{ mb: 3 }}>
                    {statusDescriptions[request.status]}
                </Alert>
            )}

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Item Details</Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Row label="Item"   value={request.item?.name} />
                            <Row label="Office" value={request.item?.office?.name} />
                            <Row label="Year"   value={String(request.item?.year ?? '')} />
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Request Details</Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Row label="Quantity"  value={String(request.quantity_requested)} />
                            {request.reason && <Row label="Reason" value={request.reason} />}
                            <Row label="Submitted" value={dayjs(request.created_at).format('MMM D, YYYY')} />
                            {request.reviewed_at && <Row label="Reviewed" value={dayjs(request.reviewed_at).format('MMM D, YYYY')} />}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {request.operator_notes && (
                <Alert severity={request.status === 'rejected' ? 'error' : 'success'} sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Operator Notes</Typography>
                    <Typography variant="body2">{request.operator_notes}</Typography>
                </Alert>
            )}

            {request.cancellation_remarks && (
                <Alert severity="info" sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Cancellation Remarks</Typography>
                    <Typography variant="body2">{request.cancellation_remarks}</Typography>
                </Alert>
            )}

            {request.delivery_schedule && (
                <Card>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Delivery Schedule</Typography>
                            <Chip label={request.delivery_schedule.status} size="small" color={statusColor[request.delivery_schedule.status] ?? 'default'} />
                        </Box>
                        <Divider sx={{ mb: 2 }} />
                        <Row label="Scheduled Date" value={dayjs(request.delivery_schedule.scheduled_date).format('MMM D, YYYY')} />
                        {request.delivery_schedule.notes && <Row label="Notes" value={request.delivery_schedule.notes} />}
                        {request.delivery_schedule.delivered_at && <Row label="Delivered At" value={dayjs(request.delivery_schedule.delivered_at).format('MMM D, YYYY')} />}
                        {request.delivery_schedule.operator && <Row label="Handled By" value={request.delivery_schedule.operator.name} />}
                    </CardContent>
                </Card>
            )}

            <Dialog open={cancelOpen} onClose={() => setCancelOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Cancel Request</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Are you sure you want to cancel this request? This action cannot be undone.
                    </Typography>
                    <TextField
                        autoFocus
                        multiline
                        rows={3}
                        fullWidth
                        label="Cancellation Remarks (Optional)"
                        placeholder="Why are you cancelling this request?"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        slotProps={{ htmlInput: { maxLength: 500 } }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCancelOpen(false)}>Keep Request</Button>
                    <Button onClick={handleCancel} variant="contained" color="error">
                        Cancel Request
                    </Button>
                </DialogActions>
            </Dialog>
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
