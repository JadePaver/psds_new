import { useForm } from '@inertiajs/react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEventHandler, useRef, useState } from 'react';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({ password: '' });

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();
        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setOpen(false);
        clearErrors();
        reset();
    };

    return (
        <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Delete account</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Delete your account and all of its resources</Typography>
            <Divider sx={{ mb: 3 }} />

            <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Warning</Typography>
                <Typography variant="body2">Please proceed with caution, this cannot be undone.</Typography>
            </Alert>

            <Button variant="contained" color="error" onClick={() => setOpen(true)}>Delete account</Button>

            <Dialog open={open} onClose={closeModal} maxWidth="sm" fullWidth>
                <DialogTitle>Are you sure you want to delete your account?</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        Once your account is deleted, all of its resources and data will also be permanently deleted.
                        Please enter your password to confirm.
                    </DialogContentText>
                    <Box component="form" id="delete-account-form" onSubmit={deleteUser}>
                        <TextField fullWidth autoFocus type="password" label="Password"
                            autoComplete="current-password" placeholder="Password"
                            inputRef={passwordInput}
                            value={data.password} onChange={(e) => setData('password', e.target.value)}
                            error={!!errors.password} helperText={errors.password} />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeModal} variant="outlined">Cancel</Button>
                    <Button type="submit" form="delete-account-form" variant="contained" color="error" disabled={processing}>
                        Delete account
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
