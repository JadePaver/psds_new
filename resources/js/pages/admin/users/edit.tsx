import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Office, type User } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEventHandler } from 'react';

interface Role { value: string; label: string; }

interface UserForm {
    name: string;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: string;
    office_id: string;
    [key: string]: string;
}

export default function EditUser({ user, offices, roles }: { user: User; offices: Office[]; roles: Role[] }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Admin', href: '/admin/users' },
        { title: 'Manage Users', href: '/admin/users' },
        { title: `Edit: ${user.name}`, href: `/admin/users/${user.id}/edit` },
    ];

    const { data, setData, patch, processing, errors } = useForm<UserForm>({
        name: user.name,
        username: user.username,
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.role,
        office_id: user.office_id ? String(user.office_id) : '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(`/admin/users/${user.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${user.name}`} />

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <IconButton component={Link} href="/admin/users" size="small"><ArrowBackIcon fontSize="small" /></IconButton>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Edit User</Typography>
            </Box>

            <Card sx={{ maxWidth: 700 }}>
                <CardContent>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>User Details</Typography>
                    <Divider sx={{ mb: 3 }} />
                    <Box component="form" onSubmit={submit}>
                        <Grid container spacing={2.5}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth label="Full Name" value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    disabled={processing} error={!!errors.name} helperText={errors.name} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth label="Username" value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    disabled={processing} error={!!errors.username}
                                    helperText={errors.username || 'Lowercase letters, numbers, underscores'} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth label="Email" type="email" value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    disabled={processing} error={!!errors.email} helperText={errors.email} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Autocomplete
                                    options={roles}
                                    getOptionLabel={(r) => r.label}
                                    value={roles.find((r) => r.value === data.role) ?? null}
                                    onChange={(_, v) => setData('role', v ? v.value : '')}
                                    disabled={processing}
                                    renderInput={(params) => (
                                        <TextField {...params} fullWidth label="Role"
                                            error={!!errors.role} helperText={errors.role} />
                                    )}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth label="New Password" type="password" value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    disabled={processing} error={!!errors.password}
                                    helperText={errors.password ?? 'Leave blank to keep current password'} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth label="Confirm New Password" type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    disabled={processing} error={!!errors.password_confirmation}
                                    helperText={errors.password_confirmation} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Autocomplete
                                    options={offices}
                                    getOptionLabel={(o) => `${o.name} (${o.code})`}
                                    value={offices.find((o) => String(o.id) === data.office_id) ?? null}
                                    onChange={(_, v) => setData('office_id', v ? String(v.id) : '')}
                                    disabled={processing}
                                    renderInput={(params) => (
                                        <TextField {...params} fullWidth label="Office (optional)"
                                            error={!!errors.office_id} helperText={errors.office_id} />
                                    )}
                                />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
                                    <Button variant="outlined" component={Link} href="/admin/users" disabled={processing}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" variant="contained" disabled={processing}
                                        startIcon={processing ? <CircularProgress size={16} color="inherit" /> : null}>
                                        Save Changes
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
