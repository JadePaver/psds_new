import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <AuthLayout title="Verify email" description="Please verify your email address by clicking on the link we just emailed to you.">
            <Head title="Email verification" />

            {status === 'verification-link-sent' && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    A new verification link has been sent to the email address you provided during registration.
                </Alert>
            )}

            <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Button type="submit" variant="contained" disabled={processing}
                    startIcon={processing ? <CircularProgress size={18} color="inherit" /> : null}>
                    Resend verification email
                </Button>
                <Link href={route('logout')} variant="body2">Log out</Link>
            </Box>
        </AuthLayout>
    );
}
