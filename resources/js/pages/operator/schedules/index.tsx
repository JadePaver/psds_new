import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type DeliverySchedule } from '@/types';
import { Head, Link } from '@inertiajs/react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { PickerDay, type PickerDayProps } from '@mui/x-date-pickers/PickerDay';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Operator Dashboard', href: '/operator/dashboard' },
    { title: 'Delivery Calendar', href: '/operator/schedules' },
];

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    scheduled: 'info',
    delivered: 'success',
    cancelled: 'default',
};

interface DayWithEventsProps extends PickerDayProps {
    scheduledDates?: string[];
}

function DayWithEvents({ scheduledDates = [], day, outsideCurrentMonth, ...other }: DayWithEventsProps) {
    const dateStr = dayjs(day as Dayjs).format('YYYY-MM-DD');
    const hasEvent = !outsideCurrentMonth && scheduledDates.includes(dateStr);

    return (
        <Badge
            key={String(day)}
            overlap="circular"
            variant="dot"
            color="primary"
            invisible={!hasEvent}
            sx={{ '& .MuiBadge-dot': { width: 6, height: 6, bottom: 2, top: 'auto' } }}
        >
            <PickerDay {...other} day={day} outsideCurrentMonth={outsideCurrentMonth} />
        </Badge>
    );
}

export default function SchedulesIndex({ schedules }: { schedules: DeliverySchedule[] }) {
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());

    const scheduledDates = schedules.map(s => dayjs(s.scheduled_date).format('YYYY-MM-DD'));

    const selectedDateStr = selectedDate.format('YYYY-MM-DD');
    const today = dayjs().format('YYYY-MM-DD');

    const daySchedules = schedules.filter(
        s => dayjs(s.scheduled_date).format('YYYY-MM-DD') === selectedDateStr,
    );

    const upcomingSchedules = schedules
        .filter(s => dayjs(s.scheduled_date).format('YYYY-MM-DD') >= today && s.status === 'scheduled')
        .slice(0, 8);

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Delivery Calendar" />

                <Box sx={{ mb: 3 }}>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>Delivery Calendar</Typography>
                    <Typography variant="body2" color="text.secondary">
                        View all scheduled, delivered, and cancelled deliveries.
                    </Typography>
                </Box>

                <Grid container spacing={3}>
                    {/* Calendar panel */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card sx={{ overflow: 'visible' }}>
                            <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                                <DateCalendar
                                    value={selectedDate}
                                    onChange={(newDate) => newDate && setSelectedDate(newDate)}
                                    slots={{ day: DayWithEvents }}
                                    slotProps={{ day: { scheduledDates } as unknown as PickerDayProps }}
                                    sx={{ width: '100%', m: 0 }}
                                />
                            </CardContent>
                        </Card>

                        <Box sx={{ mt: 1.5, px: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                            <Typography variant="caption" color="text.secondary">Day has scheduled delivery</Typography>
                        </Box>

                        {/* Summary counts */}
                        <Grid container spacing={1} sx={{ mt: 1.5 }}>
                            {[
                                { label: 'Scheduled', count: schedules.filter(s => s.status === 'scheduled').length, color: 'info.main' },
                                { label: 'Delivered', count: schedules.filter(s => s.status === 'delivered').length, color: 'success.main' },
                                { label: 'Cancelled', count: schedules.filter(s => s.status === 'cancelled').length, color: 'text.secondary' },
                            ].map(({ label, count, color }) => (
                                <Grid key={label} size={{ xs: 4 }}>
                                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center' }}>
                                        <Typography variant="h6" sx={{ fontWeight: 700, color, lineHeight: 1 }}>{count}</Typography>
                                        <Typography variant="caption" color="text.secondary">{label}</Typography>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>

                    {/* Detail panel */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        {/* Selected day */}
                        <Card sx={{ mb: 2 }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                        {selectedDate.format('MMMM D, YYYY')}
                                        {selectedDateStr === today && (
                                            <Chip label="Today" size="small" color="primary" sx={{ ml: 1, height: 20, fontSize: 11 }} />
                                        )}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {daySchedules.length} deliver{daySchedules.length === 1 ? 'y' : 'ies'}
                                    </Typography>
                                </Box>
                                <Divider sx={{ mb: 2 }} />

                                {daySchedules.length === 0 ? (
                                    <Typography color="text.secondary" variant="body2" sx={{ py: 2, textAlign: 'center' }}>
                                        No deliveries on this day. Click a day on the calendar to view its schedule.
                                    </Typography>
                                ) : (
                                    <Stack spacing={1.5}>
                                        {daySchedules.map((s) => (
                                            <Paper key={s.id} variant="outlined" sx={{ p: 1.5 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                                                            {s.item_request?.item?.name ?? '—'}
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.25, flexWrap: 'wrap' }}>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {s.item_request?.user?.name ?? '—'}
                                                            </Typography>
                                                            {s.item_request?.item?.office && (
                                                                <Tooltip title={s.item_request.item.office.name} arrow>
                                                                    <Chip
                                                                        label={s.item_request.item.office.code}
                                                                        size="small" color="primary" variant="outlined"
                                                                        sx={{ height: 18, fontSize: 10, fontWeight: 700, cursor: 'default' }}
                                                                    />
                                                                </Tooltip>
                                                            )}
                                                        </Box>
                                                        {s.notes && (
                                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, fontStyle: 'italic' }}>
                                                                {s.notes}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                                                        <Chip label={s.status} size="small" color={statusColor[s.status] ?? 'default'} />
                                                        <Typography
                                                            variant="caption"
                                                            component={Link}
                                                            href={`/operator/requests/${s.item_request_id}`}
                                                            sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                                        >
                                                            View request →
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Paper>
                                        ))}
                                    </Stack>
                                )}
                            </CardContent>
                        </Card>

                        {/* Upcoming */}
                        <Card>
                            <CardContent>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Upcoming Scheduled</Typography>
                                <Divider sx={{ mb: 2 }} />

                                {upcomingSchedules.length === 0 ? (
                                    <Typography color="text.secondary" variant="body2" sx={{ textAlign: 'center', py: 2 }}>
                                        No upcoming deliveries.
                                    </Typography>
                                ) : (
                                    <Stack spacing={0}>
                                        {upcomingSchedules.map((s, i) => (
                                            <Box key={s.id}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.25, gap: 2 }}>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
                                                            {s.item_request?.item?.name ?? '—'}
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.25 }}>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {s.item_request?.user?.name ?? '—'}
                                                            </Typography>
                                                            {s.item_request?.item?.office && (
                                                                <Tooltip title={s.item_request.item.office.name} arrow>
                                                                    <Chip
                                                                        label={s.item_request.item.office.code}
                                                                        size="small" color="primary" variant="outlined"
                                                                        sx={{ height: 18, fontSize: 10, fontWeight: 700, cursor: 'default' }}
                                                                    />
                                                                </Tooltip>
                                                            )}
                                                        </Box>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                                                        <Typography
                                                            variant="body2"
                                                            sx={{
                                                                fontWeight: 600,
                                                                color: dayjs(s.scheduled_date).format('YYYY-MM-DD') === today
                                                                    ? 'primary.main' : 'text.primary',
                                                            }}
                                                        >
                                                            {dayjs(s.scheduled_date).format('MMM D, YYYY')}
                                                        </Typography>
                                                        <Chip label={s.status} size="small" color={statusColor[s.status] ?? 'default'} />
                                                    </Box>
                                                </Box>
                                                {i < upcomingSchedules.length - 1 && <Divider />}
                                            </Box>
                                        ))}
                                    </Stack>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </AppLayout>
        </LocalizationProvider>
    );
}
