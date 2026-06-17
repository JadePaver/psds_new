import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginatedData, type User } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LockResetIcon from '@mui/icons-material/LockReset';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/users' },
    { title: 'Manage Users', href: '/admin/users' },
];

const roleColor: Record<string, 'error' | 'primary' | 'default'> = {
    admin:    'error',
    operator: 'primary',
    end_user: 'default',
};

const roleLabel: Record<string, string> = {
    admin:    'Admin',
    operator: 'Operator',
    end_user: 'End User',
};

interface Props {
    users: PaginatedData<User>;
    pendingResetCount: number;
}

export default function AdminUsersIndex({ users, pendingResetCount }: Props) {
    const destroy = (id: number) => {
        if (confirm('Delete this user? This cannot be undone.')) {
            router.delete(`/admin/users/${id}`);
        }
    };

    const toggleActive = (user: User) => {
        const action = user.is_active ? 'deactivate' : 'activate';
        if (confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} account for ${user.name}?`)) {
            router.patch(`/admin/users/${user.id}/toggle-active`);
        }
    };

    const resetPassword = (user: User) => {
        if (confirm(`Reset password for ${user.name} to "password123"?`)) {
            router.patch(`/admin/users/${user.id}/reset-password`);
        }
    };

    const columns: GridColDef<User>[] = [
        {
            field: 'name', headerName: 'Name', flex: 2, minWidth: 160,
            renderCell: ({ row }) => (
                <Box sx={{ py: 0.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.4 }}>{row.name}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>@{row.username}</Typography>
                </Box>
            ),
        },
        {
            field: 'email', headerName: 'Email', flex: 2, minWidth: 180,
            renderCell: ({ row }) => (
                <Typography variant="body2" color="text.secondary">{row.email}</Typography>
            ),
        },
        {
            field: 'role', headerName: 'Role', width: 110,
            renderCell: ({ row }) => (
                <Chip label={roleLabel[row.role] ?? row.role} size="small"
                    color={roleColor[row.role] ?? 'default'} />
            ),
            valueGetter: (_value, row) => row.role,
        },
        {
            field: 'is_active', headerName: 'Status', width: 170,
            renderCell: ({ row }) => (
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Chip
                        label={row.is_active ? 'Active' : 'Inactive'}
                        size="small"
                        color={row.is_active ? 'success' : 'warning'}
                        variant={row.is_active ? 'filled' : 'outlined'}
                    />
                    {row.password_reset_requested_at && (
                        <Tooltip
                            title={`Password reset requested on ${dayjs(row.password_reset_requested_at).format('MMM D, YYYY h:mm A')}`}
                            arrow
                        >
                            <Chip
                                icon={<LockResetIcon sx={{ fontSize: '0.85rem !important' }} />}
                                label="Reset Pending"
                                size="small"
                                color="warning"
                                variant="outlined"
                                sx={{ fontWeight: 600, cursor: 'default' }}
                            />
                        </Tooltip>
                    )}
                </Box>
            ),
            valueGetter: (_value, row) => row.is_active,
        },
        {
            field: 'office', headerName: 'Dept', width: 90,
            renderCell: ({ row }) => row.office ? (
                <Tooltip title={row.office.name} arrow>
                    <Chip label={row.office.code} size="small" color="primary" variant="outlined"
                        sx={{ fontWeight: 700, letterSpacing: 0.5, cursor: 'default' }} />
                </Tooltip>
            ) : <Typography variant="caption" color="text.secondary">—</Typography>,
            valueGetter: (_value, row) => row.office?.code ?? '',
        },
        {
            field: 'created_at', headerName: 'Joined', width: 120,
            renderCell: ({ row }) => dayjs(row.created_at).format('MMM D, YYYY'),
            valueGetter: (_value, row) => row.created_at,
        },
        {
            field: 'actions', headerName: 'Actions', width: 160, sortable: false, align: 'center', headerAlign: 'center',
            renderCell: ({ row }) => (
                <>
                    {row.password_reset_requested_at && (
                        <Tooltip title={`Reset password to 'password123'`}>
                            <IconButton size="small" color="warning" onClick={() => resetPassword(row)}>
                                <LockResetIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Tooltip title={row.is_active ? 'Deactivate account' : 'Activate account'}>
                        <IconButton size="small" color={row.is_active ? 'success' : 'default'}
                            onClick={() => toggleActive(row)}>
                            {row.is_active
                                ? <ToggleOnIcon fontSize="small" />
                                : <ToggleOffIcon fontSize="small" />}
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                        <IconButton size="small" component={Link} href={`/admin/users/${row.id}/edit`}>
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => destroy(row.id)}>
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Users" />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Manage Users</Typography>
                <Button variant="contained" startIcon={<AddIcon />} component={Link} href="/admin/users/create">
                    Add User
                </Button>
            </Box>

            {pendingResetCount > 0 && (
                <Alert
                    severity="warning"
                    icon={<LockResetIcon fontSize="inherit" />}
                    sx={{ mb: 3, borderRadius: 2 }}
                >
                    <strong>{pendingResetCount} {pendingResetCount === 1 ? 'user has' : 'users have'} requested a password reset.</strong>
                    {' '}Look for the <strong>Reset Pending</strong> badge in the Status column, then click the{' '}
                    <LockResetIcon sx={{ fontSize: '0.9rem', verticalAlign: 'middle', mx: 0.25 }} /> icon in Actions to reset their password to <code>password123</code>.
                </Alert>
            )}

            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <DataGrid
                    rows={users.data}
                    columns={columns}
                    rowCount={users.total}
                    paginationMode="server"
                    paginationModel={{ page: users.current_page - 1, pageSize: users.per_page }}
                    onPaginationModelChange={(model) =>
                        router.get('/admin/users', { page: model.page + 1 }, { preserveState: true })
                    }
                    pageSizeOptions={[users.per_page]}
                    disableRowSelectionOnClick
                    autoHeight
                    getRowHeight={() => 'auto'}
                    showToolbar
                    sx={{
                        border: 0,
                        '& .MuiDataGrid-cell': { py: 1, alignItems: 'center' },
                    }}
                />
            </Box>
        </AppLayout>
    );
}
