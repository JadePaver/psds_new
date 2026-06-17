import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout
            title="Confirm your password"
            description="This is a secure area of the application. Please confirm your password before continuing."
        >
            <Head title="Confirm password" />
            <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField fullWidth required autoFocus type="password" label="Password"
                    autoComplete="current-password" placeholder="Password"
                    value={data.password} onChange={(e) => setData('password', e.target.value)}
                    error={!!errors.password} helperText={errors.password} />
                <Button type="submit" variant="contained" fullWidth size="large" disabled={processing}
                    startIcon={processing ? <CircularProgress size={18} color="inherit" /> : null}>
                    Confirm password
                </Button>
            </Box>
        </AuthLayout>
    );
}
