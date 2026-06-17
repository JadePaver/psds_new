import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type DeliverySchedule, type Office } from '@/types';
import { Head, router } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Operator Dashboard', href: '/operator/dashboard' },
    { title: 'Delivery Reports', href: '/operator/reports' },
];

const statusColor: Record<string, 'default' | 'info' | 'success'> = {
    scheduled: 'info',
    delivered: 'success',
};

interface Props {
    schedules: DeliverySchedule[];
    date: string;
    office_id: number | null;
    offices: Office[];
}

function navigate(date: string, officeId: number | null) {
    const params: Record<string, string> = { date };
    if (officeId) { params.office_id = String(officeId); }
    router.get('/operator/reports', params, { preserveState: true });
}

export default function ReportsIndex({ schedules, date, office_id, offices }: Props) {
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs(date));
    const [selectedOffice, setSelectedOffice] = useState<number | ''>(office_id ?? '');

    function handleDateChange(newDate: Dayjs | null) {
        if (!newDate) { return; }
        setSelectedDate(newDate);
        navigate(newDate.format('YYYY-MM-DD'), selectedOffice || null);
    }

    function handleOfficeChange(value: number | '') {
        setSelectedOffice(value);
        navigate(selectedDate.format('YYYY-MM-DD'), value || null);
    }

    const selectedOfficeName = offices.find(o => o.id === selectedOffice)?.name;

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Delivery Reports" />

                {/* Screen header */}
                <Box className="no-print" sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>Delivery Reports</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Items scheduled or delivered on the selected date.
                        </Typography>
                    </Box>
                    <Button variant="outlined" onClick={() => window.print()}>
                        Print Report
                    </Button>
                </Box>

                {/* Filters */}
                <Card className="no-print" sx={{ mb: 3 }}>
                    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                        <DatePicker
                            label="Delivery date"
                            value={selectedDate}
                            onChange={handleDateChange}
                            slotProps={{ textField: { size: 'small' } }}
                        />

                        <FormControl size="small" sx={{ minWidth: 220 }}>
                            <InputLabel>Department (optional)</InputLabel>
                            <Select
                                value={selectedOffice}
                                label="Department (optional)"
                                onChange={(e) => handleOfficeChange(e.target.value as number | '')}
                            >
                                <MenuItem value=""><em>All departments</em></MenuItem>
                                {offices.map((o) => (
                                    <MenuItem key={o.id} value={o.id}>{o.name} ({o.code})</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Typography variant="caption" color="text.secondary">
                            {schedules.length} result{schedules.length !== 1 ? 's' : ''}
                        </Typography>
                    </CardContent>
                </Card>

                {/* Print header */}
                <Box className="print-only" sx={{ mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>Delivery Report</Typography>
                    <Typography variant="body2">
                        Date: <strong>{dayjs(date).format('MMMM D, YYYY')}</strong>
                        {selectedOfficeName && <> &nbsp;·&nbsp; Department: <strong>{selectedOfficeName}</strong></>}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Generated: {dayjs().format('MMMM D, YYYY h:mm A')}
                    </Typography>
                    <Divider sx={{ mt: 1, mb: 2 }} />
                </Box>

                {/* Table */}
                <Card>
                    <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                        {schedules.length === 0 ? (
                            <Box sx={{ py: 6, textAlign: 'center' }}>
                                <Typography color="text.secondary" variant="body1">
                                    No deliveries on {dayjs(date).format('MMMM D, YYYY')}.
                                </Typography>
                                <Typography color="text.secondary" variant="body2">
                                    Try selecting a different date{selectedOffice ? ' or clear the department filter' : ''}.
                                </Typography>
                            </Box>
                        ) : (
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                                            <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Item</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Requested By</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Qty</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Notes</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {schedules.map((s, i) => (
                                            <TableRow key={s.id} hover>
                                                <TableCell>
                                                    <Typography variant="caption" color="text.secondary">{i + 1}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                        {s.item_request?.item?.name ?? '—'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    {s.item_request?.item?.office ? (
                                                        <Stack direction="row" alignItems="center" spacing={0.75}>
                                                            <Tooltip title={s.item_request.item.office.name} arrow>
                                                                <Chip
                                                                    label={s.item_request.item.office.code}
                                                                    size="small"
                                                                    color="primary"
                                                                    variant="outlined"
                                                                    sx={{ height: 20, fontSize: 11, fontWeight: 700, cursor: 'default' }}
                                                                />
                                                            </Tooltip>
                                                            <Typography variant="caption" color="text.secondary" className="no-print">
                                                                {s.item_request.item.office.name}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary" className="print-only">
                                                                {s.item_request.item.office.name}
                                                            </Typography>
                                                        </Stack>
                                                    ) : '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">{s.item_request?.user?.name ?? '—'}</Typography>
                                                    {s.item_request?.user?.office && (
                                                        <Typography variant="caption" color="text.secondary">
                                                            {s.item_request.user.office.name}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                        {s.item_request?.quantity_requested ?? '—'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={s.status}
                                                        size="small"
                                                        color={statusColor[s.status] ?? 'default'}
                                                        sx={{ textTransform: 'capitalize' }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" color="text.secondary" sx={{ fontStyle: s.notes ? 'italic' : 'normal' }}>
                                                        {s.notes ?? '—'}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </CardContent>
                </Card>
            </AppLayout>

            <style>{`
                .print-only { display: none; }

                @media print {
                    @page { size: landscape; margin: 1cm; }

                    .no-print,
                    header,
                    .MuiAppBar-root,
                    .MuiDrawer-root { display: none !important; }

                    main {
                        margin-top: 0 !important;
                        margin-left: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        padding: 0 !important;
                        overflow: visible !important;
                    }

                    .print-only { display: block !important; }

                    .MuiCard-root { box-shadow: none !important; border: none !important; }
                    .MuiTableContainer-root { overflow: visible !important; }
                    table { width: 100% !important; table-layout: auto !important; }
                    td, th { font-size: 11px !important; padding: 4px 6px !important; white-space: normal !important; }
                }
            `}</style>
        </LocalizationProvider>
    );
}
