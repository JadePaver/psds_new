import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ItemRequest, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import CancelIcon from '@mui/icons-material/Cancel';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'My Requests', href: '/my/requests' },
];

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    pending:   'warning',
    approved:  'success',
    rejected:  'error',
    scheduled: 'info',
    delivered: 'success',
    cancelled: 'default',
};

export default function UserRequestsIndex({ requests }: { requests: PaginatedData<ItemRequest> }) {
    const [cancelModalRequest, setCancelModalRequest] = useState<ItemRequest | null>(null);
    const [cancelRemarks, setCancelRemarks] = useState('');
    const [cancelling, setCancelling] = useState(false);

    const openCancelModal = (request: ItemRequest) => {
        setCancelRemarks('');
        setCancelModalRequest(request);
    };

    const closeCancelModal = () => {
        setCancelModalRequest(null);
        setCancelRemarks('');
    };

    const handleCancel = () => {
        setCancelling(true);
        router.post(`/my/requests/${cancelModalRequest!.id}/cancel`, { remarks: cancelRemarks }, {
            onSuccess: () => { closeCancelModal(); setCancelling(false); },
            onError: () => setCancelling(false),
        });
    };

    const columns: GridColDef<ItemRequest>[] = [
        {
            field: 'item', headerName: 'Item', flex: 2, minWidth: 160,
            renderCell: ({ row }) => (
                <Typography variant="body2" component={Link} href={`/my/requests/${row.id}`}
                    sx={{ fontWeight: 500, textDecoration: 'none', color: 'primary.main', '&:hover': { textDecoration: 'underline' } }}>
                    {row.item?.name}
                </Typography>
            ),
            valueGetter: (_value, row) => row.item?.name ?? '',
        },
        {
            field: 'office', headerName: 'Dept', width: 90,
            renderCell: ({ row }) => row.item?.office ? (
                <Tooltip title={row.item.office.name} arrow>
                    <Chip label={row.item.office.code} size="small" color="primary" variant="outlined"
                        sx={{ fontWeight: 700, letterSpacing: 0.5, cursor: 'default' }} />
                </Tooltip>
            ) : '—',
            valueGetter: (_value, row) => row.item?.office?.code ?? '',
        },
        { field: 'quantity_requested', headerName: 'Qty', width: 80, align: 'right', headerAlign: 'right' },
        {
            field: 'status', headerName: 'Status', width: 120,
            renderCell: ({ row }) => <Chip label={row.status} size="small" color={statusColor[row.status] ?? 'default'} />,
        },
        {
            field: 'delivery_schedule', headerName: 'Delivery', width: 170,
            renderCell: ({ row }) => row.delivery_schedule
                ? <Chip size="small" color={statusColor[row.delivery_schedule.status] ?? 'default'}
                    label={row.delivery_schedule.status === 'scheduled'
                        ? `📅 ${dayjs(row.delivery_schedule.scheduled_date).format('MMM D, YYYY')}`
                        : row.delivery_schedule.status} />
                : '—',
            valueGetter: (_value, row) => row.delivery_schedule?.scheduled_date ?? '',
        },
        {
            field: 'created_at', headerName: 'Submitted', width: 120,
            renderCell: ({ row }) => dayjs(row.created_at).format('MMM D, YYYY'),
            valueGetter: (_value, row) => row.created_at,
        },
        {
            field: 'actions', headerName: '', width: 100, sortable: false, align: 'center', headerAlign: 'center',
            renderCell: ({ row }) => (
                <>
                    <Tooltip title="View">
                        <IconButton size="small" component={Link} href={`/my/requests/${row.id}`}>
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    {row.status === 'pending' && (
                        <Tooltip title="Cancel Request">
                            <IconButton size="small" color="error" onClick={() => openCancelModal(row)}>
                                <CancelIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                </>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Requests" />
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>My Requests</Typography>
                <Typography variant="body2" color="text.secondary">Track the status of all your item requests.</Typography>
            </Box>

            {requests.total === 0 ? (
                <Paper sx={{ py: 8, textAlign: 'center' }}>
                    <Typography color="text.secondary" sx={{ mb: 1 }}>You haven't made any requests yet.</Typography>
                    <Button variant="text" component={Link} href="/my/items">Browse items to submit a request →</Button>
                </Paper>
            ) : (
                <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                    <DataGrid
                        rows={requests.data}
                        columns={columns}
                        rowCount={requests.total}
                        paginationMode="server"
                        paginationModel={{ page: requests.current_page - 1, pageSize: requests.per_page }}
                        onPaginationModelChange={(model) =>
                            router.get('/my/requests', { page: model.page + 1 }, { preserveState: true })
                        }
                        pageSizeOptions={[requests.per_page]}
                        disableRowSelectionOnClick
                        autoHeight
                        showToolbar
                        sx={{ border: 0 }}
                    />
                </Box>
            )}

            <Dialog open={!!cancelModalRequest} onClose={closeCancelModal} maxWidth="sm" fullWidth>
                <DialogTitle>Cancel Request</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Are you sure you want to cancel your request for <strong>{cancelModalRequest?.item?.name}</strong>? This action cannot be undone.
                    </Typography>
                    <TextField
                        autoFocus
                        multiline
                        rows={3}
                        fullWidth
                        label="Cancellation Remarks (Optional)"
                        placeholder="Why are you cancelling this request?"
                        value={cancelRemarks}
                        onChange={(e) => setCancelRemarks(e.target.value)}
                        disabled={cancelling}
                        slotProps={{ htmlInput: { maxLength: 500 } }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeCancelModal} disabled={cancelling}>Keep Request</Button>
                    <Button onClick={handleCancel} variant="contained" color="error" startIcon={<CancelIcon />} disabled={cancelling}>
                        Cancel Request
                    </Button>
                </DialogActions>
            </Dialog>
        </AppLayout>
    );
}
