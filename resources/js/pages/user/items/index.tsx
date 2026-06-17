import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Item, type PaginatedData } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import SendIcon from '@mui/icons-material/Send';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Browse Items', href: '/my/items' },
];

interface RequestForm {
    item_id: string;
    quantity_requested: string;
    reason: string;
    [key: string]: string;
}

export default function UserItemsIndex({ items }: { items: PaginatedData<Item> }) {
    const [requestItem, setRequestItem] = useState<Item | null>(null);

    const form = useForm<RequestForm>({ item_id: '', quantity_requested: '1', reason: '' });

    const openModal = (item: Item) => {
        form.reset();
        form.setData({
            item_id: String(item.id),
            quantity_requested: (item.available_qty ?? 0) > 0 ? '1' : '0',
            reason: '',
        });
        setRequestItem(item);
    };

    const closeModal = () => {
        setRequestItem(null);
        form.reset();
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post('/my/requests', { onSuccess: () => closeModal() });
    };

    const availableQty = requestItem?.available_qty ?? 0;

    const columns: GridColDef<Item>[] = [
        {
            field: 'name', headerName: 'Item', flex: 2, minWidth: 180,
            renderCell: ({ row }) => (
                <Typography variant="body2" component={Link} href={`/my/items/${row.id}`}
                    sx={{ fontWeight: 600, textDecoration: 'none', color: 'primary.main', '&:hover': { textDecoration: 'underline' } }}>
                    {row.name}
                </Typography>
            ),
        },
        {
            field: 'office', headerName: 'Department', width: 160,
            renderCell: ({ row }) => row.office ? (
                <Tooltip title={row.office.name} arrow>
                    <Chip label={row.office.code} size="small" variant="outlined" color="primary"
                        sx={{ fontWeight: 700, letterSpacing: 0.5, cursor: 'default' }} />
                </Tooltip>
            ) : '—',
            valueGetter: (_value, row) => row.office?.code ?? '',
        },
        { field: 'year', headerName: 'Year', width: 80, align: 'center', headerAlign: 'center' },
        { field: 'quantity', headerName: 'Total Qty', width: 90, align: 'right', headerAlign: 'right' },
        { field: 'quantity_distributed', headerName: 'Distributed', width: 110, align: 'right', headerAlign: 'right' },
        {
            field: 'description', headerName: 'Description', flex: 2, minWidth: 160, sortable: false,
            renderCell: ({ row }) => (
                <Typography variant="caption" color="text.secondary"
                    sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block', pt: 0.5 }}>
                    {row.description ?? '—'}
                </Typography>
            ),
        },
        {
            field: 'actions', headerName: '', width: 100, sortable: false, align: 'center', headerAlign: 'center',
            renderCell: ({ row }) => (
                <>
                    <Tooltip title="View Details" arrow>
                        <IconButton size="small" component={Link} href={`/my/items/${row.id}`}>
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Request" arrow>
                        <IconButton size="small" color="primary" onClick={() => openModal(row)}>
                            <SendIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Browse Items" />
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Items for Your Office</Typography>
                <Typography variant="body2" color="text.secondary">Browse and request items assigned to your office.</Typography>
            </Box>

            {items.total === 0 ? (
                <Paper sx={{ py: 8, textAlign: 'center' }}>
                    <Typography color="text.secondary">No items are currently assigned to your office.</Typography>
                </Paper>
            ) : (
                <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                    <DataGrid
                        rows={items.data}
                        columns={columns}
                        rowCount={items.total}
                        paginationMode="server"
                        paginationModel={{ page: items.current_page - 1, pageSize: items.per_page }}
                        onPaginationModelChange={(model) =>
                            router.get('/my/items', { page: model.page + 1 }, { preserveState: true })
                        }
                        pageSizeOptions={[items.per_page]}
                        disableRowSelectionOnClick
                        autoHeight
                        showToolbar
                        sx={{ border: 0 }}
                    />
                </Box>
            )}

            <Dialog open={!!requestItem} onClose={closeModal} maxWidth="xs" fullWidth>
                <Box component="form" onSubmit={submit}>
                    <DialogTitle>Request Item</DialogTitle>
                    <DialogContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">Item:</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{requestItem?.name}</Typography>
                            {requestItem?.office && (
                                <Chip label={requestItem.office.code} size="small" color="primary" variant="outlined"
                                    sx={{ fontWeight: 700, letterSpacing: 0.5 }} />
                            )}
                        </Box>

                        {availableQty <= 0 ? (
                            <Alert severity="warning" sx={{ mb: 2 }}>
                                No units available. You have already requested all assigned unit(s).
                            </Alert>
                        ) : (
                            <>
                                <Alert severity="info" sx={{ mb: 2, py: 0.5 }}>
                                    Up to <strong>{availableQty}</strong> unit(s) available to request.
                                </Alert>
                                <TextField
                                    autoFocus
                                    fullWidth
                                    type="number"
                                    label="Quantity Needed"
                                    value={form.data.quantity_requested}
                                    onChange={(e) => form.setData('quantity_requested', e.target.value)}
                                    error={!!form.errors.quantity_requested}
                                    helperText={form.errors.quantity_requested ?? `Max: ${availableQty}`}
                                    slotProps={{ htmlInput: { min: 1, max: availableQty } }}
                                    disabled={form.processing}
                                    sx={{ mb: 2 }}
                                />
                                <TextField
                                    fullWidth
                                    multiline
                                    minRows={3}
                                    label="Reason / Purpose (optional)"
                                    value={form.data.reason}
                                    onChange={(e) => form.setData('reason', e.target.value)}
                                    error={!!form.errors.reason}
                                    helperText={form.errors.reason}
                                    disabled={form.processing}
                                    placeholder="Briefly explain why you need this item..."
                                />
                            </>
                        )}
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={closeModal} disabled={form.processing}>Cancel</Button>
                        {availableQty > 0 && (
                            <Button type="submit" variant="contained" disabled={form.processing}
                                startIcon={form.processing ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}>
                                Submit Request
                            </Button>
                        )}
                    </DialogActions>
                </Box>
            </Dialog>
        </AppLayout>
    );
}
