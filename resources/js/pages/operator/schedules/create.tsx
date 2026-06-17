import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ItemRequest } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { type Dayjs } from 'dayjs';
import { FormEventHandler, useState } from 'react';

interface ScheduleForm {
    scheduled_date: string;
    notes: string;
    [key: string]: string;
}

export default function CreateSchedule({ request }: { request: ItemRequest }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Operator Dashboard', href: '/operator/dashboard' },
        { title: 'Requests', href: '/operator/requests' },
        { title: `Request #${request.id}`, href: `/operator/requests/${request.id}` },
        { title: 'Schedule Delivery', href: `/operator/requests/${request.id}/schedule` },
    ];

    const { data, setData, post, processing, errors } = useForm<ScheduleForm>({
        scheduled_date: '',
        notes: '',
    });
    const [pickerDate, setPickerDate] = useState<Dayjs | null>(null);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/operator/requests/${request.id}/schedule`);
    };

    const handleDateChange = (value: Dayjs | null) => {
        setPickerDate(value);
        setData('scheduled_date', value ? value.format('YYYY-MM-DD') : '');
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Schedule Delivery" />
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>Schedule Delivery</Typography>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 5 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Request Summary</Typography>
                            <Divider sx={{ mb: 2 }} />
                            {[
                                { label: 'Item',      value: request.item?.name },
                                { label: 'Requester', value: request.user?.name },
                                { label: 'Qty',       value: String(request.quantity_requested) },
                            ].map(({ label, value }) => (
                                <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                    <Typography variant="body2" color="text.secondary">{label}</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{value ?? '—'}</Typography>
                                </Box>
                            ))}
                            {request.item?.office && (
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                    <Typography variant="body2" color="text.secondary">Department</Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Chip label={request.item.office.code} size="small" color="primary" variant="outlined"
                                            sx={{ fontWeight: 700, letterSpacing: 0.5 }} />
                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{request.item.office.name}</Typography>
                                    </Box>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 7 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Set Delivery Date</Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                                <DatePicker
                                    label="Scheduled Date"
                                    value={pickerDate}
                                    onChange={handleDateChange}
                                    minDate={dayjs()}
                                    disabled={processing}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            error: !!errors.scheduled_date,
                                            helperText: errors.scheduled_date,
                                        },
                                    }}
                                />

                                <TextField fullWidth multiline minRows={3} label="Notes (optional)"
                                    value={data.notes} onChange={(e) => setData('notes', e.target.value)}
                                    disabled={processing} placeholder="Add delivery instructions or notes..."
                                    error={!!errors.notes} helperText={errors.notes} />

                                <Box sx={{ display: 'flex', gap: 1.5 }}>
                                    <Button type="submit" variant="contained" disabled={processing}
                                        startIcon={processing ? <CircularProgress size={16} color="inherit" /> : null}>
                                        Confirm Schedule
                                    </Button>
                                    <Button type="button" variant="outlined" onClick={() => history.back()}>Cancel</Button>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </AppLayout>
        </LocalizationProvider>
    );
}
