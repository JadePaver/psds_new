import AuthLayout from '@/layouts/auth-layout';
import { type Office } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEventHandler } from 'react';

interface RegisterForm {
    name: string;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
    office_id: string;
    [key: string]: string;
}

export default function Register({ offices }: { offices: Office[] }) {
    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: '',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        office_id: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout title="Create an account" description="Enter your details below to create your account">
            <Head title="Register" />
            <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField fullWidth required autoFocus label="Full Name" type="text"
                    autoComplete="name" tabIndex={1} placeholder="Full name"
                    value={data.name} onChange={(e) => setData('name', e.target.value)}
                    disabled={processing} error={!!errors.name} helperText={errors.name} />

                <TextField fullWidth required label="Username" type="text"
                    autoComplete="username" tabIndex={2} placeholder="e.g. juan_dela_cruz"
                    helperText={errors.username || 'Lowercase letters, numbers, and underscores only'}
                    value={data.username} onChange={(e) => setData('username', e.target.value)}
                    disabled={processing} error={!!errors.username} />

                <TextField fullWidth required label="Email address" type="email"
                    autoComplete="email" tabIndex={3} placeholder="email@example.com"
                    value={data.email} onChange={(e) => setData('email', e.target.value)}
                    disabled={processing} error={!!errors.email} helperText={errors.email} />

                <Autocomplete
                    options={offices}
                    getOptionLabel={(o) => `${o.name} (${o.code})`}
                    value={offices.find((o) => String(o.id) === data.office_id) ?? null}
                    onChange={(_, newValue) => setData('office_id', newValue ? String(newValue.id) : '')}
                    disabled={processing}
                    renderInput={(params) => (
                        <TextField {...params} fullWidth label="Office" tabIndex={4}
                            error={!!errors.office_id} helperText={errors.office_id} />
                    )}
                />

                <TextField fullWidth required label="Password" type="password"
                    autoComplete="new-password" tabIndex={5} placeholder="Password"
                    value={data.password} onChange={(e) => setData('password', e.target.value)}
                    disabled={processing} error={!!errors.password} helperText={errors.password} />

                <TextField fullWidth required label="Confirm password" type="password"
                    autoComplete="new-password" tabIndex={6} placeholder="Confirm password"
                    value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)}
                    disabled={processing} error={!!errors.password_confirmation} helperText={errors.password_confirmation} />

                <Button type="submit" variant="contained" fullWidth size="large" tabIndex={7} disabled={processing}
                    startIcon={processing ? <CircularProgress size={18} color="inherit" /> : null}>
                    Create account
                </Button>

                <Typography variant="body2" align="center" color="text.secondary">
                    Already have an account?{' '}
                    <Link href={route('login')} tabIndex={8}>Log in</Link>
                </Typography>
            </Box>
        </AuthLayout>
    );
}
