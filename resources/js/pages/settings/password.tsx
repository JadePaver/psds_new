import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEventHandler, useRef } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Password settings',
        href: '/settings/password',
    },
];

export default function Password() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Password settings" />

            <SettingsLayout>
                <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Update password</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Ensure your account is using a long, random password to stay secure</Typography>
                    <Divider sx={{ mb: 3 }} />

                    <Box component="form" onSubmit={updatePassword} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, maxWidth: 480 }}>
                        <TextField fullWidth type="password" label="Current password"
                            autoComplete="current-password" placeholder="Current password"
                            inputRef={currentPasswordInput}
                            value={data.current_password} onChange={(e) => setData('current_password', e.target.value)}
                            error={!!errors.current_password} helperText={errors.current_password} />

                        <TextField fullWidth type="password" label="New password"
                            autoComplete="new-password" placeholder="New password"
                            inputRef={passwordInput}
                            value={data.password} onChange={(e) => setData('password', e.target.value)}
                            error={!!errors.password} helperText={errors.password} />

                        <TextField fullWidth type="password" label="Confirm password"
                            autoComplete="new-password" placeholder="Confirm password"
                            value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)}
                            error={!!errors.password_confirmation} helperText={errors.password_confirmation} />

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Button type="submit" variant="contained" disabled={processing}>Save password</Button>
                            <Collapse in={recentlySuccessful}>
                                <Typography variant="body2" color="text.secondary">Saved</Typography>
                            </Collapse>
                        </Box>
                    </Box>
                </Box>
            </SettingsLayout>
        </AppLayout>
    );
}
