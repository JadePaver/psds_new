import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { useEffect, useState } from 'react';

export function FlashToast() {
    const { flash } = usePage<SharedData>().props;
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [severity, setSeverity] = useState<'success' | 'error'>('success');

    useEffect(() => {
        if (flash.success) {
            setMessage(flash.success);
            setSeverity('success');
            setOpen(true);
        } else if (flash.error) {
            setMessage(flash.error);
            setSeverity('error');
            setOpen(true);
        }
    }, [flash.success, flash.error]);

    return (
        <Snackbar
            open={open}
            autoHideDuration={4000}
            onClose={() => setOpen(false)}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
            <Alert
                onClose={() => setOpen(false)}
                severity={severity}
                variant="filled"
                sx={{ minWidth: 280 }}
            >
                {message}
            </Alert>
        </Snackbar>
    );
}
