import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ItemRequest, type PaginatedData } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Operator Dashboard', href: '/operator/dashboard' },
    { title: 'Requests', href: '/operator/requests' },
];

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
    pending:  'warning',
    approved: 'success',
    rejected: 'error',
};

const statusOptions = ['all', 'pending', 'approved', 'rejected'];

const today = dayjs().format('YYYY-MM-DD');

export default function OperatorRequestsIndex({
    requests,
    status_filter,
}: {
    requests: PaginatedData<ItemRequest>;
    status_filter: string | null;
}) {
    const [approveTarget, setApproveTarget] = useState<ItemRequest | null>(null);
    const [rejectTarget, setRejectTarget] = useState<ItemRequest | null>(null);
    const [scheduleTarget, setScheduleTarget] = useState<ItemRequest | null>(null);

    const approveForm = useForm({ scheduled_date: '', operator_notes: '' });
    const rejectForm = useForm({ operator_notes: '' });
    const scheduleForm = useForm({ scheduled_date: '', notes: '' });

    const filterStatus = (status: string) => {
        router.get('/operator/requests', status === 'all' ? {} : { status }, { preserveState: true });
    };

    const openApprove = (request: ItemRequest) => {
        approveForm.reset();
        approveForm.clearErrors();
        setApproveTarget(request);
    };

    const openReject = (request: ItemRequest) => {
        rejectForm.reset();
        rejectForm.clearErrors();
        setRejectTarget(request);
    };

    const openSchedule = (request: ItemRequest) => {
        scheduleForm.reset();
        scheduleForm.clearErrors();
        setScheduleTarget(request);
    };

    const submitApprove: FormEventHandler = (e) => {
        e.preventDefault();
        approveForm.patch(`/operator/requests/${approveTarget!.id}/approve`, {
            preserveScroll: true,
            onSuccess: () => setApproveTarget(null),
        });
    };

    const submitReject: FormEventHandler = (e) => {
        e.preventDefault();
        rejectForm.patch(`/operator/requests/${rejectTarget!.id}/reject`, {
            preserveScroll: true,
            onSuccess: () => setRejectTarget(null),
        });
    };

    const submitSchedule: FormEventHandler = (e) => {
        e.preventDefault();
        scheduleForm.patch(`/operator/requests/${scheduleTarget!.id}/schedule-delivery`, {
            preserveScroll: true,
            onSuccess: () => setScheduleTarget(null),
        });
    };

    const columns: GridColDef<ItemRequest>[] = [
        {
            field: 'item', headerName: 'Item', flex: 2, minWidth: 160,
            renderCell: ({ row }) => <Typography variant="body2" sx={{ fontWeight: 500 }}>{row.item?.name}</Typography>,
            valueGetter: (_value, row) => row.item?.name ?? '',
        },
        {
            field: 'user', headerName: 'Requester', flex: 1.5, minWidth: 140,
            renderCell: ({ row }) => row.user?.name,
            valueGetter: (_value, row) => row.user?.name ?? '',
        },
        {
            field: 'office', headerName: 'Dept', width: 90,
            renderCell: ({ row }) => row.user?.office ? (
                <Tooltip title={row.user.office.name} arrow>
                    <Chip label={row.user.office.code} size="small" color="primary" variant="outlined"
                        sx={{ fontWeight: 700, letterSpacing: 0.5, cursor: 'default' }} />
                </Tooltip>
            ) : '—',
            valueGetter: (_value, row) => row.user?.office?.code ?? '',
        },
        { field: 'quantity_requested', headerName: 'Qty', width: 80, align: 'right', headerAlign: 'right' },
        {
            field: 'status', headerName: 'Status', width: 120,
            renderCell: ({ row }) => <Chip label={row.status} size="small" color={statusColor[row.status] ?? 'default'} />,
        },
        {
            field: 'delivery_schedule', headerName: 'Delivery', width: 130,
            renderCell: ({ row }) => row.delivery_schedule?.scheduled_date
                ? dayjs(row.delivery_schedule.scheduled_date).format('MMM D, YYYY')
                : '—',
            valueGetter: (_value, row) => row.delivery_schedule?.scheduled_date ?? '',
        },
        {
            field: 'created_at', headerName: 'Date', width: 120,
            renderCell: ({ row }) => dayjs(row.created_at).format('MMM D, YYYY'),
            valueGetter: (_value, row) => row.created_at,
        },
        {
            field: 'actions', headerName: 'Actions', width: 150, sortable: false, align: 'center', headerAlign: 'center',
            renderCell: ({ row }) => (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    {row.status === 'pending' && (
                        <>
                            <Tooltip title="Approve & schedule">
                                <IconButton size="small" color="success" onClick={() => openApprove(row)}>
                                    <CheckCircleIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject">
                                <IconButton size="small" color="error" onClick={() => openReject(row)}>
                                    <CancelIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </>
                    )}
                    {row.status === 'approved' && !row.delivery_schedule && (
                        <Tooltip title="Schedule delivery">
                            <IconButton size="small" color="primary" onClick={() => openSchedule(row)}>
                                <CalendarMonthIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Tooltip title="View details">
                        <IconButton size="small" component={Link} href={`/operator/requests/${row.id}`}>
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Requests" />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Item Requests</Typography>
            </Box>

            <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
                {statusOptions.map((s) => {
                    const active = (s === 'all' && !status_filter) || status_filter === s;
                    return (
                        <Chip key={s} label={s.charAt(0).toUpperCase() + s.slice(1)}
                            onClick={() => filterStatus(s)}
                            color={active ? 'primary' : 'default'}
                            variant={active ? 'filled' : 'outlined'}
                            sx={{ textTransform: 'capitalize', cursor: 'pointer' }} />
                    );
                })}
            </Stack>

            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <DataGrid
                    rows={requests.data}
                    columns={columns}
                    rowCount={requests.total}
                    paginationMode="server"
                    paginationModel={{ page: requests.current_page - 1, pageSize: requests.per_page }}
                    onPaginationModelChange={(model) =>
                        router.get('/operator/requests',
                            { ...(status_filter ? { status: status_filter } : {}), page: model.page + 1 },
                            { preserveState: true })
                    }
                    pageSizeOptions={[requests.per_page]}
                    disableRowSelectionOnClick
                    autoHeight
                    showToolbar
                    sx={{ border: 0 }}
                />
            </Box>

            {/* Approve & schedule in one step */}
            <Dialog open={!!approveTarget} onClose={() => setApproveTarget(null)} maxWidth="xs" fullWidth>
                <Box component="form" onSubmit={submitApprove}>
                    <DialogTitle>Approve Request</DialogTitle>
                    <DialogContent>
                        <RequestSummary request={approveTarget} />
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Set a delivery date to approve and schedule in one step.
                        </Typography>
                        <TextField
                            autoFocus
                            fullWidth
                            type="date"
                            label="Delivery Date"
                            value={approveForm.data.scheduled_date}
                            onChange={(e) => approveForm.setData('scheduled_date', e.target.value)}
                            error={!!approveForm.errors.scheduled_date}
                            helperText={approveForm.errors.scheduled_date}
                            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: today } }}
                            disabled={approveForm.processing}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            multiline
                            minRows={3}
                            label="Notes (optional)"
                            value={approveForm.data.operator_notes}
                            onChange={(e) => approveForm.setData('operator_notes', e.target.value)}
                            error={!!approveForm.errors.operator_notes}
                            helperText={approveForm.errors.operator_notes}
                            disabled={approveForm.processing}
                        />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setApproveTarget(null)} disabled={approveForm.processing}>Cancel</Button>
                        <Button type="submit" variant="contained" color="success" startIcon={<CheckCircleIcon />}
                            disabled={approveForm.processing || !approveForm.data.scheduled_date}>
                            Approve & Schedule
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Reject with required reason */}
            <Dialog open={!!rejectTarget} onClose={() => setRejectTarget(null)} maxWidth="xs" fullWidth>
                <Box component="form" onSubmit={submitReject}>
                    <DialogTitle>Reject Request</DialogTitle>
                    <DialogContent>
                        <RequestSummary request={rejectTarget} />
                        <TextField
                            autoFocus
                            fullWidth
                            required
                            multiline
                            minRows={3}
                            label="Reason for rejection"
                            value={rejectForm.data.operator_notes}
                            onChange={(e) => rejectForm.setData('operator_notes', e.target.value)}
                            error={!!rejectForm.errors.operator_notes}
                            helperText={rejectForm.errors.operator_notes}
                            disabled={rejectForm.processing}
                        />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setRejectTarget(null)} disabled={rejectForm.processing}>Cancel</Button>
                        <Button type="submit" variant="contained" color="error" startIcon={<CancelIcon />}
                            disabled={rejectForm.processing || !rejectForm.data.operator_notes}>
                            Reject
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Schedule delivery for an already-approved request */}
            <Dialog open={!!scheduleTarget} onClose={() => setScheduleTarget(null)} maxWidth="xs" fullWidth>
                <Box component="form" onSubmit={submitSchedule}>
                    <DialogTitle>Schedule Delivery</DialogTitle>
                    <DialogContent>
                        <RequestSummary request={scheduleTarget} />
                        <TextField
                            autoFocus
                            fullWidth
                            type="date"
                            label="Delivery Date"
                            value={scheduleForm.data.scheduled_date}
                            onChange={(e) => scheduleForm.setData('scheduled_date', e.target.value)}
                            error={!!scheduleForm.errors.scheduled_date}
                            helperText={scheduleForm.errors.scheduled_date}
                            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: today } }}
                            disabled={scheduleForm.processing}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            multiline
                            minRows={3}
                            label="Notes (optional)"
                            value={scheduleForm.data.notes}
                            onChange={(e) => scheduleForm.setData('notes', e.target.value)}
                            error={!!scheduleForm.errors.notes}
                            helperText={scheduleForm.errors.notes}
                            disabled={scheduleForm.processing}
                        />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setScheduleTarget(null)} disabled={scheduleForm.processing}>Cancel</Button>
                        <Button type="submit" variant="contained" startIcon={<CalendarMonthIcon />}
                            disabled={scheduleForm.processing || !scheduleForm.data.scheduled_date}>
                            Confirm Schedule
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </AppLayout>
    );
}

function RequestSummary({ request }: { request: ItemRequest | null }) {
    if (!request) {
        return null;
    }

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{request.item?.name}</Typography>
            {request.user?.office && (
                <Chip label={request.user.office.code} size="small" color="primary" variant="outlined"
                    sx={{ fontWeight: 700, letterSpacing: 0.5 }} />
            )}
            <Typography variant="body2" color="text.secondary">
                Qty {request.quantity_requested} · {request.user?.name}
            </Typography>
        </Box>
    );
}
