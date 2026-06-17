import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Item, type ItemDelivery, type PaginatedData } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import OutboxIcon from '@mui/icons-material/Outbox';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Operator Dashboard', href: '/operator/dashboard' },
    { title: 'Manage Items', href: '/operator/items' },
];

export default function OperatorItemsIndex({
    items,
    deliveries,
}: {
    items: PaginatedData<Item>;
    deliveries: PaginatedData<ItemDelivery>;
}) {
    const [deliveryModalItem, setDeliveryModalItem] = useState<Item | null>(null);
    const deliveryForm = useForm({ quantity_to_add: '', supplier_name: '', delivery_date: '' });

    const [dispenseModalItem, setDispenseModalItem] = useState<Item | null>(null);
    const dispenseForm = useForm({ quantity: '', notes: '' });

    const destroy = (id: number) => {
        if (confirm('Delete this item? This cannot be undone.')) {
            router.delete(`/operator/items/${id}`);
        }
    };

    const openDeliveryModal = (item: Item) => {
        deliveryForm.reset();
        setDeliveryModalItem(item);
    };

    const closeDeliveryModal = () => {
        setDeliveryModalItem(null);
        deliveryForm.reset();
    };

    const submitDelivery: FormEventHandler = (e) => {
        e.preventDefault();
        deliveryForm.patch(`/operator/items/${deliveryModalItem!.id}/add-delivery-quantity`, {
            onSuccess: () => closeDeliveryModal(),
        });
    };

    const openDispenseModal = (item: Item) => {
        dispenseForm.reset();
        setDispenseModalItem(item);
    };

    const closeDispenseModal = () => {
        setDispenseModalItem(null);
        dispenseForm.reset();
    };

    const submitDispense: FormEventHandler = (e) => {
        e.preventDefault();
        dispenseForm.patch(`/operator/items/${dispenseModalItem!.id}/dispense`, {
            onSuccess: () => closeDispenseModal(),
        });
    };

    const itemColumns: GridColDef<Item>[] = [
        {
            field: 'name', headerName: 'Name', flex: 2, minWidth: 160,
            renderCell: ({ row }) => (
                <Typography variant="body2" component={Link} href={`/operator/items/${row.id}`}
                    sx={{ fontWeight: 500, textDecoration: 'none', color: 'primary.main', '&:hover': { textDecoration: 'underline' } }}>
                    {row.name}
                </Typography>
            ),
        },
        {
            field: 'office', headerName: 'Dept', width: 90,
            renderCell: ({ row }) => row.office ? (
                <Tooltip title={row.office.name} arrow>
                    <Chip label={row.office.code} size="small" color="primary" variant="outlined"
                        sx={{ fontWeight: 700, letterSpacing: 0.5, cursor: 'default' }} />
                </Tooltip>
            ) : '—',
            valueGetter: (_value, row) => row.office?.code ?? '',
        },
        { field: 'year', headerName: 'Year', width: 80, align: 'center', headerAlign: 'center' },
        { field: 'quantity', headerName: 'Qty', width: 80, align: 'right', headerAlign: 'right' },
        { field: 'quantity_delivered', headerName: 'Delivered', width: 100, align: 'right', headerAlign: 'right' },
        { field: 'quantity_requested', headerName: 'Requested', width: 100, align: 'right', headerAlign: 'right' },
        { field: 'quantity_distributed', headerName: 'Distributed', width: 110, align: 'right', headerAlign: 'right' },
        {
            field: 'actions', headerName: 'Actions', width: 220, minWidth: 220, sortable: false, align: 'center', headerAlign: 'center',
            renderCell: ({ row }) => (
                <>
                    <Tooltip title="View"><IconButton size="small" component={Link} href={`/operator/items/${row.id}`}><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Edit"><IconButton size="small" component={Link} href={`/operator/items/${row.id}/edit`}><EditIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Add Delivery Supplies Qty"><IconButton size="small" color="success" onClick={() => openDeliveryModal(row)}><LocalShippingIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Dispense Without Request"><IconButton size="small" color="warning" onClick={() => openDispenseModal(row)}><OutboxIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => destroy(row.id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                </>
            ),
        },
    ];

    const deliveryColumns: GridColDef<ItemDelivery>[] = [
        {
            field: 'item', headerName: 'Item', flex: 2, minWidth: 160,
            renderCell: ({ row }) => row.item ? (
                <Typography variant="body2" component={Link} href={`/operator/items/${row.item.id}`}
                    sx={{ fontWeight: 500, textDecoration: 'none', color: 'primary.main', '&:hover': { textDecoration: 'underline' } }}>
                    {row.item.name}
                </Typography>
            ) : '—',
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
        { field: 'quantity', headerName: 'Qty', width: 80, align: 'right', headerAlign: 'right' },
        { field: 'supplier_name', headerName: 'Supplier', flex: 1.5, minWidth: 140 },
        {
            field: 'delivery_date', headerName: 'Delivery Date', width: 130,
            renderCell: ({ row }) => dayjs(row.delivery_date).format('MMM D, YYYY'),
            valueGetter: (_value, row) => row.delivery_date,
        },
        {
            field: 'recorder', headerName: 'Recorded By', flex: 1, minWidth: 120,
            renderCell: ({ row }) => row.recorder?.name ?? '—',
            valueGetter: (_value, row) => row.recorder?.name ?? '',
        },
        {
            field: 'created_at', headerName: 'Recorded On', width: 130,
            renderCell: ({ row }) => dayjs(row.created_at).format('MMM D, YYYY'),
            valueGetter: (_value, row) => row.created_at,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Items" />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Manage Items</Typography>
                <Button variant="contained" startIcon={<AddIcon />} component={Link} href="/operator/items/create">Add Item</Button>
            </Box>

            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                <DataGrid
                    rows={items.data}
                    columns={itemColumns}
                    rowCount={items.total}
                    paginationMode="server"
                    paginationModel={{ page: items.current_page - 1, pageSize: items.per_page }}
                    onPaginationModelChange={(model) =>
                        router.get('/operator/items', { page: model.page + 1 }, { preserveState: true })
                    }
                    pageSizeOptions={[items.per_page]}
                    disableRowSelectionOnClick
                    autoHeight
                    showToolbar
                    sx={{ border: 0 }}
                />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LocalShippingIcon color="action" fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Delivery Records</Typography>
                <Chip label={deliveries.total} size="small" color="success" />
            </Box>

            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <DataGrid
                    rows={deliveries.data}
                    columns={deliveryColumns}
                    rowCount={deliveries.total}
                    paginationMode="server"
                    paginationModel={{ page: deliveries.current_page - 1, pageSize: deliveries.per_page }}
                    onPaginationModelChange={(model) =>
                        router.get('/operator/items', { deliveries_page: model.page + 1 }, { preserveState: true })
                    }
                    pageSizeOptions={[deliveries.per_page]}
                    disableRowSelectionOnClick
                    autoHeight
                    showToolbar
                    sx={{ border: 0 }}
                />
            </Box>

            <Dialog open={!!dispenseModalItem} onClose={closeDispenseModal} maxWidth="xs" fullWidth>
                <Box component="form" onSubmit={submitDispense}>
                    <DialogTitle>Dispense Without Request</DialogTitle>
                    <DialogContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">Item:</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{dispenseModalItem?.name}</Typography>
                            {dispenseModalItem?.office && (
                                <Chip label={dispenseModalItem.office.code} size="small" color="primary" variant="outlined"
                                    sx={{ fontWeight: 700, letterSpacing: 0.5 }} />
                            )}
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Current distributed: <strong>{dispenseModalItem?.quantity_distributed ?? 0}</strong>
                        </Typography>
                        <TextField
                            autoFocus
                            fullWidth
                            type="number"
                            label="Quantity to Dispense"
                            value={dispenseForm.data.quantity}
                            onChange={(e) => dispenseForm.setData('quantity', e.target.value)}
                            error={!!dispenseForm.errors.quantity}
                            helperText={dispenseForm.errors.quantity}
                            inputProps={{ min: 1 }}
                            disabled={dispenseForm.processing}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="Notes (optional)"
                            multiline
                            rows={3}
                            value={dispenseForm.data.notes}
                            onChange={(e) => dispenseForm.setData('notes', e.target.value)}
                            error={!!dispenseForm.errors.notes}
                            helperText={dispenseForm.errors.notes}
                            disabled={dispenseForm.processing}
                        />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={closeDispenseModal} disabled={dispenseForm.processing}>Cancel</Button>
                        <Button type="submit" variant="contained" color="warning" startIcon={<OutboxIcon />} disabled={dispenseForm.processing}>
                            Dispense
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            <Dialog open={!!deliveryModalItem} onClose={closeDeliveryModal} maxWidth="xs" fullWidth>
                <Box component="form" onSubmit={submitDelivery}>
                    <DialogTitle>Add Delivery Supplies Quantity</DialogTitle>
                    <DialogContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">Item:</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{deliveryModalItem?.name}</Typography>
                            {deliveryModalItem?.office && (
                                <Chip label={deliveryModalItem.office.code} size="small" color="primary" variant="outlined"
                                    sx={{ fontWeight: 700, letterSpacing: 0.5 }} />
                            )}
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Current delivered: <strong>{deliveryModalItem?.quantity_delivered ?? 0}</strong>
                        </Typography>
                        <TextField
                            autoFocus
                            fullWidth
                            type="number"
                            label="Quantity to Add"
                            value={deliveryForm.data.quantity_to_add}
                            onChange={(e) => deliveryForm.setData('quantity_to_add', e.target.value)}
                            error={!!deliveryForm.errors.quantity_to_add}
                            helperText={deliveryForm.errors.quantity_to_add}
                            inputProps={{ min: 1 }}
                            disabled={deliveryForm.processing}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="Supplier Name"
                            value={deliveryForm.data.supplier_name}
                            onChange={(e) => deliveryForm.setData('supplier_name', e.target.value)}
                            error={!!deliveryForm.errors.supplier_name}
                            helperText={deliveryForm.errors.supplier_name}
                            disabled={deliveryForm.processing}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            type="date"
                            label="Delivery Date"
                            value={deliveryForm.data.delivery_date}
                            onChange={(e) => deliveryForm.setData('delivery_date', e.target.value)}
                            error={!!deliveryForm.errors.delivery_date}
                            helperText={deliveryForm.errors.delivery_date}
                            disabled={deliveryForm.processing}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ max: new Date().toISOString().split('T')[0] }}
                        />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={closeDeliveryModal} disabled={deliveryForm.processing}>Cancel</Button>
                        <Button type="submit" variant="contained" color="success" startIcon={<LocalShippingIcon />} disabled={deliveryForm.processing}>
                            Add Quantity
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </AppLayout>
    );
}
