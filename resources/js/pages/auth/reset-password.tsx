import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import { FormEventHandler } from 'react';

interface ResetPasswordProps {
    token: string;
    email: string;
}

interface ResetPasswordForm {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
    [key: string]: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors, reset } = useForm<ResetPasswordForm>({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout title="Reset password" description="Please enter your new password below">
            <Head title="Reset password" />
            <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField fullWidth type="email" label="Email" autoComplete="email"
                    value={data.email} onChange={(e) => setData('email', e.target.value)}
                    slotProps={{ htmlInput: { readOnly: true } }}
                    error={!!errors.email} helperText={errors.email} />
                <TextField fullWidth required autoFocus type="password" label="Password"
                    autoComplete="new-password" placeholder="Password"
                    value={data.password} onChange={(e) => setData('password', e.target.value)}
                    error={!!errors.password} helperText={errors.password} />
                <TextField fullWidth required type="password" label="Confirm password"
                    autoComplete="new-password" placeholder="Confirm password"
                    value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)}
                    error={!!errors.password_confirmation} helperText={errors.password_confirmation} />
                <Button type="submit" variant="contained" fullWidth size="large" disabled={processing}
                    startIcon={processing ? <CircularProgress size={18} color="inherit" /> : null}>
                    Reset password
                </Button>
            </Box>
        </AuthLayout>
    );
}
