import DeleteUser from '@/components/delete-user';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Collapse from '@mui/material/Collapse';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Profile settings',
        href: '/settings/profile',
    },
];

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        patch(route('profile.update'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profile settings" />

            <SettingsLayout>
                <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Profile information</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Update your name and email address</Typography>
                    <Divider sx={{ mb: 3 }} />

                    <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, maxWidth: 480 }}>
                        <TextField fullWidth required label="Name" autoComplete="name" placeholder="Full name"
                            value={data.name} onChange={(e) => setData('name', e.target.value)}
                            error={!!errors.name} helperText={errors.name} />

                        <TextField fullWidth required type="email" label="Email address" autoComplete="username" placeholder="Email address"
                            value={data.email} onChange={(e) => setData('email', e.target.value)}
                            error={!!errors.email} helperText={errors.email} />

                        {mustVerifyEmail && auth.user.email_verified_at === null && (
                            <Alert severity="warning">
                                Your email address is unverified.{' '}
                                <Link href={route('verification.send')} method="post" as="button"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', color: 'inherit', fontSize: 'inherit' }}>
                                    Click here to re-send the verification email.
                                </Link>
                                {status === 'verification-link-sent' && (
                                    <Box sx={{ mt: 1, color: 'success.main', fontSize: '0.875rem', fontWeight: 500 }}>A new verification link has been sent to your email address.</Box>
                                )}
                            </Alert>
                        )}

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Button type="submit" variant="contained" disabled={processing}>Save</Button>
                            <Collapse in={recentlySuccessful}>
                                <Typography variant="body2" color="text.secondary">Saved</Typography>
                            </Collapse>
                        </Box>
                    </Box>
                </Box>

                <DeleteUser />
            </SettingsLayout>
        </AppLayout>
    );
}
