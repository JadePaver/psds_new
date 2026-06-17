import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        username: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <AuthLayout title="Forgot password" description="Enter your username to request a password reset">
            <Head title="Forgot password" />
            {status && <Alert severity="success" sx={{ mb: 2 }}>{status}</Alert>}
            <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField fullWidth required autoFocus type="text" label="Username"
                    autoComplete="username" placeholder="your_username"
                    value={data.username} onChange={(e) => setData('username', e.target.value)}
                    error={!!errors.username} helperText={errors.username} />
                <Button type="submit" variant="contained" fullWidth size="large" disabled={processing}
                    startIcon={processing ? <CircularProgress size={18} color="inherit" /> : null}>
                    Request password reset
                </Button>
                <Typography variant="body2" color="text.secondary">
                    Your request will be reviewed by the administrator, who will reset your password to a temporary one.
                </Typography>
                <Typography variant="body2" align="center" color="text.secondary">
                    Or, return to <Link href={route('login')}>log in</Link>
                </Typography>
            </Box>
        </AuthLayout>
    );
}
