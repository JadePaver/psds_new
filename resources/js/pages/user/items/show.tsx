import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Item, type ItemRequest } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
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

interface RequestForm {
    item_id: string;
    quantity_requested: string;
    reason: string;
    [key: string]: string;
}

export default function UserItemShow({
    item,
    my_request,
    available_qty,
    my_total_requested,
}: {
    item: Item;
    my_request: ItemRequest | null;
    available_qty: number;
    my_total_requested: number;
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Browse Items', href: '/my/items' },
        { title: item.name, href: `/my/items/${item.id}` },
    ];

    const { data, setData, post, processing, errors } = useForm<RequestForm>({
        item_id: String(item.id),
        quantity_requested: available_qty > 0 ? '1' : '0',
        reason: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/my/requests');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={item.name} />
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>{item.name}</Typography>

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Item Details</Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                <Typography variant="body2" color="text.secondary">Office</Typography>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>{item.office?.name}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                <Typography variant="body2" color="text.secondary">Year</Typography>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>{item.year}</Typography>
                            </Box>
                            {item.description && (
                                <Box sx={{ mt: 1 }}>
                                    <Typography variant="body2" color="text.secondary">Description</Typography>
                                    <Typography variant="body2" sx={{ mt: 0.5 }}>{item.description}</Typography>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Quantities</Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                                {[
                                    { label: 'Total',       value: item.quantity },
                                    { label: 'Delivered',   value: item.quantity_delivered },
                                    { label: 'Requested',   value: item.quantity_requested },
                                    { label: 'Distributed', value: item.quantity_distributed },
                                ].map(({ label, value }) => (
                                    <Box key={label} sx={{ bgcolor: 'grey.100', borderRadius: 1, p: 1.5, textAlign: 'center' }}>
                                        <Typography variant="h6" sx={{ fontWeight: 700 }}>{value}</Typography>
                                        <Typography variant="caption" color="text.secondary">{label}</Typography>
                                    </Box>
                                ))}
                            </Box>
                            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                                <Box sx={{ bgcolor: 'primary.50', border: '1px solid', borderColor: 'primary.200', borderRadius: 1, p: 1.5, textAlign: 'center' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>{my_total_requested}</Typography>
                                    <Typography variant="caption" color="text.secondary">You Requested</Typography>
                                </Box>
                                <Box sx={{ bgcolor: available_qty > 0 ? 'success.50' : 'error.50', border: '1px solid', borderColor: available_qty > 0 ? 'success.200' : 'error.200', borderRadius: 1, p: 1.5, textAlign: 'center' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700, color: available_qty > 0 ? 'success.main' : 'error.main' }}>{available_qty}</Typography>
                                    <Typography variant="caption" color="text.secondary">Available to You</Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {my_request && (
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Your Latest Request</Typography>
                            <Chip label={my_request.status} size="small" color={statusColor[my_request.status] ?? 'default'} />
                        </Box>
                        <Divider sx={{ mb: 2 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                            <Typography variant="body2" color="text.secondary">Quantity Requested</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{my_request.quantity_requested}</Typography>
                        </Box>
                        {my_request.reason && (
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                <Typography variant="body2" color="text.secondary">Reason</Typography>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>{my_request.reason}</Typography>
                            </Box>
                        )}
                        {my_request.operator_notes && (
                            <Alert severity={my_request.status === 'approved' ? 'success' : 'error'} sx={{ mt: 1 }}>
                                {my_request.operator_notes}
                            </Alert>
                        )}
                        {my_request.delivery_schedule && (
                            <Box sx={{ mt: 1.5 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography variant="body2" color="text.secondary">Scheduled Delivery</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{dayjs(my_request.delivery_schedule.scheduled_date).format('MMM D, YYYY')}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2" color="text.secondary">Delivery Status</Typography>
                                    <Chip label={my_request.delivery_schedule.status} size="small" color={statusColor[my_request.delivery_schedule.status] ?? 'default'} />
                                </Box>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            <Card sx={{ maxWidth: 500 }}>
                <CardContent>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Request This Item</Typography>
                    <Divider sx={{ mb: 2 }} />
                    {available_qty <= 0 ? (
                        <Alert severity="warning">
                            No units available for you to request. You have already requested all {item.quantity} assigned unit(s).
                        </Alert>
                    ) : (
                        <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                            <Alert severity="info" sx={{ py: 0.5 }}>
                                You can request up to <strong>{available_qty}</strong> unit(s)
                                {my_total_requested > 0 && ` (${item.quantity} assigned − ${my_total_requested} already requested by you)`}.
                            </Alert>
                            <TextField fullWidth type="number" label="Quantity Needed"
                                slotProps={{ htmlInput: { min: 1, max: available_qty } }}
                                value={data.quantity_requested}
                                onChange={(e) => setData('quantity_requested', e.target.value)}
                                disabled={processing} error={!!errors.quantity_requested}
                                helperText={errors.quantity_requested ?? `Max: ${available_qty}`} />

                            <TextField fullWidth multiline minRows={3} label="Reason / Purpose (optional)"
                                value={data.reason} onChange={(e) => setData('reason', e.target.value)}
                                disabled={processing} placeholder="Briefly explain why you need this item..."
                                error={!!errors.reason} helperText={errors.reason} />

                            <Button type="submit" variant="contained" disabled={processing}
                                startIcon={processing ? <CircularProgress size={16} color="inherit" /> : null}>
                                Submit Request
                            </Button>
                        </Box>
                    )}
                </CardContent>
            </Card>
        </AppLayout>
    );
}
