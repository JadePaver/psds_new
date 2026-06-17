import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Item, type ItemDelivery, type ItemRequest, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AssignmentIcon from '@mui/icons-material/Assignment';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
    pending:  'warning',
    approved: 'success',
    rejected: 'error',
};

export default function ShowItem({
    item,
    requests,
    deliveries,
}: {
    item: Item;
    requests: PaginatedData<ItemRequest>;
    deliveries: PaginatedData<ItemDelivery>;
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Operator Dashboard', href: '/operator/dashboard' },
        { title: 'Manage Items', href: '/operator/items' },
        { title: item.name, href: `/operator/items/${item.id}` },
    ];

    const destroy = () => {
        if (confirm('Delete this item? This cannot be undone.')) {
            router.delete(`/operator/items/${item.id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={item.name} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{item.name}</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button variant="outlined" startIcon={<EditIcon />} component={Link} href={`/operator/items/${item.id}/edit`}>Edit</Button>
                    <Button variant="contained" color="error" startIcon={<DeleteIcon />} onClick={destroy}>Delete</Button>
                </Box>
            </Box>

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Details</Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                <Typography variant="body2" color="text.secondary">Department</Typography>
                                {item.office ? (
                                    <Tooltip title={item.office.name} arrow>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Chip label={item.office.code} size="small" color="primary" variant="outlined"
                                                sx={{ fontWeight: 700, letterSpacing: 0.5, cursor: 'default' }} />
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{item.office.name}</Typography>
                                        </Box>
                                    </Tooltip>
                                ) : <Typography variant="body2">—</Typography>}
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
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Quantities</Typography>
                            <Divider sx={{ mb: 2 }} />
                            {[
                                { label: 'Total Quantity', value: item.quantity },
                                { label: 'Delivered',      value: item.quantity_delivered },
                                { label: 'Requested',      value: item.quantity_requested },
                                { label: 'Distributed',    value: item.quantity_distributed },
                            ].map(({ label, value }) => (
                                <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                    <Typography variant="body2" color="text.secondary">{label}</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{value}</Typography>
                                </Box>
                            ))}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LocalShippingIcon color="action" fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Delivery Records</Typography>
                <Chip label={deliveries.total} size="small" color="success" />
            </Box>

            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                <DataGrid
                    rows={deliveries.data}
                    columns={[
                        { field: 'quantity', headerName: 'Qty', width: 80, align: 'right', headerAlign: 'right' },
                        { field: 'supplier_name', headerName: 'Supplier', flex: 2, minWidth: 160 },
                        {
                            field: 'delivery_date', headerName: 'Delivery Date', width: 140,
                            renderCell: ({ row }: { row: ItemDelivery }) => dayjs(row.delivery_date).format('MMM D, YYYY'),
                            valueGetter: (_value: unknown, row: ItemDelivery) => row.delivery_date,
                        },
                        {
                            field: 'recorder', headerName: 'Recorded By', flex: 1, minWidth: 120,
                            renderCell: ({ row }: { row: ItemDelivery }) => row.recorder?.name ?? '—',
                            valueGetter: (_value: unknown, row: ItemDelivery) => row.recorder?.name ?? '',
                        },
                        {
                            field: 'created_at', headerName: 'Recorded On', width: 140,
                            renderCell: ({ row }: { row: ItemDelivery }) => dayjs(row.created_at).format('MMM D, YYYY'),
                            valueGetter: (_value: unknown, row: ItemDelivery) => row.created_at,
                        },
                    ] as GridColDef<ItemDelivery>[]}
                    rowCount={deliveries.total}
                    paginationMode="server"
                    paginationModel={{ page: deliveries.current_page - 1, pageSize: deliveries.per_page }}
                    onPaginationModelChange={(model) =>
                        router.get(`/operator/items/${item.id}`, { deliveries_page: model.page + 1 }, { preserveState: true })
                    }
                    pageSizeOptions={[deliveries.per_page]}
                    disableRowSelectionOnClick
                    autoHeight
                    showToolbar
                    sx={{ border: 0 }}
                />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <AssignmentIcon color="action" fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Requests for this Item</Typography>
                <Chip label={requests.total} size="small" color="warning" />
            </Box>

            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <DataGrid
                    rows={requests.data}
                    columns={[
                        {
                            field: 'user', headerName: 'Requester', flex: 1.5, minWidth: 140,
                            renderCell: ({ row }) => row.user?.name ?? '—',
                            valueGetter: (_value, row) => row.user?.name ?? '',
                        },
                        {
                            field: 'office', headerName: 'Office', flex: 1.5, minWidth: 140,
                            renderCell: ({ row }) => row.user?.office?.name ?? '—',
                            valueGetter: (_value, row) => row.user?.office?.name ?? '',
                        },
                        { field: 'quantity_requested', headerName: 'Qty', width: 80, align: 'right', headerAlign: 'right' },
                        {
                            field: 'status', headerName: 'Status', width: 120,
                            renderCell: ({ row }: { row: ItemRequest }) => <Chip label={row.status} size="small" color={statusColor[row.status] ?? 'default'} />,
                        },
                        {
                            field: 'delivery_schedule', headerName: 'Delivery', width: 130,
                            renderCell: ({ row }: { row: ItemRequest }) =>
                                row.delivery_schedule?.scheduled_date
                                    ? dayjs(row.delivery_schedule.scheduled_date).format('MMM D, YYYY')
                                    : '—',
                            valueGetter: (_value: unknown, row: ItemRequest) => row.delivery_schedule?.scheduled_date ?? '',
                        },
                        {
                            field: 'actions', headerName: 'Action', width: 90, sortable: false, align: 'center', headerAlign: 'center',
                            renderCell: ({ row }: { row: ItemRequest }) => (
                                <Button size="small" variant="outlined" component={Link} href={`/operator/requests/${row.id}`}>View</Button>
                            ),
                        },
                    ] as GridColDef<ItemRequest>[]}
                    rowCount={requests.total}
                    paginationMode="server"
                    paginationModel={{ page: requests.current_page - 1, pageSize: requests.per_page }}
                    onPaginationModelChange={(model) =>
                        router.get(`/operator/items/${item.id}`, { page: model.page + 1 }, { preserveState: true })
                    }
                    pageSizeOptions={[requests.per_page]}
                    disableRowSelectionOnClick
                    autoHeight
                    showToolbar
                    sx={{ border: 0 }}
                />
            </Box>
        </AppLayout>
    );
}
